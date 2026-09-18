import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { ADMIN_EMAILS } from "@/lib/admin";
import { mapRun, type RunRow } from "@/lib/mappers";
import { sendEmail } from "@/lib/email/send";
import { raceStartEmail } from "@/lib/email/templates";

// Starts the race for every runner who's already checked in (scanned or
// manually entered) but not yet started — their clocks all start together,
// right now. Anyone checked in after this point starts immediately on
// their own scan instead (see /api/admin/scan).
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

  const { data: runRow } = await supabase
    .from("runs_with_spots")
    .select("*")
    .eq("id", runId)
    .maybeSingle();
  if (!runRow) {
    return NextResponse.json({ error: "Run not found" }, { status: 404 });
  }
  const run = mapRun(runRow as RunRow);
  const alreadyStartedAt = (runRow as RunRow & { started_at: string | null })
    .started_at;
  if (alreadyStartedAt) {
    return NextResponse.json({
      action: "already-started",
      startedAt: alreadyStartedAt,
    });
  }

  const startedAt = new Date().toISOString();

  const { error: runUpdateError } = await supabase
    .from("runs")
    .update({ started_at: startedAt })
    .eq("id", runId)
    .is("started_at", null);
  if (runUpdateError) {
    return NextResponse.json({ error: runUpdateError.message }, { status: 500 });
  }

  const { data: ready } = await supabase
    .from("registrations")
    .select("id, user_email, bib_number")
    .eq("run_id", runId)
    .not("checked_in_at", "is", null)
    .is("started_at", null)
    .is("finished_at", null);
  const readyRows = ready ?? [];

  if (readyRows.length > 0) {
    const { error: regUpdateError } = await supabase
      .from("registrations")
      .update({ started_at: startedAt })
      .in(
        "id",
        readyRows.map((r) => r.id)
      );
    if (regUpdateError) {
      return NextResponse.json({ error: regUpdateError.message }, { status: 500 });
    }
  }

  for (const r of readyRows) {
    if (!r.user_email) continue;
    const { subject, html } = raceStartEmail(run, r.bib_number);
    sendEmail({ to: r.user_email, subject, html }).catch((e) =>
      console.error("Failed to send race-start email:", e)
    );
  }

  return NextResponse.json({
    action: "started",
    startedAt,
    startedCount: readyRows.length,
  });
}
