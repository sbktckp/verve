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
import PlusOneDesk, {
  type Duo,
  type SoloRunner,
} from "@/components/admin/PlusOneDesk";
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

  // Solo sign-ups and paired duos (pair-only runs). Tolerates the solo
  // columns not being migrated yet: the desk just stays empty.
  let waiting: SoloRunner[] = [];
  let duos: Duo[] = [];
  if (run.pairOnly) {
    const { data: pairRows, error: pairError } = await supabase
      .from("registrations")
      .select(
        "user_id, user_email, bib_number, created_at, partner_user_id, seeking_partner, checked_in_at"
      )
      .eq("run_id", id)
      .eq("hidden", false)
      .or("seeking_partner.eq.true,partner_user_id.not.is.null")
      .order("created_at", { ascending: true });
    if (!pairError) {
      const all = pairRows ?? [];
      const byUser = new Map(all.map((r) => [r.user_id as string, r]));
      const missing = all
        .flatMap((r) => [r.user_id as string, r.partner_user_id as string | null])
        .filter((x): x is string => !!x && !nameByUserId.has(x));
      if (missing.length) {
        const { data: more } = await supabase
          .from("profiles")
          .select("id, name")
          .in("id", missing);
        for (const p of more ?? []) nameByUserId.set(p.id as string, p.name as string);
      }
      const nameOf = (uid: string) => nameByUserId.get(uid) ?? "Runner";
      waiting = all
        .filter((r) => r.seeking_partner && !r.partner_user_id)
        .map((r) => ({
          userId: r.user_id as string,
          name: nameOf(r.user_id as string),
          email: (r.user_email as string | null) ?? null,
          bib: r.bib_number as string,
          joinedAt: r.created_at as string,
        }));
      duos = all
        .filter((r) => {
          if (!r.partner_user_id) return false;
          // list each pair once, whichever half comes first
          const other = byUser.get(r.partner_user_id as string);
          return !other?.partner_user_id || (r.user_id as string) < (r.partner_user_id as string);
        })
        .map((r) => {
          const other = byUser.get(r.partner_user_id as string);
          return {
            holderId: r.user_id as string,
            holderName: nameOf(r.user_id as string),
            holderEmail: (r.user_email as string | null) ?? null,
            partnerName: nameOf(r.partner_user_id as string),
            partnerEmail: (other?.user_email as string | null) ?? null,
            canRemove: !r.checked_in_at && !other?.checked_in_at,
          };
        });
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-10 sm:px-8 sm:py-14">
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/admin/runs"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink/60"
        >
          <ArrowLeft className="h-4 w-4" /> All runs
        </Link>
        <Link
          href={`/admin/runs/${id}/edit`}
          className="rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-cream"
        >
          Edit run
        </Link>
      </div>

      <span className="mt-4 block text-xs font-bold uppercase tracking-widest text-brick">
        Admin
      </span>
      <h1 className="mt-2 font-display text-4xl leading-[0.95] tracking-tight text-ink sm:text-5xl">
        {run.title}
      </h1>
      <p className="mt-2 text-sm text-ink/60">
        {formatRunDateLong(run.date)} · {run.time} · {rows.length} registered
      </p>

      {run.pairOnly && (
        <PlusOneDesk runId={id} waiting={waiting} duos={duos} />
      )}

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
