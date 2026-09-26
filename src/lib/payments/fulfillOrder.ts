import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { mapRun, type RunRow } from "@/lib/mappers";
import { getRazorpay } from "@/lib/razorpay";
import { sendEmail } from "@/lib/email/send";
import { paymentReceiptEmail, ticketConfirmationEmail } from "@/lib/email/templates";

function randomBib() {
  return `V-${Math.floor(1000 + Math.random() * 8999)}`;
}

type RegistrationRow = {
  id: string;
  run_id: string;
  bib_number: string;
  paid: boolean;
  created_at: string;
  checked_in_at: string | null;
  started_at: string | null;
  finished_at: string | null;
};

type FulfillResult =
  | { registration: RegistrationRow; alreadyExisted?: boolean }
  | { error: string; status: number; soldOut?: boolean };

// Shared by both the client-driven verify flow (fires right after checkout,
// for instant UI feedback) and the Razorpay webhook (the reliable backstop
// that fires server-to-server even if the customer's browser never comes
// back — e.g. a UPI app switch that doesn't return, or the tab getting
// closed). Both call this with the same (run_id, user_id) pair, so the
// unique registrations constraint makes whichever one runs second a no-op
// instead of a duplicate ticket.
export async function fulfillRazorpayOrder(
  supabase: SupabaseClient,
  {
    runId,
    userId,
    userEmail,
    razorpayOrderId,
    razorpayPaymentId,
    amountPaise,
  }: {
    runId: string;
    userId: string;
    userEmail: string | null;
    razorpayOrderId: string;
    razorpayPaymentId: string;
    // What Razorpay actually captured. The webhook and reconcile tool already
    // have it; the client verify call does not, so it is looked up instead.
    amountPaise?: number | null;
  }
): Promise<FulfillResult> {
  const { data: runRow } = await supabase
    .from("runs_with_spots")
    .select("*")
    .eq("id", runId)
    .maybeSingle();
  if (!runRow) return { error: "Run not found", status: 404 };
  const run = mapRun(runRow as RunRow);

  // The price is locked when the seat is claimed, so what this runner paid can
  // differ from the run's price right now. Record the real amount, and never
  // let a lookup failure block the ticket.
  let paidInr: number | null = null;
  try {
    const paise =
      amountPaise ??
      Number((await getRazorpay().payments.fetch(razorpayPaymentId)).amount);
    if (Number.isFinite(paise) && paise >= 0) paidInr = Math.round(paise / 100);
  } catch (e) {
    console.error("Could not read the paid amount for", razorpayPaymentId, e);
  }

  const { data: registration, error } = await supabase
    .from("registrations")
    .insert({
      run_id: runId,
      user_id: userId,
      user_email: userEmail,
      bib_number: randomBib(),
      paid: true,
      razorpay_order_id: razorpayOrderId,
      razorpay_payment_id: razorpayPaymentId,
      amount_paid_inr: paidInr,
    })
    .select(
      "id, run_id, bib_number, paid, created_at, checked_in_at, started_at, finished_at"
    )
    .single();

  if (error) {
    // Unique (run_id, user_id) violation means this order was already
    // fulfilled once — by the client verify call, the webhook, or a retry
    // of either. Treat it as success rather than a duplicate ticket.
    if (error.code === "23505") {
      const { data: already } = await supabase
        .from("registrations")
        .select(
          "id, run_id, bib_number, paid, created_at, checked_in_at, started_at, finished_at"
        )
        .eq("run_id", runId)
        .eq("user_id", userId)
        .maybeSingle();
      if (already) return { registration: already, alreadyExisted: true };
    }
    // The database refused the seat (enforce_run_capacity). This only
    // happens when someone paid after their seat hold expired and the run
    // filled in the meantime, so the money has to go back.
    if (error.message.includes("run_full")) {
      let refunded = false;
      try {
        await getRazorpay().payments.refund(razorpayPaymentId, {
          speed: "normal",
          notes: { reason: "run_full", runId, userId },
        });
        refunded = true;
      } catch (e) {
        console.error(
          `REFUND FAILED, refund payment ${razorpayPaymentId} manually:`,
          e
        );
      }
      return {
        error: refunded
          ? "Sorry, this run just filled up. Your payment has been refunded."
          : "Sorry, this run just filled up. We'll refund your payment shortly.",
        status: 409,
        soldOut: true,
      };
    }
    return { error: error.message, status: 500 };
  }

  if (userEmail) {
    const ticket = ticketConfirmationEmail(run, registration.bib_number);
    const receipt = paymentReceiptEmail(run, paidInr ?? run.feeInr);
    sendEmail({ to: userEmail, subject: ticket.subject, html: ticket.html }).catch(
      (e) => console.error("Failed to send ticket confirmation email:", e)
    );
    sendEmail({ to: userEmail, subject: receipt.subject, html: receipt.html }).catch(
      (e) => console.error("Failed to send payment receipt email:", e)
    );
  }

  return { registration };
}
