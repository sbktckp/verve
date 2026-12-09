import Link from "next/link";
import { Plus } from "lucide-react";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatRunDateLong } from "@/lib/format";
import { runStatus } from "@/lib/adminRunStatus";
import { Badge, btnPrimary, btnSecondary, Card, PageHeader } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function AdminRunsPage() {
  const db = createAdminClient();
  const [{ data: runs }, { data: started }] = await Promise.all([
    db.from("runs_with_spots").select("*").order("date", { ascending: false }),
    db.from("runs").select("id, started_at"),
  ]);
  const startedBy = new Map((started ?? []).map((r) => [r.id as string, r.started_at as string | null]));

  return (
    <div className="space-y-6 px-5 py-8 sm:px-8 sm:py-10">
      <PageHeader
        title="Runs"
        subtitle="Create, edit and manage every run."
        actions={
          <Link href="/admin/runs/new" className={btnPrimary}>
            <Plus className="h-4 w-4" /> New run
          </Link>
        }
      />
      <Card className="divide-y divide-ink/10">
        {(runs ?? []).length === 0 && <p className="p-5 text-sm text-ink/55">No runs yet.</p>}
        {(runs ?? []).map((r) => {
          const status = runStatus({
            date: r.date as string,
            startedAt: startedBy.get(r.id as string) ?? null,
            startsAt: (r.starts_at as string | null) ?? null,
            opensAt: (r.registration_opens_at as string | null) ?? null,
            spotsTotal: r.spots_total as number,
            spotsTaken: r.spots_taken as number,
            privateTo: (r.visible_to_email as string | null) ?? null,
          });
          const tone = status === "Open" ? "green" : status === "Sold out" ? "amber" : status === "Closed" ? "gray" : "blue";
          return (
            <div key={r.id as string} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-ink">{r.title as string}</p>
                  <Badge tone={tone}>{status}</Badge>
                  {r.pair_only && <Badge tone="blue">Duo</Badge>}
                </div>
                <p className="mt-0.5 text-xs text-ink/55">
                  {r.date_tba ? "Date to be announced" : formatRunDateLong(r.date as string)} · {r.time as string} ·{" "}
                  {r.fee_inr === 0 ? "Free" : `₹${r.fee_inr}`} · {r.spots_taken as number} seats taken
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                <Link href={`/runs/${r.id}`} className={btnSecondary} target="_blank">
                  View
                </Link>
                <Link href={`/admin/runs/${r.id}`} className={btnSecondary}>
                  Registrations
                </Link>
                <Link href={`/admin/runs/${r.id}/edit`} className={btnPrimary}>
                  Edit
                </Link>
              </div>
            </div>
          );
        })}
      </Card>
    </div>
  );
}
