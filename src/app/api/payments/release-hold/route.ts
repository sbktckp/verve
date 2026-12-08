import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getRazorpay } from "@/lib/razorpay";

// Called when a runner closes the payment sheet without paying (or backs out
// of a changed price). Frees their seat hold straight away instead of making
// everyone, including a duo partner, wait out the 10 minutes.
//
// Safety: if Razorpay has ANY payment attempt on this order that isn't a
// clear failure (e.g. a UPI payment still being approved in the app), the
// hold is kept, so a payment that lands late still has its seats.
export async function POST(request: Request) {
  const { runId, orderId } = (await request.json().catch(() => ({}))) as {
    runId?: string;
    orderId?: string;
  };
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

  if (orderId) {
    try {
      const rzp = getRazorpay();
      const order = await rzp.orders.fetch(orderId);
      // Only the runner who created the order may release against it.
      if ((order.notes as Record<string, unknown> | undefined)?.userId !== user.id) {
        return NextResponse.json({ released: false }, { status: 403 });
      }
      const payments = await rzp.orders.fetchPayments(orderId);
      const inFlight = (payments.items ?? []).some((p) => p.status !== "failed");
      if (inFlight || order.status === "paid") {
        return NextResponse.json({ released: false, reason: "payment_in_progress" });
      }
    } catch (e) {
      // Can't confirm nothing is in flight: keep the hold, it expires anyway.
      console.error("release-hold: Razorpay check failed:", e);
      return NextResponse.json({ released: false, reason: "unverified" });
    }
  }

  const admin = createAdminClient();
  const { error } = await admin
    .from("seat_holds")
    .delete()
    .eq("run_id", runId)
    .eq("user_id", user.id);
  if (error) {
    console.error("release-hold: delete failed:", error);
    return NextResponse.json({ released: false }, { status: 500 });
  }
  return NextResponse.json({ released: true });
}
