import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { ADMIN_EMAILS } from "@/lib/admin";
import { getRun } from "@/lib/supabase/queries";
import { formatRunDateLong } from "@/lib/format";
import RunnerDetailsTable, {
  type RunnerDetailsRow,
} from "@/components/admin/RunnerDetailsTable";
import LiveRegistrations, {
  type RegistrationRow,
} from "@/components/admin/LiveRegistrations";

export default async function AdminRunRegistrationsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email || !ADMIN_EMAILS.includes(user.email)) {
    redirect("/");
  }

  const run = await getRun(id);
  if (!run) notFound();

  const { data: runRow } = await supabase
    .from("runs")
    .select("started_at")
    .eq("id", id)
    .maybeSingle();

  const { data: registrations } = await supabase
    .from("registrations")
    .select(
      "id, user_id, user_email, bib_number, paid, created_at, checked_in_at, started_at, finished_at, chosen_distance_km"
    )
    .eq("run_id", id)
    .eq("hidden", false)
    .order("created_at", { ascending: true });

  const rows = (registrations ?? []) as RegistrationRow[];

  const { data: details } = run.requiresDetails
    ? await supabase
        .from("registrations")
        .select(
          "id, user_email, bib_number, created_at, checked_in_at, full_name, roll_no, phone, hostel_name, hostel_email, mental_health_rating"
        )
        .eq("run_id", id)
        .eq("hidden", false)
        .order("created_at", { ascending: true })
    : { data: [] };
  const detailRows = (details ?? []) as RunnerDetailsRow[];

  const { data: profiles } = rows.length
    ? await supabase
        .from("profiles")
        .select("id, name")
        .in(
          "id",
          rows.map((r) => r.user_id)
        )
    : { data: [] };

  const nameByUserId = new Map(
    (profiles ?? []).map((p) => [p.id as string, p.name as string])
  );

  return (
    <div className="mx-auto max-w-3xl px-6 py-10 sm:px-8 sm:py-14">
      <Link
        href="/admin/runs"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink/60"
      >
        <ArrowLeft className="h-4 w-4" /> All runs
      </Link>

      <span className="mt-4 block text-xs font-bold uppercase tracking-widest text-brick">
        Admin
      </span>
      <h1 className="mt-2 font-display text-4xl leading-[0.95] tracking-tight text-ink sm:text-5xl">
        {run.title}
      </h1>
      <p className="mt-2 text-sm text-ink/60">
        {formatRunDateLong(run.date)} · {run.time} · {rows.length} registered
      </p>

      {run.requiresDetails && (
        <RunnerDetailsTable
          runId={id}
          runTitle={run.title}
          initialRows={detailRows}
        />
      )}

      <LiveRegistrations
        runId={id}
        distanceKm={run.distanceKm}
        initialRows={rows}
        initialNames={Object.fromEntries(nameByUserId)}
        initialRunStartedAt={runRow?.started_at ?? null}
      />
    </div>
  );
}
