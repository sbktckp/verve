import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { ADMIN_EMAILS } from "@/lib/admin";
import { getRazorpay } from "@/lib/razorpay";

// Registrations made before amount_paid_inr existed have a Razorpay payment
// id but no recorded amount. Read each real amount back from Razorpay.
export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email || !ADMIN_EMAILS.includes(user.email)) {
    return NextResponse.json({ error: "Not authorized" }, { status: 403 });
  }

  const { runId } = await request.json().catch(() => ({}));
  if (!runId || typeof runId !== "string") {
    return NextResponse.json({ error: "runId required" }, { status: 400 });
  }

  const admin = createAdminClient();
  const razorpay = getRazorpay();
  const { data: rows } = await admin
    .from("registrations")
    .select("id, razorpay_payment_id")
    .eq("run_id", runId)
    .eq("paid", true)
    .is("amount_paid_inr", null)
    .not("razorpay_payment_id", "is", null);

  const updated: Record<string, number> = {};
  for (const row of rows ?? []) {
    try {
      const payment = await razorpay.payments.fetch(
        row.razorpay_payment_id as string
      );
      const paise = Number(payment.amount);
      if (!Number.isFinite(paise) || paise < 0) continue;
      const inr = Math.round(paise / 100);
      await admin
        .from("registrations")
        .update({ amount_paid_inr: inr })
        .eq("id", row.id);
      updated[row.id] = inr;
    } catch (e) {
      console.error("Backfill failed for", row.razorpay_payment_id, e);
    }
  }

  return NextResponse.json({ updated });
}
