import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { mapRun, type RunRow } from "@/lib/mappers";
import { getRazorpay } from "@/lib/razorpay";
import { sendEmail } from "@/lib/email/send";
import {
  duoPairedEmail,
  paymentReceiptEmail,
  soloTicketEmail,
  ticketConfirmationEmail,
} from "@/lib/email/templates";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Run } from "@/lib/types";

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
// back: e.g. a UPI app switch that doesn't return, or the tab getting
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

  if (run.pairOnly) {
    // A payment that already produced tickets is done, even if an admin has
    // since moved a ticket to someone else. Without this, a webhook retry or
    // reconcile would try to seat the payer again and refund them.
    const { data: made } = await createAdminClient()
      .from("registrations")
      .select(`user_id, ${REGISTRATION_SELECT}`)
      .eq("run_id", runId)
      .eq("razorpay_payment_id", razorpayPaymentId);
    if (made?.length) {
      const row = made.find((r) => r.user_id === userId) ?? made[0];
      return { registration: row, alreadyExisted: true };
    }
    return fulfillDuo({
      run,
      userId,
      userEmail,
      razorpayOrderId,
      razorpayPaymentId,
      paidInr,
    });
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
    // fulfilled once: by the client verify call, the webhook, or a retry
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

const REGISTRATION_SELECT =
  "id, run_id, bib_number, paid, created_at, checked_in_at, started_at, finished_at";

// Duo ticket: one payment, two registrations, created together by
// fulfill_pair so neither runner can end up with half a duo. The partner is
// read from the Razorpay order's own notes (set server-side in create-order),
// never from the browser, and the order must belong to this payer.
async function fulfillDuo({
  run,
  userId,
  userEmail,
  razorpayOrderId,
  razorpayPaymentId,
  paidInr,
}: {
  run: Run;
  userId: string;
  userEmail: string | null;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  paidInr: number | null;
}): Promise<FulfillResult> {
  let partnerId: string | undefined;
  let solo = false;
  try {
    const order = await getRazorpay().orders.fetch(razorpayOrderId);
    const notes = (order.notes ?? {}) as Record<string, string>;
    if (notes.userId !== userId || notes.runId !== run.id) {
      return { error: "This payment doesn't match your checkout", status: 400 };
    }
    partnerId = notes.partnerId;
    solo = notes.solo === "1";
  } catch (e) {
    console.error("Could not read order notes for", razorpayOrderId, e);
    return { error: "Couldn't confirm your duo, we'll sort it out shortly", status: 502 };
  }
  if (solo && !partnerId) {
    return fulfillSolo({ run, userId, userEmail, razorpayOrderId, razorpayPaymentId, paidInr });
  }
  if (!partnerId) {
    return { error: "This order has no plus-one attached", status: 400 };
  }

  const admin = createAdminClient();
  const { data: rows, error } = await admin.rpc("fulfill_pair", {
    p_run_id: run.id,
    p_holder: userId,
    p_partner: partnerId,
    p_order_id: razorpayOrderId,
    p_payment_id: razorpayPaymentId,
    p_amount_inr: paidInr ?? run.feeInr,
  });

  // The client verify call and the webhook raced, and the other one created
  // the tickets first: that's success, not a failure.
  if (error?.code === "23505") {
    const { data: already } = await admin
      .from("registrations")
      .select(REGISTRATION_SELECT)
      .eq("run_id", run.id)
      .eq("user_id", userId)
      .maybeSingle();
    if (already) return { registration: already, alreadyExisted: true };
  }

  if (error) {
    // The duo couldn't be seated (filled up after the hold expired, or one of
    // them got a ticket some other way meanwhile): the money goes back.
    if (/run_full|partner_registered|partner_invalid|pair_only/.test(error.message)) {
      const refunded = await refund(razorpayPaymentId, run.id, userId, error.message);
      const why = error.message.includes("run_full")
        ? "this run just filled up"
        : "one of you already has a ticket for this run";
      return {
        error: refunded
          ? `Sorry, ${why}. Your payment has been refunded.`
          : `Sorry, ${why}. We'll refund your payment shortly.`,
        status: 409,
        soldOut: true,
      };
    }
    console.error("fulfill_pair failed:", error);
    return { error: error.message, status: 500 };
  }

  const list = (rows ?? []) as {
    registration_id: string;
    user_id: string;
    bib_number: string;
    already: boolean;
  }[];
  const mine = list.find((r) => r.user_id === userId);
  const theirs = list.find((r) => r.user_id === partnerId);
  if (!mine) return { error: "Ticket not found after payment", status: 500 };

  const { data: registration } = await admin
    .from("registrations")
    .select(REGISTRATION_SELECT)
    .eq("id", mine.registration_id)
    .single();
  if (!registration) return { error: "Ticket not found after payment", status: 500 };

  // Emails go out once, on the call that actually created the tickets.
  if (!mine.already && theirs) {
    sendDuoEmails(admin, {
      run,
      payer: { id: userId, email: userEmail, bib: mine.bib_number },
      partner: { id: partnerId, bib: theirs.bib_number },
      paidInr: paidInr ?? run.feeInr,
    }).catch((e) => console.error("Failed to send duo emails:", e));
  }

  return { registration, alreadyExisted: mine.already };
}

// Solo sign-up on a duo run: one ticket now, the plus-one is assigned later by
// an admin into the second seat, which fulfill_solo keeps reserved.
async function fulfillSolo({
  run,
  userId,
  userEmail,
  razorpayOrderId,
  razorpayPaymentId,
  paidInr,
}: {
  run: Run;
  userId: string;
  userEmail: string | null;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  paidInr: number | null;
}): Promise<FulfillResult> {
  const admin = createAdminClient();
  const { data: rows, error } = await admin.rpc("fulfill_solo", {
    p_run_id: run.id,
    p_user: userId,
    p_order_id: razorpayOrderId,
    p_payment_id: razorpayPaymentId,
    p_amount_inr: paidInr ?? run.feeInr,
  });

  // The client verify call and the webhook raced: the other one won.
  if (error?.code === "23505") {
    const { data: already } = await admin
      .from("registrations")
      .select(REGISTRATION_SELECT)
      .eq("run_id", run.id)
      .eq("user_id", userId)
      .maybeSingle();
    if (already) return { registration: already, alreadyExisted: true };
  }

  if (error) {
    // Filled up after the hold expired, or they already hold a ticket: refund.
    if (/run_full|already_registered|pair_only/.test(error.message)) {
      const refunded = await refund(razorpayPaymentId, run.id, userId, error.message);
      const why = error.message.includes("run_full")
        ? "this run just filled up"
        : "you already have a ticket for this run";
      return {
        error: refunded
          ? `Sorry, ${why}. Your payment has been refunded.`
          : `Sorry, ${why}. We'll refund your payment shortly.`,
        status: 409,
        soldOut: true,
      };
    }
    console.error("fulfill_solo failed:", error);
    return { error: error.message, status: 500 };
  }

  const mine = ((rows ?? []) as { registration_id: string; bib_number: string; already: boolean }[])[0];
  if (!mine) return { error: "Ticket not found after payment", status: 500 };

  const { data: registration } = await admin
    .from("registrations")
    .select(REGISTRATION_SELECT)
    .eq("id", mine.registration_id)
    .single();
  if (!registration) return { error: "Ticket not found after payment", status: 500 };

  // Emails go out once, on the call that actually created the ticket.
  if (!mine.already && userEmail) {
    const ticket = soloTicketEmail(run, mine.bib_number);
    const receipt = paymentReceiptEmail(run, paidInr ?? run.feeInr);
    sendEmail({ to: userEmail, subject: ticket.subject, html: ticket.html }).catch((e) =>
      console.error("Failed to send solo ticket email:", e)
    );
    sendEmail({ to: userEmail, subject: receipt.subject, html: receipt.html }).catch((e) =>
      console.error("Failed to send payment receipt email:", e)
    );
  }

  return { registration, alreadyExisted: mine.already };
}

async function refund(paymentId: string, runId: string, userId: string, reason: string) {
  try {
    await getRazorpay().payments.refund(paymentId, {
      speed: "normal",
      notes: { reason: reason.slice(0, 200), runId, userId },
    });
    return true;
  } catch (e) {
    console.error(`REFUND FAILED, refund payment ${paymentId} manually:`, e);
    return false;
  }
}

async function sendDuoEmails(
  admin: SupabaseClient,
  {
    run,
    payer,
    partner,
    paidInr,
  }: {
    run: Run;
    payer: { id: string; email: string | null; bib: string };
    partner: { id: string; bib: string };
    paidInr: number;
  }
) {
  const [{ data: profiles }, { data: partnerAuth }, payerAuth] = await Promise.all([
    admin.from("profiles").select("id, name").in("id", [payer.id, partner.id]),
    admin.auth.admin.getUserById(partner.id),
    payer.email ? Promise.resolve(null) : admin.auth.admin.getUserById(payer.id),
  ]);
  const nameOf = (id: string) =>
    profiles?.find((p) => p.id === id)?.name ?? "your plus-one";
  const payerEmail = payer.email ?? payerAuth?.data.user?.email ?? null;
  const partnerEmail = partnerAuth?.user?.email ?? null;

  const jobs: Promise<unknown>[] = [];
  if (payerEmail) {
    const paired = duoPairedEmail(run, {
      partnerName: nameOf(partner.id),
      bibNumber: payer.bib,
      partnerBib: partner.bib,
      paidByThem: true,
    });
    const receipt = paymentReceiptEmail(run, paidInr);
    jobs.push(
      sendEmail({ to: payerEmail, subject: paired.subject, html: paired.html }),
      sendEmail({ to: payerEmail, subject: receipt.subject, html: receipt.html })
    );
  }
  if (partnerEmail) {
    const paired = duoPairedEmail(run, {
      partnerName: nameOf(payer.id),
      bibNumber: partner.bib,
      partnerBib: payer.bib,
      paidByThem: false,
    });
    jobs.push(sendEmail({ to: partnerEmail, subject: paired.subject, html: paired.html }));
  }
  await Promise.all(jobs);
}
