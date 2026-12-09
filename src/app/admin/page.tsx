import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatRunDateLong } from "@/lib/format";
import { isUpcomingRun } from "@/lib/mappers";
import { runStatus } from "@/lib/adminRunStatus";
import { Badge, btnPrimary, btnSecondary, Card, PageHeader, Stat } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export default async function AdminOverviewPage() {
  const db = createAdminClient();
  const [{ data: runs }, { data: regs }, { count: pending }, { data: posts }] = await Promise.all([
    db.from("runs_with_spots").select("*").order("date", { ascending: true }),
    db.from("registrations").select("run_id, paid, amount_paid_inr, created_at, hidden").eq("hidden", false),
    db.from("progress_submissions").select("id", { count: "exact", head: true }).eq("status", "pending"),
    db.from("announcements").select("id, title, created_at").order("created_at", { ascending: false }).limit(3),
  ]);
  const { data: started } = await db.from("runs").select("id, started_at");
  const startedBy = new Map((started ?? []).map((r) => [r.id as string, r.started_at as string | null]));

  const paid = (regs ?? []).filter((r) => r.paid);
  const revenue = paid.reduce((t, r) => t + (r.amount_paid_inr ?? 0), 0);
  const weekAgo = new Date().getTime() - 7 * 864e5;
  const thisWeek = paid.filter((r) => new Date(r.created_at as string).getTime() > weekAgo).length;
  const upcoming = (runs ?? []).filter((r) => isUpcomingRun(r.date as string, r.starts_at as string | null));
  const perRun = new Map<string, { n: number; rev: number }>();
  for (const r of paid) {
    const c = perRun.get(r.run_id as string) ?? { n: 0, rev: 0 };
    c.n += 1;
    c.rev += r.amount_paid_inr ?? 0;
    perRun.set(r.run_id as string, c);
  }

  return (
    <div className="space-y-8 px-5 py-8 sm:px-8 sm:py-10">
      <PageHeader
        title="Overview"
        subtitle="Everything happening across Verve Run Club."
        actions={
          <>
            <Link href="/admin/runs/new" className={btnPrimary}>
              <Plus className="h-4 w-4" /> New run
            </Link>
            <Link href="/admin/announcements" className={btnSecondary}>
              Post announcement
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Tickets sold" value={paid.length} hint={`${thisWeek} in the last 7 days`} />
        <Stat label="Revenue" value={inr(revenue)} hint="Across all runs" />
        <Stat label="Upcoming runs" value={upcoming.length} />
        <Stat
          label="Reviews waiting"
          value={pending ?? 0}
          hint={pending ? "Open progress reviews" : "All caught up"}
        />
      </div>

      <section>
        <h2 className="text-sm font-bold uppercase tracking-widest text-ink/50">Upcoming runs</h2>
        <Card className="mt-3 divide-y divide-ink/10">
          {upcoming.length === 0 && (
            <p className="p-5 text-sm text-ink/55">No upcoming runs. Create one to get started.</p>
          )}
          {upcoming.map((r) => {
            const c = perRun.get(r.id as string) ?? { n: 0, rev: 0 };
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
                  <div className="flex items-center gap-2">
                    <p className="truncate font-semibold text-ink">{r.title as string}</p>
                    <Badge tone={tone}>{status}</Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-ink/55">
                    {r.date_tba ? "Date to be announced" : formatRunDateLong(r.date as string)} · {r.time as string} · {r.location as string}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-5">
                  <div className="text-right">
                    <p className="text-sm font-semibold text-ink">
                      {r.spots_taken as number}
                      {(r.spots_total as number) < 500 && ` / ${r.spots_total as number}`} seats
                    </p>
                    <p className="text-xs text-ink/50">{inr(c.rev)} collected</p>
                  </div>
                  <div className="flex gap-2">
                    <Link href={`/admin/runs/${r.id}`} className={btnSecondary}>
                      Manage
                    </Link>
                    <Link href={`/admin/runs/${r.id}/edit`} className={btnPrimary}>
                      Edit
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </Card>
      </section>

      <section>
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-widest text-ink/50">Recent announcements</h2>
          <Link href="/admin/announcements" className="inline-flex items-center gap-1 text-xs font-semibold text-ink/60 hover:text-ink">
            All <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>
        <Card className="mt-3 divide-y divide-ink/10">
          {(posts ?? []).length === 0 && <p className="p-5 text-sm text-ink/55">Nothing posted yet.</p>}
          {(posts ?? []).map((p) => (
            <div key={p.id as string} className="flex items-center justify-between gap-3 p-4 text-sm">
              <span className="truncate font-medium text-ink">{p.title as string}</span>
              <span className="shrink-0 text-xs text-ink/45">
                {new Date(p.created_at as string).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
              </span>
            </div>
          ))}
        </Card>
      </section>
    </div>
  );
}
