import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { ADMIN_EMAILS } from "@/lib/admin";
import { mapRun, type RunRow } from "@/lib/mappers";
import { sendEmail } from "@/lib/email/send";
import { raceCompletionEmail, raceStartEmail } from "@/lib/email/templates";
import { formatDurationLong, formatPace, paceSecPerKm } from "@/lib/stats";


export async function POST(request: Request) {
  const { registrationId, runId, bibNumber } = await request.json();
  if (!registrationId && !(runId && bibNumber)) {
    return NextResponse.json(
      { error: "registrationId or (runId and bibNumber) is required" },
      { status: 400 }
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email || !ADMIN_EMAILS.includes(user.email)) {
    return NextResponse.json({ error: "Not authorized" }, { status: 403 });
  }

  // Bib numbers aren't guaranteed globally unique, only meaningful within a
  // single run, so the manual fallback (used when the QR won't scan) always
  // looks a runner up scoped to the run it's being entered from rather than
  // by bib alone.
  const lookup = registrationId
    ? supabase
        .from("registrations")
        .select(
          "id, run_id, user_id, user_email, bib_number, checked_in_at, started_at, finished_at, chosen_distance_km"
        )
        .eq("id", registrationId)
        .maybeSingle()
    : supabase
        .from("registrations")
        .select(
          "id, run_id, user_id, user_email, bib_number, checked_in_at, started_at, finished_at, chosen_distance_km"
        )
        .eq("run_id", runId)
        .eq("bib_number", bibNumber)
        .maybeSingle();

  const { data: registration, error: regError } = await lookup;
  if (regError || !registration) {
    return NextResponse.json(
      { error: "Ticket not found" },
      { status: 404 }
    );
  }

  const { data: runRow } = await supabase
    .from("runs_with_spots")
    .select("*")
    .eq("id", registration.run_id)
    .maybeSingle();
  if (!runRow) {
    return NextResponse.json({ error: "Run not found" }, { status: 404 });
  }
  const run = mapRun(runRow as RunRow);
  const runStartedAt = (runRow as RunRow & { started_at: string | null })
    .started_at;

  const { data: profile } = await supabase
    .from("profiles")
    .select("name")
    .eq("id", registration.user_id)
    .maybeSingle();
  const runnerName = profile?.name ?? "Runner";

  if (registration.finished_at) {
    return NextResponse.json({
      action: "already-finished",
      runnerName,
      bibNumber: registration.bib_number,
      runTitle: run.title,
    });
  }

  // Multi-distance runs (distance_km 0): the runner picks 3/5/7 km on their
  // ticket, which hides the QR until they do, so this only trips on a manual
  // bib lookup. The chosen distance drives pace and the stored activity.
  const runnerDistanceKm =
    registration.chosen_distance_km ?? (run.distanceKm > 0 ? run.distanceKm : null);
  if (!runnerDistanceKm) {
    return NextResponse.json(
      { error: `${runnerName} (${registration.bib_number}) hasn't chosen a distance yet` },
      { status: 409 }
    );
  }

  if (!registration.checked_in_at) {
    // First-ever scan: check the runner in. If the admin has already
    // started the run, a fresh check-in is a late arrival, so their clock
    // starts immediately rather than waiting on a start that already
    // happened. Otherwise they're just marked present ("ready") and their
    // clock starts later, in bulk, when the run is started.
    const now = new Date().toISOString();
    const startedAt = runStartedAt ? now : null;

    const { error: updateError } = await supabase
      .from("registrations")
      .update({ checked_in_at: now, ...(startedAt ? { started_at: startedAt } : {}) })
      .eq("id", registration.id);
    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }

    if (startedAt) {
      if (registration.user_email) {
        const { subject, html } = raceStartEmail(run, registration.bib_number);
        sendEmail({ to: registration.user_email, subject, html }).catch((e) =>
          console.error("Failed to send race-start email:", e)
        );
      }
      return NextResponse.json({
        action: "started",
        runnerName,
        bibNumber: registration.bib_number,
        runTitle: run.title,
        startedAt,
      });
    }

    return NextResponse.json({
      action: "checked-in",
      runnerName,
      bibNumber: registration.bib_number,
      runTitle: run.title,
    });
  }

  if (!registration.started_at) {
    // Checked in, but the admin hasn't started the run yet — nothing to do.
    return NextResponse.json({
      action: "already-checked-in",
      runnerName,
      bibNumber: registration.bib_number,
      runTitle: run.title,
    });
  }

  // Second scan: stop the clock.
  const finishedAt = new Date();
  const startedAt = new Date(registration.started_at);
  // Whole seconds, rounded once: the same value the run_directory view
  // derives, so the email, the leaderboard and the stored activity agree.
  const elapsedSec = Math.max(
    0,
    Math.round((finishedAt.getTime() - startedAt.getTime()) / 1000)
  );

  const { error: updateError } = await supabase
    .from("registrations")
    .update({ finished_at: finishedAt.toISOString() })
    .eq("id", registration.id);
  if (updateError) {
    return NextResponse.json({ error: updateError.message }, { status: 500 });
  }

  // Reuse the same strava_activities table the manual-verification flow
  // writes to, so this run's stats show up automatically everywhere
  // (profile stats, leaderboard, insights).
  await supabase.from("strava_activities").insert({
    user_id: registration.user_id,
    name: run.title,
    date: run.date,
    distance_km: runnerDistanceKm,
    duration_min: elapsedSec / 60,
    elevation_m: 0,
  });

  const elapsedLabel = formatDurationLong(elapsedSec);
  const paceLabel = formatPace(paceSecPerKm(elapsedSec, runnerDistanceKm));

  if (registration.user_email) {
    const { subject, html } = raceCompletionEmail(
      run,
      elapsedLabel,
      paceLabel,
      runnerDistanceKm
    );
    sendEmail({ to: registration.user_email, subject, html }).catch((e) =>
      console.error("Failed to send race-completion email:", e)
    );
  }

  return NextResponse.json({
    action: "finished",
    runnerName,
    bibNumber: registration.bib_number,
    runTitle: run.title,
    elapsedLabel,
    paceLabel,
  });
}
