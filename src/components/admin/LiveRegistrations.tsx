"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  Flag,
  PlayCircle,
  ScrollText,
  Timer,
  Trophy,
  XCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isExactBib, searchRunners } from "@/lib/runnerSearch";
import {
  formatDuration,
  formatPace as formatPaceLabel,
  paceSecPerKm,
} from "@/lib/stats";

export type RegistrationRow = {
  id: string;
  user_id: string;
  user_email: string | null;
  bib_number: string;
  paid: boolean;
  created_at: string;
  checked_in_at: string | null;
  started_at: string | null;
  finished_at: string | null;
  chosen_distance_km: number | null;
  amount_paid_inr: number | null;
};

const POLL_MS = 5000;

type LogKind = "register" | "checkin" | "start" | "finish";

const LOG_STYLE: Record<LogKind, string> = {
  register: "text-ink/60",
  checkin: "font-medium text-amber-700",
  start: "font-semibold text-brick",
  finish: "font-semibold text-emerald-700",
};

// Live clock: floor so a running timer never shows a second early.
function formatElapsed(ms: number) {
  return formatDuration(Math.floor(Math.max(0, ms) / 1000));
}

// Runs can span past midnight or be reviewed days later, so the date
// matters as much as the time everywhere admin shows a timestamp.
function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
  });
}

// Final results round to whole seconds, matching the stored result.
function formatPace(elapsedMs: number, distanceKm: number) {
  return formatPaceLabel(
    paceSecPerKm(Math.round(Math.max(0, elapsedMs) / 1000), distanceKm)
  );
}

function LiveStatus({
  distanceKm,
  checkedInAt,
  startedAt,
  finishedAt,
}: {
  distanceKm: number;
  checkedInAt: string | null;
  startedAt: string | null;
  finishedAt: string | null;
}) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (finishedAt || !startedAt) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [startedAt, finishedAt]);

  if (!checkedInAt) {
    return <span className="text-ink/40">Not checked in</span>;
  }

  if (!startedAt) {
    return (
      <span className="inline-flex items-center gap-1.5 font-semibold text-amber-700">
        <Timer className="h-3.5 w-3.5 shrink-0" />
        Ready
      </span>
    );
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
  initialRunStartedAt,
}: {
  runId: string;
  distanceKm: number;
  initialRows: RegistrationRow[];
  initialNames: Record<string, string>;
  initialRunStartedAt: string | null;
}) {
  const [rows, setRows] = useState(initialRows);
  const [names, setNames] = useState(initialNames);
  const [runStartedAt, setRunStartedAt] = useState(initialRunStartedAt);
  const [bibInput, setBibInput] = useState("");
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const bibInputRef = useRef<HTMLInputElement>(null);
  const [submitting, setSubmitting] = useState(false);
  const [startingRun, setStartingRun] = useState(false);
  const [message, setMessage] = useState<
    { type: "success" | "error"; text: string } | null
  >(null);
  const mountedRef = useRef(true);

  const backfilledRef = useRef(false);
  // For money taken outside checkout, or to correct a wrong entry.
  async function editAmount(r: RegistrationRow) {
    const input = window.prompt(
      `Amount paid by ${r.user_email ?? r.bib_number} (₹)`,
      String(r.amount_paid_inr ?? "")
    );
    if (input === null) return;
    const amountInr = Number(input.trim());
    const res = await fetch("/api/admin/registrations/amount", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: r.id, amountInr: input.trim() ? amountInr : null }),
    }).catch(() => null);
    if (!res?.ok) {
      const json = res ? await res.json().catch(() => ({})) : {};
      window.alert(json.error ?? "Couldn't save it.");
      return;
    }
    setRows((prev) =>
      prev.map((x) => (x.id === r.id ? { ...x, paid: true, amount_paid_inr: amountInr } : x))
    );
  }

  // Hand a ticket to someone else (they need a Verve account).
  async function transfer(r: RegistrationRow) {
    const toEmail = window.prompt(`Move ${r.user_email ?? r.bib_number}'s ticket to which account email?`);
    if (!toEmail?.trim()) return;
    const res = await fetch("/api/admin/registrations/transfer", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: r.id, toEmail }),
    }).catch(() => null);
    if (!res?.ok) {
      const json = res ? await res.json().catch(() => ({})) : {};
      window.alert(json.error ?? "Couldn't transfer it.");
      return;
    }
    window.location.reload();
  }

  const refresh = useCallback(async () => {
    const supabase = createClient();
    const [{ data: regs }, { data: runRow }] = await Promise.all([
      supabase
        .from("registrations")
        .select(
          "id, user_id, user_email, bib_number, paid, created_at, checked_in_at, started_at, finished_at, chosen_distance_km, amount_paid_inr"
        )
        .eq("run_id", runId)
        .eq("hidden", false)
        .order("created_at", { ascending: true }),
      supabase.from("runs").select("started_at").eq("id", runId).maybeSingle(),
    ]);
    if (!mountedRef.current) return;
    if (regs) setRows(regs as RegistrationRow[]);
    if (runRow) setRunStartedAt(runRow.started_at);
    if (!regs) return;

    // One-time fill of amounts for payments made before they were recorded.
    if (
      !backfilledRef.current &&
      regs.some((r) => r.paid && r.amount_paid_inr == null)
    ) {
      backfilledRef.current = true;
      fetch("/api/admin/backfill-amounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ runId }),
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          const updated = data?.updated as Record<string, number> | undefined;
          if (!updated || !mountedRef.current) return;
          setRows((prev) =>
            prev.map((r) =>
              updated[r.id] != null ? { ...r, amount_paid_inr: updated[r.id] } : r
            )
          );
        })
        .catch(() => {});
    }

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

  async function changeDistance(registrationId: string, km: number | null) {
    const res = await fetch("/api/admin/registrations/distance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ registrationId, distanceKm: km }),
    });
    if (res.ok) {
      setRows((prev) =>
        prev.map((r) =>
          r.id === registrationId ? { ...r, chosen_distance_km: km } : r
        )
      );
    } else {
      const data = await res.json().catch(() => ({}));
      setMessage({ type: "error", text: data.error ?? "Couldn't change distance" });
    }
  }

  useEffect(() => {
    mountedRef.current = true;
    const id = setInterval(() => void refresh(), POLL_MS);
    return () => {
      mountedRef.current = false;
      clearInterval(id);
    };
  }, [refresh]);

  const searchable = useMemo(
    () =>
      rows.map((r) => ({
        ...r,
        name: names[r.user_id] ?? r.user_email ?? "Runner",
      })),
    [rows, names]
  );
  const suggestions = useMemo(
    () => searchRunners(searchable, bibInput),
    [searchable, bibInput]
  );
  const exactBib = isExactBib(searchable, bibInput);
  const pickedRunner = exactBib
    ? searchable.find(
        (r) => r.bib_number.toLowerCase() === bibInput.trim().toLowerCase()
      )
    : undefined;
  const showSuggestions = suggestOpen && suggestions.length > 0 && !exactBib;

  function statusOf(r: RegistrationRow) {
    if (r.finished_at) return "Finished";
    if (r.started_at) return "Running";
    if (r.checked_in_at) return "Checked in";
    return "Not checked in";
  }

  function chooseRunner(bib: string) {
    setBibInput(bib);
    setSuggestOpen(false);
    setActiveIndex(-1);
    bibInputRef.current?.focus();
  }

  // Arrow keys move through the list. Enter picks the highlighted (or top)
  // runner and fills their bib, and a second Enter checks them in, so a wrong
  // pick can never finish the wrong person. A fully typed bib skips the list.
  function handleBibKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown" && suggestions.length) {
      e.preventDefault();
      setSuggestOpen(true);
      setActiveIndex((i) => (i + 1) % suggestions.length);
    } else if (e.key === "ArrowUp" && suggestions.length) {
      e.preventDefault();
      setSuggestOpen(true);
      setActiveIndex((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
    } else if (e.key === "Enter" && showSuggestions) {
      e.preventDefault();
      chooseRunner(suggestions[activeIndex >= 0 ? activeIndex : 0].bib_number);
    } else if (e.key === "Escape") {
      setSuggestOpen(false);
      setActiveIndex(-1);
    }
  }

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
          ? `Bib ${data.bibNumber}: timer started for ${data.runnerName}`
          : data.action === "checked-in"
          ? `Bib ${data.bibNumber}: checked in (ready) for ${data.runnerName}`
          : data.action === "already-checked-in"
          ? `Bib ${data.bibNumber} already checked in, waiting for start`
          : data.action === "finished"
          ? `Bib ${data.bibNumber}: finished in ${data.elapsedLabel} for ${data.runnerName}`
          : `Bib ${data.bibNumber} already finished`;
      setMessage({ type: "success", text: label });
      setBibInput("");
      setSuggestOpen(false);
      bibInputRef.current?.focus();
      await refresh();
    } catch {
      setMessage({ type: "error", text: "Network error, try again" });
    } finally {
      if (mountedRef.current) setSubmitting(false);
    }
  }

  async function handleStartRun() {
    if (startingRun || runStartedAt) return;
    setStartingRun(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/runs/${runId}/start`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage({ type: "error", text: data.error ?? "Couldn't start the run" });
        return;
      }
      setMessage({
        type: "success",
        text:
          data.action === "already-started"
            ? "Run was already started"
            : `Run started. Timer began for ${data.startedCount} checked-in runner(s)`,
      });
      await refresh();
    } catch {
      setMessage({ type: "error", text: "Network error, try again" });
    } finally {
      if (mountedRef.current) setStartingRun(false);
    }
  }

  const readyCount = rows.filter(
    (r) => r.checked_in_at && !r.started_at && !r.finished_at
  ).length;

  // Runners can pick different distances, so rank by pace.
  const leaderboard = rows
    .filter((r) => r.started_at && r.finished_at)
    .map((r) => ({
      row: r,
      elapsedMs:
        new Date(r.finished_at as string).getTime() -
        new Date(r.started_at as string).getTime(),
    }))
    .sort(
      (a, b) =>
        a.elapsedMs / (a.row.chosen_distance_km ?? distanceKm) -
        b.elapsedMs / (b.row.chosen_distance_km ?? distanceKm)
    );

  const logEvents: { at: string; text: string; kind: LogKind }[] = [];
  if (runStartedAt) {
    logEvents.push({ at: runStartedAt, text: "Run started", kind: "start" });
  }
  for (const r of rows) {
    const who = `${names[r.user_id] ?? r.user_email ?? "Runner"} (${r.bib_number})`;
    logEvents.push({ at: r.created_at, text: `${who} registered`, kind: "register" });
    if (r.checked_in_at) {
      logEvents.push({ at: r.checked_in_at, text: `${who} checked in`, kind: "checkin" });
    }
    if (r.finished_at) {
      const elapsed = r.started_at
        ? ` in ${formatElapsed(
            new Date(r.finished_at).getTime() - new Date(r.started_at).getTime()
          )}`
        : "";
      logEvents.push({ at: r.finished_at, text: `${who} finished${elapsed}`, kind: "finish" });
    }
  }
  logEvents.sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());

  return (
    <div>
      <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-ink/10 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-ink/45">
            Race status
          </p>
          <p className="mt-1 text-sm font-medium text-ink">
            {runStartedAt
              ? `Started at ${formatDateTime(runStartedAt)}`
              : `Not started · ${readyCount} checked in and ready`}
          </p>
        </div>
        <button
          type="button"
          onClick={handleStartRun}
          disabled={startingRun || !!runStartedAt}
          className="rounded-full bg-brick px-5 py-2.5 text-sm font-semibold text-cream disabled:opacity-50"
        >
          {runStartedAt
            ? "Run started"
            : startingRun
            ? "Starting…"
            : "Start run"}
        </button>
      </div>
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
          <div className="relative">
            <input
              ref={bibInputRef}
              id="bib-checkin"
              type="text"
              inputMode="text"
              autoComplete="off"
              role="combobox"
              aria-expanded={showSuggestions}
              aria-controls="bib-suggestions"
              aria-autocomplete="list"
              aria-activedescendant={
                showSuggestions && activeIndex >= 0
                  ? `bib-option-${activeIndex}`
                  : undefined
              }
              placeholder="Type a name or bib, e.g. Aditi or 1234"
              value={bibInput}
              onChange={(e) => {
                setBibInput(e.target.value);
                setSuggestOpen(true);
                setActiveIndex(-1);
              }}
              onFocus={() => setSuggestOpen(true)}
              onBlur={() => setSuggestOpen(false)}
              onKeyDown={handleBibKeyDown}
              className="mt-1.5 w-full rounded-xl border border-ink/15 px-3.5 py-2.5 text-sm outline-none focus:border-brick"
            />
            {showSuggestions && (
              <ul
                id="bib-suggestions"
                role="listbox"
                className="absolute left-0 right-0 top-full z-20 mt-1 max-h-72 overflow-y-auto rounded-xl border border-ink/10 bg-white py-1 shadow-lg"
              >
                {suggestions.map((r, i) => (
                  <li
                    key={r.id}
                    id={`bib-option-${i}`}
                    role="option"
                    aria-selected={i === activeIndex}
                    // mousedown, not click: the input's blur would close the
                    // list before a click could land.
                    onMouseDown={(e) => {
                      e.preventDefault();
                      chooseRunner(r.bib_number);
                    }}
                    className={`flex cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 text-sm ${
                      i === activeIndex ? "bg-brick/10" : "hover:bg-ink/5"
                    }`}
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-semibold text-ink">
                        {r.name}
                      </span>
                      <span className="block text-xs text-ink/50">
                        {r.bib_number} ·{" "}
                        {r.chosen_distance_km
                          ? `${r.chosen_distance_km} km`
                          : distanceKm > 0
                          ? `${distanceKm} km`
                          : "distance not chosen"}
                      </span>
                    </span>
                    <span className="shrink-0 rounded-full bg-ink/5 px-2.5 py-1 text-xs font-semibold text-ink/60">
                      {statusOf(r)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {pickedRunner && (
            <p className="mt-2 text-sm font-semibold text-ink">
              {pickedRunner.name}
              <span className="font-normal text-ink/50">
                {" "}
                · {pickedRunner.bib_number} · {statusOf(pickedRunner)}
              </span>
            </p>
          )}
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
          <p className="p-6 text-sm text-ink/50">No registrations yet, it&apos;s giving empty.</p>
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
                    Distance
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
                      {names[r.user_id] ?? "N/A"}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-ink/70">
                      {r.user_email ?? "N/A"}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-ink/70">
                      {r.bib_number}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-ink/70">
                      {runId !== "verve-field-day" ? (
                        distanceKm > 0 ? `${distanceKm} km` : "TBA"
                      ) : (
                        <select
                          aria-label="Distance"
                          value={r.chosen_distance_km ?? ""}
                          onChange={(e) =>
                            void changeDistance(
                              r.id,
                              e.target.value ? Number(e.target.value) : null
                            )
                          }
                          className="rounded-lg border border-ink/15 bg-white px-2 py-1 text-sm"
                        >
                          <option value="">Not chosen</option>
                          <option value="3">3 km</option>
                          <option value="5">5 km</option>
                          <option value="7">7 km</option>
                        </select>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          r.paid
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {r.paid
                          ? r.amount_paid_inr != null
                            ? `Paid ₹${r.amount_paid_inr}`
                            : "Paid"
                          : "Unpaid"}
                      </span>
                      <button
                        type="button"
                        onClick={() => editAmount(r)}
                        aria-label={`Edit amount paid for ${r.user_email ?? r.bib_number}`}
                        className="ml-2 text-xs font-semibold text-ink/40 underline-offset-2 hover:text-brick hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => transfer(r)}
                        aria-label={`Transfer the ticket of ${r.user_email ?? r.bib_number}`}
                        className="ml-2 text-xs font-semibold text-ink/40 underline-offset-2 hover:text-brick hover:underline"
                      >
                        Transfer
                      </button>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3">
                      <LiveStatus
                        distanceKm={r.chosen_distance_km ?? distanceKm}
                        checkedInAt={r.checked_in_at}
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

      <h2 className="mt-10 flex items-center gap-2 font-display text-2xl tracking-wide text-ink">
        <Trophy className="h-5 w-5 text-brick" /> Leaderboard
      </h2>
      <div className="mt-3 overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-sm">
        {leaderboard.length === 0 ? (
          <p className="p-6 text-sm text-ink/50">No finishers yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-ink/10 text-xs uppercase tracking-wide text-ink/45">
                  <th className="px-5 py-3 font-semibold">Rank</th>
                  <th className="px-5 py-3 font-semibold">Name</th>
                  <th className="px-5 py-3 font-semibold">Bib</th>
                  <th className="px-5 py-3 font-semibold">Time</th>
                  <th className="px-5 py-3 font-semibold">Pace</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.map(({ row, elapsedMs }, i) => (
                  <tr key={row.id} className="border-b border-ink/5 last:border-0">
                    <td className="whitespace-nowrap px-5 py-3 font-bold text-brick">
                      {i + 1}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 font-medium text-ink">
                      {names[row.user_id] ?? "N/A"}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-ink/70">
                      {row.bib_number}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-ink/70">
                      {formatElapsed(elapsedMs)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 font-semibold text-ink">
                      {formatPace(elapsedMs, row.chosen_distance_km ?? distanceKm)}/km
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <h2 className="mt-10 flex items-center gap-2 font-display text-2xl tracking-wide text-ink">
        <ScrollText className="h-5 w-5 text-brick" /> Run log
      </h2>
      <div className="mt-3 overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-sm">
        {logEvents.length === 0 ? (
          <p className="p-6 text-sm text-ink/50">Nothing has happened yet.</p>
        ) : (
          <ul className="max-h-96 divide-y divide-ink/5 overflow-y-auto">
            {logEvents.map((e, i) => (
              <li key={i} className="flex items-baseline gap-3 px-5 py-2.5 text-sm">
                <span className="w-32 shrink-0 tabular-nums text-xs text-ink/45">
                  {formatDateTime(e.at)}
                </span>
                <span className={`min-w-0 ${LOG_STYLE[e.kind]}`}>{e.text}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
