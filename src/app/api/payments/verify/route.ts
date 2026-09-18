import { createHmac, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { fulfillRazorpayOrder } from "@/lib/payments/fulfillOrder";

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

  // This same (run_id, user_id) pair is also what the Razorpay webhook
  // fulfills as a server-to-server backstop, so whichever of the two runs
  // first wins and the other is a no-op via the unique constraint — see
  // fulfillRazorpayOrder.
  const result = await fulfillRazorpayOrder(supabase, {
    runId,
    userId: user.id,
    userEmail: user.email ?? null,
    razorpayOrderId: razorpay_order_id,
    razorpayPaymentId: razorpay_payment_id,
  });

  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  return NextResponse.json({ registration: result.registration });
}
