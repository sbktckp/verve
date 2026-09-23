import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { mapRun, type RunRow } from "@/lib/mappers";
import { getRazorpay } from "@/lib/razorpay";

export async function POST(request: Request) {
  const { runId } = await request.json();
  if (!runId) {
    return NextResponse.json({ error: "runId is required" }, { status: 400 });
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

  // Amount is derived from the run row, never trusted from the client, so a
  // tampered request can't buy a ₹1 order for a ₹500 run. Razorpay also
  // rejects orders under 100 paise — guard it here for a clean error.
  const amountPaise = run.feeInr * 100;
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
      notes: { runId, userId: user.id },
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
