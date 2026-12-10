import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getAdminEmail } from "@/lib/adminAuth";

// Admin: record what a runner actually paid, for money taken outside checkout
// (cash or UPI) or to correct an entry. Feeds Finance revenue.
export async function PATCH(request: Request) {
  const admin = await getAdminEmail();
  if (!admin) return NextResponse.json({ error: "Not authorized" }, { status: 403 });
  const b = (await request.json().catch(() => ({}))) as { id?: string; amountInr?: number };
  const amount = Number(b.amountInr);
  if (!b.id || b.amountInr == null || !Number.isInteger(amount) || amount < 0 || amount > 100000) {
    return NextResponse.json({ error: "Enter a whole number of rupees." }, { status: 400 });
  }
  const { data, error } = await createAdminClient()
    .from("registrations")
    .update({ amount_paid_inr: amount, paid: true })
    .eq("id", b.id)
    .select("id");
  if (error || !data?.length) {
    console.error("set amount failed:", error);
    return NextResponse.json({ error: "Couldn't save it." }, { status: 500 });
  }
  console.log(`amount set by ${admin}: registration ${b.id} = ${amount}`);
  return NextResponse.json({ ok: true });
}
