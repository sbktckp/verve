import { createHmac, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { sendEmail } from "@/lib/email/send";
import { paymentReceiptEmail, ticketConfirmationEmail } from "@/lib/email/templates";
import { mapRun, type RunRow } from "@/lib/mappers";

function randomBib() {
  return `V-${Math.floor(1000 + Math.random() * 8999)}`;
}

function signaturesMatch(expected: string, given: string) {
  const expectedBuf = Buffer.from(expected);
  const givenBuf = Buffer.from(given);
  return (
    expectedBuf.length === givenBuf.length &&
    timingSafeEqual(expectedBuf, givenBuf)
  );
}

export async function POST(request: Request) {
  const { runId, razorpay_order_id, razorpay_payment_id, razorpay_signature } =
    await request.json();
  if (
    !runId ||
    !razorpay_order_id ||
    !razorpay_payment_id ||
    !razorpay_signature
  ) {
    return NextResponse.json(
      { error: "Missing payment details" },
      { status: 400 }
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  // Razorpay's documented signature scheme: HMAC-SHA256 of
  // "order_id|payment_id" using the account's key secret. This is the only
  // thing that proves the payment actually happened — everything else in
  // the request body is client-supplied and untrusted until this passes.
  const expected = createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");
  if (!signaturesMatch(expected, razorpay_signature)) {
    return NextResponse.json(
      { error: "Invalid payment signature" },
      { status: 400 }
    );
  }

  const { data: runRow } = await supabase
    .from("runs_with_spots")
    .select("*")
    .eq("id", runId)
    .maybeSingle();
  if (!runRow) {
    return NextResponse.json({ error: "Run not found" }, { status: 404 });
  }
  const run = mapRun(runRow as RunRow);

  const { data: registration, error } = await supabase
    .from("registrations")
    .insert({
      run_id: runId,
      user_id: user.id,
      user_email: user.email,
      bib_number: randomBib(),
      paid: true,
      razorpay_order_id,
      razorpay_payment_id,
    })
    .select("id, run_id, bib_number, paid, created_at, started_at, finished_at")
    .single();
  if (error) {
    // Unique (run_id, user_id) violation means this order was already
    // verified once (e.g. a retried request) — treat it as success.
    if (error.code === "23505") {
      const { data: already } = await supabase
        .from("registrations")
        .select("id, run_id, bib_number, paid, created_at, started_at, finished_at")
        .eq("run_id", runId)
        .eq("user_id", user.id)
        .maybeSingle();
      if (already) return NextResponse.json({ registration: already });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (user.email) {
    const ticket = ticketConfirmationEmail(run, registration.bib_number);
    const receipt = paymentReceiptEmail(run, run.feeInr);
    sendEmail({ to: user.email, subject: ticket.subject, html: ticket.html }).catch(
      (e) => console.error("Failed to send ticket confirmation email:", e)
    );
    sendEmail({ to: user.email, subject: receipt.subject, html: receipt.html }).catch(
      (e) => console.error("Failed to send payment receipt email:", e)
    );
  }

  return NextResponse.json({ registration });
}
