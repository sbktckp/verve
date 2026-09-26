import { createHmac, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { fulfillRazorpayOrder } from "@/lib/payments/fulfillOrder";

function signaturesMatch(expected: string, given: string) {
  const expectedBuf = Buffer.from(expected);
  const givenBuf = Buffer.from(given);
  return (
    expectedBuf.length === givenBuf.length &&
    timingSafeEqual(expectedBuf, givenBuf)
  );
}

// The reliable half of payment fulfillment: Razorpay calls this directly
// once a payment captures, regardless of whether the customer's browser
// ever runs the client-side verify handler (mobile UPI app-switches that
// don't return, a closed tab mid-checkout, etc. all previously meant "paid
// on Razorpay, no ticket on the site"). Configure this URL + a webhook
// secret in the Razorpay dashboard, subscribed to `payment.captured`.
export async function POST(request: Request) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) {
    console.error("RAZORPAY_WEBHOOK_SECRET is not configured");
    return NextResponse.json({ error: "Webhook not configured" }, { status: 500 });
  }

  // Signature is computed over the exact raw bytes Razorpay sent — must be
  // read before any JSON parsing touches the body.
  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
  if (!signaturesMatch(expected, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  let event: { event?: string; payload?: { payment?: { entity?: Record<string, unknown> } } };
  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  // Only payment.captured actually means "money received" — ignore every
  // other subscribed/unsubscribed event type with a plain ack so Razorpay
  // doesn't retry it forever.
  if (event.event !== "payment.captured") {
    return NextResponse.json({ ok: true });
  }

  const payment = event.payload?.payment?.entity;
  if (!payment) {
    return NextResponse.json({ error: "Malformed payload" }, { status: 400 });
  }

  const notes = (payment.notes ?? {}) as Record<string, string>;
  const runId = notes.runId;
  const userId = notes.userId;
  if (!runId || !userId) {
    console.error(
      "Razorpay webhook payment missing runId/userId notes:",
      payment.id
    );
    return NextResponse.json({ ok: true });
  }

  const supabase = createAdminClient();
  const result = await fulfillRazorpayOrder(supabase, {
    runId,
    userId,
    userEmail: (payment.email as string | undefined) ?? null,
    razorpayOrderId: payment.order_id as string,
    razorpayPaymentId: payment.id as string,
    amountPaise: typeof payment.amount === "number" ? payment.amount : null,
  });

  if ("error" in result) {
    console.error("Webhook fulfillment failed:", result.error);
    // Sold out is final (already refunded or flagged for manual refund), so
    // ack it; a non-2xx would make Razorpay retry the same event for days.
    if (result.soldOut) return NextResponse.json({ ok: true });
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json({ ok: true });
}
