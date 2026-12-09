import { createAdminClient } from "@/lib/supabase/admin";
import ExpenseManager, { type ExpenseItem } from "@/components/admin/ExpenseManager";
import { Card, PageHeader, Stat } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

const inr = (n: number) => `${n < 0 ? "-" : ""}₹${Math.abs(n).toLocaleString("en-IN")}`;
const IST = { timeZone: "Asia/Kolkata" } as const;
const monthOf = (iso: string) => new Date(iso).toLocaleDateString("en-CA", IST).slice(0, 7);
const monthLabel = (m: string) =>
  new Date(`${m}-01T00:00:00Z`).toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "UTC" });

type Exp = {
  id: string;
  run_id: string | null;
  category: string;
  description: string;
  amount_inr: number;
  status: "planned" | "paid";
  incurred_on: string;
};

export default async function FinancePage() {
  const db = createAdminClient();
  const [{ data: runs }, { data: regs }, expRes] = await Promise.all([
    db.from("runs").select("id, title, date").order("date", { ascending: false }),
    db.from("registrations").select("run_id, amount_paid_inr, created_at").eq("paid", true).eq("hidden", false),
    db.from("run_expenses").select("*").order("created_at", { ascending: false }),
  ]);
  const ready = !expRes.error;
  const expenses = ((expRes.data ?? []) as Exp[]);
  const titleOf = new Map((runs ?? []).map((r) => [r.id as string, r.title as string]));

  const revenue = (regs ?? []).reduce((t, r) => t + (r.amount_paid_inr ?? 0), 0);
  const spent = expenses.filter((e) => e.status === "paid").reduce((t, e) => t + e.amount_inr, 0);
  const planned = expenses.filter((e) => e.status === "planned").reduce((t, e) => t + e.amount_inr, 0);

  // Per run
  const byRun = new Map<string, { title: string; tickets: number; revenue: number; spent: number; planned: number }>();
  const row = (id: string) => {
    let v = byRun.get(id);
    if (!v) {
      v = { title: id === "general" ? "General (no run)" : (titleOf.get(id) ?? id), tickets: 0, revenue: 0, spent: 0, planned: 0 };
      byRun.set(id, v);
    }
    return v;
  };
  for (const r of regs ?? []) {
    const v = row(r.run_id as string);
    v.tickets += 1;
    v.revenue += r.amount_paid_inr ?? 0;
  }
  for (const e of expenses) {
    const v = row(e.run_id ?? "general");
    if (e.status === "paid") v.spent += e.amount_inr;
    else v.planned += e.amount_inr;
  }

  // Per month: revenue by payment month, expenses by the month they were spent (or planned for)
  const byMonth = new Map<string, { revenue: number; spent: number; planned: number }>();
  const mrow = (m: string) => {
    let v = byMonth.get(m);
    if (!v) byMonth.set(m, (v = { revenue: 0, spent: 0, planned: 0 }));
    return v;
  };
  for (const r of regs ?? []) mrow(monthOf(r.created_at as string)).revenue += r.amount_paid_inr ?? 0;
  for (const e of expenses) {
    const v = mrow(e.incurred_on.slice(0, 7));
    if (e.status === "paid") v.spent += e.amount_inr;
    else v.planned += e.amount_inr;
  }
  const months = [...byMonth.entries()].sort((a, b) => (a[0] < b[0] ? 1 : -1));
  const maxMonth = Math.max(1, ...months.map(([, v]) => Math.max(v.revenue, v.spent + v.planned)));

  const items: ExpenseItem[] = expenses.map((e) => ({
    id: e.id,
    runId: e.run_id,
    runTitle: e.run_id ? (titleOf.get(e.run_id) ?? e.run_id) : "General",
    category: e.category,
    description: e.description,
    amountInr: e.amount_inr,
    status: e.status,
    incurredOn: e.incurred_on,
  }));

  return (
    <div className="space-y-8 px-5 py-8 sm:px-8 sm:py-10">
      <PageHeader title="Finance" subtitle="Money in, money out, per run and per month." />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Revenue" value={inr(revenue)} hint={`${(regs ?? []).length} paid tickets`} />
        <Stat label="Spent" value={inr(spent)} hint="Marked paid" />
        <Stat label="Planned costs" value={inr(planned)} hint="Still to pay" />
        <Stat label="Net so far" value={inr(revenue - spent)} hint={`${inr(revenue - spent - planned)} after planned costs`} />
      </div>

      <section>
        <h2 className="text-sm font-bold uppercase tracking-widest text-ink/50">By run</h2>
        <Card className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-ink/10 text-left text-[11px] uppercase tracking-widest text-ink/45">
                <th className="px-4 py-3 font-semibold">Run</th>
                <th className="px-4 py-3 text-right font-semibold">Tickets</th>
                <th className="px-4 py-3 text-right font-semibold">Revenue</th>
                <th className="px-4 py-3 text-right font-semibold">Spent</th>
                <th className="px-4 py-3 text-right font-semibold">Planned</th>
                <th className="px-4 py-3 text-right font-semibold">Net</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {[...byRun.values()].length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-5 text-ink/55">
                    Nothing yet.
                  </td>
                </tr>
              )}
              {[...byRun.values()].map((v) => {
                const net = v.revenue - v.spent;
                return (
                  <tr key={v.title}>
                    <td className="px-4 py-3 font-semibold text-ink">{v.title}</td>
                    <td className="px-4 py-3 text-right text-ink/70">{v.tickets}</td>
                    <td className="px-4 py-3 text-right text-ink/70">{inr(v.revenue)}</td>
                    <td className="px-4 py-3 text-right text-ink/70">{inr(v.spent)}</td>
                    <td className="px-4 py-3 text-right text-ink/70">{inr(v.planned)}</td>
                    <td className={`px-4 py-3 text-right font-bold ${net < 0 ? "text-brick" : "text-emerald-700"}`}>{inr(net)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      </section>

      <section>
        <h2 className="text-sm font-bold uppercase tracking-widest text-ink/50">Monthly</h2>
        <Card className="mt-3 divide-y divide-ink/10">
          {months.length === 0 && <p className="p-5 text-sm text-ink/55">Nothing yet.</p>}
          {months.map(([m, v]) => {
            const out = v.spent + v.planned;
            return (
              <div key={m} className="p-4 sm:p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-semibold text-ink">{monthLabel(m)}</p>
                  <p className={`text-sm font-bold ${v.revenue - v.spent < 0 ? "text-brick" : "text-emerald-700"}`}>
                    Net {inr(v.revenue - v.spent)}
                  </p>
                </div>
                <div className="mt-3 space-y-1.5">
                  <div className="flex items-center gap-3 text-xs text-ink/60">
                    <span className="w-14 shrink-0">In</span>
                    <div className="h-2 flex-1 rounded-full bg-ink/5">
                      <div className="h-2 rounded-full bg-emerald-600" style={{ width: `${(v.revenue / maxMonth) * 100}%` }} />
                    </div>
                    <span className="w-24 shrink-0 text-right font-semibold text-ink">{inr(v.revenue)}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-ink/60">
                    <span className="w-14 shrink-0">Out</span>
                    <div className="flex h-2 flex-1 overflow-hidden rounded-full bg-ink/5">
                      <div className="h-2 bg-brick" style={{ width: `${(v.spent / maxMonth) * 100}%` }} />
                      <div className="h-2 bg-amber-400" style={{ width: `${(v.planned / maxMonth) * 100}%` }} />
                    </div>
                    <span className="w-24 shrink-0 text-right font-semibold text-ink">{inr(out)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </Card>
        <p className="mt-2 text-xs text-ink/45">
          Revenue is counted in the month it was paid. Costs are counted in the month they were spent (red) or are planned for (amber).
        </p>
      </section>

      <section>
        <h2 className="text-sm font-bold uppercase tracking-widest text-ink/50">Pre-run budget and expenses</h2>
        <div className="mt-3">
          <ExpenseManager
            runs={(runs ?? []).map((r) => ({ id: r.id as string, title: r.title as string }))}
            items={items}
            ready={ready}
          />
        </div>
      </section>
    </div>
  );
}
