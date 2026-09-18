"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CheckCircle2, Flag, PlayCircle, XCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export type RegistrationRow = {
  id: string;
  user_id: string;
  user_email: string | null;
  bib_number: string;
  paid: boolean;
  created_at: string;
  started_at: string | null;
  finished_at: string | null;
};

const POLL_MS = 5000;

function formatElapsed(ms: number) {
  const totalSec = Math.floor(Math.max(0, ms) / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return h > 0
    ? `${h}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`
    : `${m}:${s.toString().padStart(2, "0")}`;
}

function formatPace(elapsedMs: number, distanceKm: number) {
  const paceMinPerKm = elapsedMs / 60000 / distanceKm;
  const min = Math.floor(paceMinPerKm);
  const sec = Math.round((paceMinPerKm - min) * 60);
  return `${min}:${sec.toString().padStart(2, "0")}`;
}

function LiveStatus({
  distanceKm,
  startedAt,
  finishedAt,
}: {
  distanceKm: number;
  startedAt: string | null;
  finishedAt: string | null;
}) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (finishedAt || !startedAt) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [startedAt, finishedAt]);

  if (!startedAt) {
    return <span className="text-ink/40">Not started</span>;
  }

  const endMs = finishedAt ? new Date(finishedAt).getTime() : now;
  const elapsedMs = endMs - new Date(startedAt).getTime();

  if (finishedAt) {
    return (
      <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
        <Flag className="h-3.5 w-3.5 shrink-0" />
        Finished {formatElapsed(elapsedMs)} · {formatPace(elapsedMs, distanceKm)}/km
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 font-semibold text-brick">
      <PlayCircle className="h-3.5 w-3.5 shrink-0 animate-pulse" />
      Running {formatElapsed(elapsedMs)}
    </span>
  );
}

export default function LiveRegistrations({
  runId,
  distanceKm,
  initialRows,
  initialNames,
}: {
  runId: string;
  distanceKm: number;
  initialRows: RegistrationRow[];
  initialNames: Record<string, string>;
}) {
  const [rows, setRows] = useState(initialRows);
  const [names, setNames] = useState(initialNames);
  const [bibInput, setBibInput] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<
    { type: "success" | "error"; text: string } | null
  >(null);
  const mountedRef = useRef(true);

  const refresh = useCallback(async () => {
    const supabase = createClient();
    const { data: regs } = await supabase
      .from("registrations")
      .select(
        "id, user_id, user_email, bib_number, paid, created_at, started_at, finished_at"
      )
      .eq("run_id", runId)
      .order("created_at", { ascending: true });
    if (!mountedRef.current || !regs) return;
    setRows(regs as RegistrationRow[]);

    const userIds = [...new Set(regs.map((r) => r.user_id as string))];
    if (userIds.length) {
      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, name")
        .in("id", userIds);
      if (mountedRef.current && profiles) {
        setNames(
          Object.fromEntries(profiles.map((p) => [p.id as string, p.name as string]))
        );
      }
    }
  }, [runId]);

  useEffect(() => {
    mountedRef.current = true;
    const id = setInterval(() => void refresh(), POLL_MS);
    return () => {
      mountedRef.current = false;
      clearInterval(id);
    };
  }, [refresh]);

  async function handleManualCheckIn(e: React.FormEvent) {
    e.preventDefault();
    const bibNumber = bibInput.trim();
    if (!bibNumber || submitting) return;
    setSubmitting(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ runId, bibNumber }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: "error", text: data.error ?? "Check-in failed" });
        return;
      }
      const label =
        data.action === "started"
          ? `Bib ${data.bibNumber} — timer started for ${data.runnerName}`
          : data.action === "finished"
          ? `Bib ${data.bibNumber} — finished in ${data.elapsedLabel} for ${data.runnerName}`
          : `Bib ${data.bibNumber} already finished`;
      setMessage({ type: "success", text: label });
      setBibInput("");
      await refresh();
    } catch {
      setMessage({ type: "error", text: "Network error, try again" });
    } finally {
      if (mountedRef.current) setSubmitting(false);
    }
  }

  return (
    <div>
      <form
        onSubmit={handleManualCheckIn}
        className="mt-8 flex flex-col gap-3 rounded-2xl border border-ink/10 bg-white p-4 sm:flex-row sm:items-center"
      >
        <div className="flex-1">
          <label
            htmlFor="bib-checkin"
            className="text-xs font-semibold uppercase tracking-wide text-ink/45"
          >
            Manual check-in (if QR scanning isn&apos;t working)
          </label>
          <input
            id="bib-checkin"
            type="text"
            inputMode="text"
            placeholder="Enter bib number, e.g. V-1234"
            value={bibInput}
            onChange={(e) => setBibInput(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-ink/15 px-3.5 py-2.5 text-sm outline-none focus:border-brick"
          />
        </div>
        <button
          type="submit"
          disabled={submitting || !bibInput.trim()}
          className="rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-cream disabled:opacity-50"
        >
          {submitting ? "Checking in…" : "Check in"}
        </button>
      </form>

      {message && (
        <div
          className={`mt-3 flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium ${
            message.type === "success"
              ? "bg-emerald-50 text-emerald-700"
              : "bg-red-50 text-red-600"
          }`}
        >
          {message.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <XCircle className="h-4 w-4 shrink-0" />
          )}
          {message.text}
        </div>
      )}

      <div className="mt-6 overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-sm">
        {rows.length === 0 ? (
          <p className="p-6 text-sm text-ink/50">No registrations yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-ink/10 text-xs uppercase tracking-wide text-ink/45">
                  <th className="whitespace-nowrap px-5 py-3 font-semibold">
                    Name
                  </th>
                  <th className="whitespace-nowrap px-5 py-3 font-semibold">
                    Email
                  </th>
                  <th className="whitespace-nowrap px-5 py-3 font-semibold">
                    Bib
                  </th>
                  <th className="whitespace-nowrap px-5 py-3 font-semibold">
                    Paid
                  </th>
                  <th className="whitespace-nowrap px-5 py-3 font-semibold">
                    Live status
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr
                    key={r.id}
                    className="border-b border-ink/5 last:border-0"
                  >
                    <td className="whitespace-nowrap px-5 py-3 font-medium text-ink">
                      {names[r.user_id] ?? "—"}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-ink/70">
                      {r.user_email ?? "—"}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-ink/70">
                      {r.bib_number}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          r.paid
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {r.paid ? "Paid" : "Unpaid"}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3">
                      <LiveStatus
                        distanceKm={distanceKm}
                        startedAt={r.started_at}
                        finishedAt={r.finished_at}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
