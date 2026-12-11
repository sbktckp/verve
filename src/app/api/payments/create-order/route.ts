import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { mapRun, type RunRow } from "@/lib/mappers";
import { getRazorpay } from "@/lib/razorpay";
import { isDonationRun, MAX_EXTRA_INR } from "@/lib/donations";

export async function POST(request: Request) {
  const { runId, partnerId, solo, extra = 0 } = (await request.json()) as {
    runId?: string;
    partnerId?: string;
    // "Assign me a plus-one": a duo-run ticket bought alone, plus-one added later.
    solo?: boolean;
    // Rupees given on top of the fee, on donation runs only.
    extra?: number;
  };
  if (!runId) {
    return NextResponse.json({ error: "runId is required" }, { status: 400 });
  }

  if (
    !Number.isInteger(extra) ||
    extra < 0 ||
    extra > MAX_EXTRA_INR ||
    (extra > 0 && !isDonationRun(runId))
  ) {
    return NextResponse.json({ error: "Invalid extra amount" }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const [{ data: runRow }, { data: runMeta }, { data: existing }] =
    await Promise.all([
      supabase
        .from("runs_with_spots")
        .select("*")
        .eq("id", runId)
        .maybeSingle(),
      supabase.from("runs").select("started_at").eq("id", runId).maybeSingle(),
      supabase
        .from("registrations")
        .select("id")
        .eq("run_id", runId)
        .eq("user_id", user.id)
        .maybeSingle(),
    ]);
  if (!runRow) {
    return NextResponse.json({ error: "Run not found" }, { status: 404 });
  }
  if (existing) {
    return NextResponse.json({ error: "Already registered" }, { status: 409 });
  }

  const run = mapRun(runRow as RunRow, runMeta?.started_at);
  if (run.registrationClosed) {
    return NextResponse.json(
      { error: "Registration for this run is closed" },
      { status: 400 },
    );
  }
  if (run.registrationOpensAt && Date.now() < new Date(run.registrationOpensAt).getTime()) {
    return NextResponse.json(
      { error: "Registration hasn't opened yet" },
      { status: 400 },
    );
  }
  if (run.feeInr <= 0) {
    return NextResponse.json({ error: "This run is free" }, { status: 400 });
  }
  if (run.spotsTaken >= run.spotsTotal) {
    return NextResponse.json({ error: "Run is full" }, { status: 400 });
  }

  // Claim the seat first. reserve_seat serializes concurrent claims on this
  // run (first request to reach the database wins), counts other people's
  // in-flight holds, and returns the price for THIS claimant's place in line,
  // so two people racing for the last seat, or for the 30th/31st tier
  // boundary, can't both get it or both get the cheaper price.
  // Duo runs claim two seats at once, for the payer and their plus-one. A solo
  // sign-up also claims both: the second seat waits for the plus-one Verve
  // assigns later, so it can't be sold to someone else in the meantime.
  const soloSignUp = run.pairOnly && solo === true && !partnerId;
  if (run.pairOnly && !partnerId && !soloSignUp) {
    return NextResponse.json(
      { error: "Add your plus-one first" },
      { status: 400 },
    );
  }
  const { data: hold, error: holdError } = await (run.pairOnly
    ? soloSignUp
      ? supabase.rpc("reserve_solo", { p_run_id: runId })
      : supabase.rpc("reserve_pair", { p_run_id: runId, p_partner_id: partnerId })
    : supabase.rpc("reserve_seat", { p_run_id: runId })
  ).single<{ hold_id: string; fee: number }>();
  if (holdError || !hold) {
    const msg = holdError?.message ?? "";
    if (msg.includes("run_full")) {
      return NextResponse.json({ error: "Run is full" }, { status: 400 });
    }
    if (msg.includes("already_registered")) {
      return NextResponse.json({ error: "Already registered" }, { status: 409 });
    }
    if (msg.includes("not_open_yet")) {
      return NextResponse.json(
        { error: "Registration hasn't opened yet" },
        { status: 400 },
      );
    }
    if (soloSignUp && msg.includes("partner_busy")) {
      return NextResponse.json(
        {
          error:
            "Someone is checking out with you as their plus-one right now. Try again in a few minutes.",
        },
        { status: 400 },
      );
    }
    const duoErrors: Record<string, string> = {
      partner_registered: "Your plus-one already has a ticket for this run.",
      partner_busy: "Your plus-one is checking out with someone else right now.",
      partner_not_found: "Your plus-one needs a Verve account first.",
      partner_invalid: "Pick someone other than yourself as your plus-one.",
      pair_only: "This run is duo tickets only.",
    };
    const duoKey = Object.keys(duoErrors).find((k) => msg.includes(k));
    if (duoKey) {
      return NextResponse.json({ error: duoErrors[duoKey] }, { status: 400 });
    }
    if (msg.includes("registration_closed")) {
      return NextResponse.json(
        { error: "Registration for this run is closed" },
        { status: 400 },
      );
    }
    console.error("reserve_seat failed:", holdError);
    return NextResponse.json(
      { error: "Could not reserve your spot, try again" },
      { status: 500 },
    );
  }

  // The fee comes from the reserved hold, never from the client, so a
  // tampered request can't buy a ₹1 order for a ₹500 run; the client can only
  // add to it. Razorpay also rejects orders under 100 paise: guard it here for
  // a clean error.
  const amountPaise = (hold.fee + extra) * 100;
  if (amountPaise < 100) {
    return NextResponse.json(
      { error: "Amount must be at least ₹1" },
      { status: 400 },
    );
  }

  let order;
  try {
    order = await getRazorpay().orders.create({
      amount: amountPaise,
      currency: "INR",
      receipt: `${runId}_${user.id}`.slice(0, 40),
      notes: {
        runId,
        userId: user.id,
        holdId: hold.hold_id,
        ...(run.pairOnly && partnerId ? { partnerId } : {}),
        ...(soloSignUp ? { solo: "1" } : {}),
        ...(extra > 0 ? { extra: String(extra) } : {}),
      },
    });
  } catch (e) {
    console.error("Razorpay order creation failed:", e);
    return NextResponse.json(
      { error: "Could not create payment order" },
      { status: 500 },
    );
  }

  return NextResponse.json({
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    keyId: process.env.RAZORPAY_KEY_ID,
    runTitle: run.title,
    userEmail: user.email,
    userName: (user.user_metadata?.name as string | undefined) ?? undefined,
  });
}
