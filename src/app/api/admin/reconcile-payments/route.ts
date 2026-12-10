import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { ADMIN_EMAILS } from "@/lib/admin";
import { getRazorpay } from "@/lib/razorpay";
import { fulfillRazorpayOrder } from "@/lib/payments/fulfillOrder";

// Backfills any captured Razorpay payment that never turned into a
// registration: the exact gap the webhook now closes going forward, but
// this sweeps up anything captured before the webhook existed, or any
// payment the webhook itself somehow missed (e.g. it was misconfigured for
// a stretch). Walks Razorpay's own payment history directly, so it's the
// source of truth rather than trusting anything already in our database.
export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email || !ADMIN_EMAILS.includes(user.email)) {
    return NextResponse.json({ error: "Not authorized" }, { status: 403 });
  }

  const body = await request.json().catch(() => ({}));
  const days =
    typeof body?.days === "number" && body.days > 0 ? body.days : 30;
  const from = Math.floor(Date.now() / 1000) - days * 86400;

  const admin = createAdminClient();
  const razorpay = getRazorpay();

  const created: Array<{
    paymentId: string;
    email: string | null;
    bibNumber: string;
    runId: string;
  }> = [];
  const skipped: Array<{ paymentId: string; email: string | null; reason: string }> = [];

  const count = 100;
  let skip = 0;
  for (;;) {
    const page = await razorpay.payments.all({ from, count, skip });
    const items = page.items ?? [];
    if (items.length === 0) break;

    for (const payment of items) {
      if (payment.status !== "captured") continue;

      const { data: existing } = await admin
        .from("registrations")
        .select("id")
        .or(
          `razorpay_payment_id.eq.${payment.id},razorpay_order_id.eq.${payment.order_id}`
        )
        .limit(1);
      if (existing?.length) continue; // duo tickets share one payment: two rows

      const notes = (payment.notes ?? {}) as Record<string, string>;
      const runId = notes.runId;
      const userId = notes.userId;
      const email = (payment.email as string | undefined) ?? null;
      if (!runId || !userId) {
        skipped.push({
          paymentId: payment.id as string,
          email,
          reason: "Payment has no runId/userId notes (not from this app's checkout)",
        });
        continue;
      }

      const result = await fulfillRazorpayOrder(admin, {
        runId,
        userId,
        userEmail: email,
        razorpayOrderId: payment.order_id as string,
        razorpayPaymentId: payment.id as string,
        amountPaise: typeof payment.amount === "number" ? payment.amount : null,
      });

      if ("error" in result) {
        skipped.push({ paymentId: payment.id as string, email, reason: result.error });
      } else if (!result.alreadyExisted) {
        created.push({
          paymentId: payment.id as string,
          email,
          bibNumber: result.registration.bib_number,
          runId,
        });
      }
    }

    if (items.length < count) break;
    skip += count;
  }

  return NextResponse.json({ created, skipped });
}
