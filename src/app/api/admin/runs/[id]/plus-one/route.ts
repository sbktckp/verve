import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { ADMIN_EMAILS } from "@/lib/admin";
import { mapRun, type RunRow } from "@/lib/mappers";
import { sendEmail } from "@/lib/email/send";
import { duoPairedEmail } from "@/lib/email/templates";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ASSIGN_ERRORS: Record<string, string> = {
  not_waiting: "That runner isn't waiting for a plus-one any more.",
  same_user: "A runner can't be their own plus-one.",
  already_registered: "That person already has a ticket for this run.",
  partner_busy: "That person is in the middle of checking out for this run.",
};

// Admin: pair a solo runner with a plus-one, or take the plus-one back off.
//   { action: "assign",   holderId, partnerEmail }
//   { action: "unassign", holderId }
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: runId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email || !ADMIN_EMAILS.includes(user.email)) {
    return NextResponse.json({ error: "Not authorized" }, { status: 403 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    action?: string;
    holderId?: string;
    partnerEmail?: string;
  };
  if (!body.holderId || (body.action !== "assign" && body.action !== "unassign")) {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }

  const admin = createAdminClient();
  const { data: runRow } = await admin
    .from("runs_with_spots")
    .select("*")
    .eq("id", runId)
    .maybeSingle();
  if (!runRow) {
    return NextResponse.json({ error: "Run not found" }, { status: 404 });
  }
  const run = mapRun(runRow as RunRow);

  async function nameAndEmail(userId: string) {
    const [{ data: reg }, { data: profile }] = await Promise.all([
      admin
        .from("registrations")
        .select("user_email, bib_number")
        .eq("run_id", runId)
        .eq("user_id", userId)
        .maybeSingle(),
      admin.from("profiles").select("name").eq("id", userId).maybeSingle(),
    ]);
    return {
      email: (reg?.user_email as string | undefined) ?? null,
      bib: (reg?.bib_number as string | undefined) ?? "",
      name: (profile?.name as string | undefined) || "your partner",
    };
  }

  if (body.action === "unassign") {
    const { error } = await admin.rpc("unassign_plus_one", {
      p_run_id: runId,
      p_holder: body.holderId,
    });
    if (error) {
      const msg = error.message.includes("partner_checked_in")
        ? "Their plus-one has already checked in, so they can't be removed."
        : error.message.includes("not_paired")
          ? "That runner doesn't have a plus-one assigned."
          : "Couldn't remove the plus-one, try again.";
      if (!/partner_checked_in|not_paired/.test(error.message)) {
        console.error("unassign_plus_one failed:", error);
      }
      return NextResponse.json({ error: msg }, { status: 409 });
    }
    return NextResponse.json({ ok: true });
  }

  const email = (body.partnerEmail ?? "").trim().toLowerCase();
  if (!EMAIL_RE.test(email) || email.length > 254) {
    return NextResponse.json({ error: "Enter a valid email" }, { status: 400 });
  }
  const { data: found, error: findError } = await admin
    .rpc("find_user_by_email", { p_email: email })
    .maybeSingle<{ id: string; name: string | null }>();
  if (findError) {
    console.error("find_user_by_email failed:", findError);
    return NextResponse.json({ error: "Couldn't look that email up" }, { status: 500 });
  }
  if (!found) {
    return NextResponse.json(
      { error: "No Verve account with that email yet. Ask them to sign up first." },
      { status: 404 }
    );
  }

  const { error } = await admin.rpc("assign_plus_one", {
    p_run_id: runId,
    p_holder: body.holderId,
    p_partner: found.id,
  });
  if (error) {
    const key = Object.keys(ASSIGN_ERRORS).find((k) => error.message.includes(k));
    if (!key) console.error("assign_plus_one failed:", error);
    return NextResponse.json(
      { error: key ? ASSIGN_ERRORS[key] : "Couldn't assign the plus-one, try again." },
      { status: key ? 409 : 500 }
    );
  }

  // Best-effort emails to both halves of the new duo.
  try {
    const [holder, partner] = await Promise.all([
      nameAndEmail(body.holderId),
      nameAndEmail(found.id),
    ]);
    const sends: Promise<unknown>[] = [];
    if (holder.email) {
      const mail = duoPairedEmail(run, {
        partnerName: partner.name,
        bibNumber: holder.bib,
        partnerBib: partner.bib,
        paidByThem: true,
      });
      sends.push(sendEmail({ to: holder.email, ...mail }));
    }
    if (partner.email) {
      const mail = duoPairedEmail(run, {
        partnerName: holder.name,
        bibNumber: partner.bib,
        partnerBib: holder.bib,
        paidByThem: false,
      });
      sends.push(sendEmail({ to: partner.email, ...mail }));
    }
    await Promise.allSettled(sends);
  } catch (e) {
    console.error("plus-one emails failed:", e);
  }

  return NextResponse.json({ ok: true });
}
