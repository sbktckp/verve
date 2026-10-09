"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Download } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export type RunnerDetailsRow = {
  id: string;
  user_email: string | null;
  bib_number: string;
  created_at: string;
  checked_in_at: string | null;
  full_name: string | null;
  roll_no: string | null;
  phone: string | null;
  hostel_name: string | null;
  hostel_email: string | null;
  mental_health_rating: number | null;
};

const COLUMNS =
  "id, user_email, bib_number, created_at, checked_in_at, full_name, roll_no, phone, hostel_name, hostel_email, mental_health_rating";
const POLL_MS = 10000;

// Quote every cell, and neutralise leading = + - @ so a spreadsheet never
// runs a runner's input as a formula.
function csvCell(value: string | null | undefined) {
  let v = value ?? "";
  if (/^[=+\-@\t\r]/.test(v)) v = `'${v}`;
  return `"${v.replace(/"/g, '""')}"`;
}

function toCsv(rows: RunnerDetailsRow[]) {
  const header = [
    "Name",
    "Roll no.",
    "Phone no.",
    "Hostel name",
    "Hostel mail id",
    "Mental health rating (1-10)",
    "Account email",
    "Bib",
    "Registered at",
    "Checked in",
  ];
  const lines = rows.map((r) =>
    [
      r.full_name,
      r.roll_no,
      r.phone,
      r.hostel_name,
      r.hostel_email,
      r.mental_health_rating == null ? "" : String(r.mental_health_rating),
      r.user_email,
      r.bib_number,
      new Date(r.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
      r.checked_in_at
        ? new Date(r.checked_in_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })
        : "No",
    ]
      .map(csvCell)
      .join(",")
  );
  // BOM so Excel reads the file as UTF-8.
  return `﻿${[header.map(csvCell).join(","), ...lines].join("\r\n")}\r\n`;
}

// Group stats for the optional 1-10 rating: how many answered, the average,
// and a count per score.
function ratingStats(rows: RunnerDetailsRow[]) {
  const counts = Array.from({ length: 10 }, () => 0);
  let sum = 0;
  let n = 0;
  for (const r of rows) {
    const v = r.mental_health_rating;
    if (v == null || v < 1 || v > 10) continue;
    counts[v - 1] += 1;
    sum += v;
    n += 1;
  }
  return { counts, n, avg: n ? sum / n : null, max: Math.max(1, ...counts) };
}

export default function RunnerDetailsTable({
  runId,
  runTitle,
  initialRows,
}: {
  runId: string;
  runTitle: string;
  initialRows: RunnerDetailsRow[];
}) {
  const [rows, setRows] = useState(initialRows);
  const mountedRef = useRef(true);

  const refresh = useCallback(async () => {
    const { data } = await createClient()
      .from("registrations")
      .select(COLUMNS)
      .eq("run_id", runId)
      .eq("hidden", false)
      .order("created_at", { ascending: true });
    if (mountedRef.current && data) setRows(data as RunnerDetailsRow[]);
  }, [runId]);

  useEffect(() => {
    mountedRef.current = true;
    const id = setInterval(() => void refresh(), POLL_MS);
    return () => {
      mountedRef.current = false;
      clearInterval(id);
    };
  }, [refresh]);

  const stats = ratingStats(rows);

  function download() {
    const blob = new Blob([toCsv(rows)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${runTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-runners.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="mt-8 rounded-2xl border border-ink/10 bg-white p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-ink/45">
            Runner details
          </p>
          <p className="mt-1 text-sm font-medium text-ink">
            {rows.length} registered
          </p>
        </div>
        <button
          type="button"
          onClick={download}
          disabled={rows.length === 0}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-cream disabled:opacity-50"
        >
          <Download className="h-4 w-4" />
          Export CSV
        </button>
      </div>

      <div className="mt-4 rounded-xl bg-cream/60 p-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-ink/45">
              Mental health ratings
            </p>
            <p className="mt-1 text-sm text-ink/70">
              {stats.n} of {rows.length} answered
              {rows.length > 0 && ` (${Math.round((stats.n / rows.length) * 100)}%)`}
            </p>
          </div>
          <div className="text-right">
            <p className="font-display text-4xl leading-none text-brick">
              {stats.avg === null ? "–" : stats.avg.toFixed(1)}
            </p>
            <p className="text-[10px] font-bold uppercase tracking-widest text-ink/45">
              Average / 10
            </p>
          </div>
        </div>
        <div className="mt-4 flex h-24 items-end gap-1.5" role="img" aria-label="Count of runners per rating from 1 to 10">
          {stats.counts.map((c, i) => (
            <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
              <span className="text-[10px] font-bold tabular-nums text-ink/60">
                {c > 0 ? c : ""}
              </span>
              <div
                className="w-full rounded-t bg-brick"
                style={{ height: `${c === 0 ? 2 : Math.max(6, (c / stats.max) * 100)}%`, opacity: c === 0 ? 0.2 : 1 }}
              />
            </div>
          ))}
        </div>
        <div className="mt-1 flex gap-1.5">
          {stats.counts.map((_, i) => (
            <span key={i} className="flex-1 text-center text-[10px] font-semibold text-ink/45">
              {i + 1}
            </span>
          ))}
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="mt-4 text-sm text-ink/50">No registrations yet.</p>
      ) : (
        <div className="-mx-4 mt-4 overflow-x-auto px-4">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-ink/10 text-[11px] font-bold uppercase tracking-widest text-ink/45">
                <th className="py-2 pr-3">Name</th>
                <th className="py-2 pr-3">Roll no.</th>
                <th className="py-2 pr-3">Phone</th>
                <th className="py-2 pr-3">Hostel</th>
                <th className="py-2 pr-3">Hostel mail id</th>
                <th className="py-2">Rating</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b border-ink/5 last:border-0">
                  <td className="py-2 pr-3 font-semibold text-ink">
                    {r.full_name ?? "-"}
                  </td>
                  <td className="py-2 pr-3 text-ink/80">{r.roll_no ?? "-"}</td>
                  <td className="py-2 pr-3 text-ink/80">{r.phone ?? "-"}</td>
                  <td className="py-2 pr-3 text-ink/80">{r.hostel_name ?? "-"}</td>
                  <td className="py-2 pr-3 break-all text-ink/80">
                    {r.hostel_email ?? "-"}
                  </td>
                  <td className="py-2 font-semibold text-ink">
                    {r.mental_health_rating ?? "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
