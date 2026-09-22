"use client";

import { useState } from "react";
import { CheckCircle2, RefreshCw, XCircle } from "lucide-react";

type ReconcileResult = {
  created: Array<{ paymentId: string; email: string | null; bibNumber: string; runId: string }>;
  skipped: Array<{ paymentId: string; email: string | null; reason: string }>;
};

export default function ReconcilePanel() {
  const [days, setDays] = useState(30);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<ReconcileResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run() {
    setRunning(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/admin/reconcile-payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ days }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Reconciliation failed");
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Reconciliation failed");
    } finally {
      setRunning(false);
    }
  }

  return (
    <div>
      <div className="flex flex-col gap-3 rounded-2xl border border-ink/10 bg-white p-4 sm:flex-row sm:items-center">
        <div className="flex-1">
          <label htmlFor="days" className="text-xs font-semibold uppercase tracking-wide text-ink/45">
            Look back this many days for captured Razorpay payments
          </label>
          <input
            id="days"
            type="number"
            min={1}
            max={365}
            value={days}
            onChange={(e) => setDays(Number(e.target.value) || 30)}
            className="mt-1.5 w-full rounded-xl border border-ink/15 px-3.5 py-2.5 text-sm outline-none focus:border-brick sm:w-32"
          />
        </div>
        <button
          type="button"
          onClick={run}
          disabled={running}
          className="flex items-center justify-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-cream disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${running ? "animate-spin" : ""}`} />
          {running ? "Reconciling…" : "Find & fix missing tickets"}
        </button>
      </div>

      {error && (
        <div className="mt-3 flex items-center gap-2 rounded-xl bg-red-50 px-4 py-2.5 text-sm font-medium text-red-600">
          <XCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {result && (
        <div className="mt-4 space-y-4">
          <div className="rounded-2xl border border-ink/10 bg-white p-4">
            <p className="flex items-center gap-2 text-sm font-semibold text-emerald-700">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {result.created.length === 0
                ? "Nothing was missing, we're all good. Every captured payment already has a ticket."
                : `Created ${result.created.length} missing registration${result.created.length === 1 ? "" : "s"}`}
            </p>
            {result.created.length > 0 && (
              <ul className="mt-3 divide-y divide-ink/5 text-sm">
                {result.created.map((c) => (
                  <li key={c.paymentId} className="flex items-center justify-between gap-3 py-2">
                    <span className="truncate text-ink/70">{c.email ?? "N/A"}</span>
                    <span className="shrink-0 font-medium text-ink">Bib {c.bibNumber}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {result.skipped.length > 0 && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
              <p className="text-sm font-semibold text-amber-800">
                {result.skipped.length} payment{result.skipped.length === 1 ? "" : "s"} skipped, needs a manual look
              </p>
              <ul className="mt-3 divide-y divide-amber-200/70 text-sm">
                {result.skipped.map((s) => (
                  <li key={s.paymentId} className="py-2">
                    <p className="text-ink/70">{s.email ?? s.paymentId}</p>
                    <p className="text-xs text-amber-700">{s.reason}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
