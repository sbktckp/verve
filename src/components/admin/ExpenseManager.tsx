"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, Trash2 } from "lucide-react";
import { Badge, btnPrimary, Card } from "./ui";

export type ExpenseItem = {
  id: string;
  runId: string | null;
  runTitle: string;
  category: string;
  description: string;
  amountInr: number;
  status: "planned" | "paid";
  incurredOn: string;
};

export const CATEGORIES = [
  "Venue and permissions",
  "Printing and posters",
  "Wristbands and bibs",
  "Food and refreshments",
  "Medals and prizes",
  "Photography",
  "Marketing",
  "Staff and volunteers",
  "Tech fees",
  "Payment gateway fees",
  "Other",
];

const input =
  "mt-1.5 w-full rounded-lg border border-ink/15 bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-ink/50";
const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export default function ExpenseManager({
  runs,
  items,
  ready,
}: {
  runs: { id: string; title: string }[];
  items: ExpenseItem[];
  ready: boolean;
}) {
  const router = useRouter();
  const [runId, setRunId] = useState(runs[0]?.id ?? "");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [status, setStatus] = useState<"planned" | "paid">("planned");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function call(method: string, payload: object) {
    const res = await fetch("/api/admin/expenses", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).catch(() => null);
    const json = res ? await res.json().catch(() => ({})) : {};
    return { ok: !!res?.ok, error: json.error as string | undefined };
  }

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const r = await call("POST", {
      runId: runId || null,
      category,
      description,
      amountInr: Number(amount),
      status,
    });
    setBusy(false);
    if (!r.ok) return setError(r.error ?? "Couldn't save it.");
    setDescription("");
    setAmount("");
    router.refresh();
  }

  return (
    <div className="space-y-5">
      {!ready && (
        <div className="rounded-xl bg-amber-100 px-4 py-3 text-sm text-amber-900">
          Expense tracking needs one database update (migration <strong>0097_run_expenses.sql</strong>). Revenue below
          already works; expenses will appear once it is applied.
        </div>
      )}

      <Card className="p-5 sm:p-6">
        <h3 className="text-base font-bold text-ink">Add an expense</h3>
        <p className="mt-0.5 text-sm text-ink/55">
          Add pre-run costs as <strong>Planned</strong>, then mark them <strong>Paid</strong> once spent.
        </p>
        <form onSubmit={add} className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold text-ink/70">Run</label>
            <select className={input} value={runId} onChange={(e) => setRunId(e.target.value)}>
              {runs.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.title}
                </option>
              ))}
              <option value="">General (not tied to a run)</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-ink/70">Category</label>
            <select className={input} value={category} onChange={(e) => setCategory(e.target.value)}>
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-ink/70">Note (optional)</label>
            <input className={input} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="100 wristbands" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-ink/70">Amount (₹)</label>
              <input className={input} inputMode="numeric" required value={amount} onChange={(e) => setAmount(e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-semibold text-ink/70">Status</label>
              <select className={input} value={status} onChange={(e) => setStatus(e.target.value as "planned" | "paid")}>
                <option value="planned">Planned</option>
                <option value="paid">Paid</option>
              </select>
            </div>
          </div>
          {error && <p className="text-sm font-medium text-brick sm:col-span-2">{error}</p>}
          <div className="sm:col-span-2">
            <button type="submit" disabled={busy || !ready} className={btnPrimary}>
              {busy && <Loader2 className="h-4 w-4 animate-spin" />} Add expense
            </button>
          </div>
        </form>
      </Card>

      <Card className="divide-y divide-ink/10">
        {items.length === 0 && <p className="p-5 text-sm text-ink/55">No expenses yet.</p>}
        {items.map((x) => (
          <div key={x.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-semibold text-ink">{x.category}</p>
                <Badge tone={x.status === "paid" ? "green" : "amber"}>{x.status === "paid" ? "Paid" : "Planned"}</Badge>
              </div>
              <p className="mt-0.5 text-xs text-ink/55">
                {x.runTitle}
                {x.description && ` · ${x.description}`}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <p className="text-sm font-bold text-ink">{inr(x.amountInr)}</p>
              {x.status === "planned" && (
                <button
                  type="button"
                  className="inline-flex items-center gap-1 rounded-lg border border-ink/15 px-2.5 py-1.5 text-xs font-semibold text-ink hover:bg-ink/5"
                  onClick={async () => {
                    await call("PATCH", { id: x.id, status: "paid" });
                    router.refresh();
                  }}
                >
                  <Check className="h-3.5 w-3.5" /> Mark paid
                </button>
              )}
              <button
                type="button"
                aria-label="Delete expense"
                className="rounded-lg p-2 text-ink/40 hover:bg-brick/10 hover:text-brick"
                onClick={async () => {
                  if (!window.confirm("Delete this expense?")) return;
                  await call("DELETE", { id: x.id });
                  router.refresh();
                }}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}
