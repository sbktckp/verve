"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { CheckCircle2, Flag, Hourglass, Timer as TimerIcon, X } from "lucide-react";
import QRCode from "qrcode";
import Sunburst from "@/components/ui/Sunburst";
import { useRegistrations } from "@/lib/store";
import type { Run } from "@/lib/types";
import { runDateLabel } from "@/lib/format";
import { CHRISTMAS } from "@/lib/festive";
import HollySprig from "@/components/festive/HollySprig";

export default function Ticket({
  run,
  registrationId,
  bibNumber,
  runnerName = "Runner",
  checkedInAt = null,
  startedAt = null,
  finishedAt = null,
  chosenDistanceKm = null,
}: {
  run: Run;
  registrationId: string;
  bibNumber: string;
  runnerName?: string;
  checkedInAt?: string | null;
  startedAt?: string | null;
  finishedAt?: string | null;
  chosenDistanceKm?: number | null;
}) {
  // distanceKm 0 marks a multi-distance run: the runner picks once, and the
  // check-in QR stays hidden until they have.
  const needsDistance = run.distanceKm === 0 && !chosenDistanceKm;
  const distanceKm = chosenDistanceKm ?? run.distanceKm;
  return (
    <div className="relative">
    {CHRISTMAS && <div aria-hidden className="snowcap" />}
    <div
      className={
        CHRISTMAS
          ? "relative overflow-hidden rounded-2xl bg-gradient-to-br from-xmas-dark via-[#5a0916] to-ink text-cream shadow-xl shadow-xmas/25"
          : "relative overflow-hidden rounded-2xl bg-ink text-cream shadow-xl"
      }
    >
      {CHRISTMAS && (
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[5.5rem]">
          {[12, 34, 58, 77, 91, 22, 66].map((left, i) => (
            <span
              key={i}
              className="twinkle absolute text-gold/60"
              style={{ left: `${left}%`, top: `${8 + ((i * 29) % 80)}%`, fontSize: `${7 + (i % 3) * 3}px`, animationDelay: `${i * 0.4}s` }}
            >
              ✦
            </span>
          ))}
        </div>
      )}
      <div className="relative flex items-center justify-between gap-3 border-b border-dashed border-cream/25 p-5">
        <div>
          <p
            className={`flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest ${CHRISTMAS ? "text-gold" : "text-emerald-400"}`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            {checkedInAt
              ? `Checked in · ${new Date(checkedInAt).toLocaleTimeString("en-IN", {
                  hour: "numeric",
                  minute: "2-digit",
                  timeZone: "Asia/Kolkata",
                })}`
              : "Confirmed, you're locked in"}
          </p>
          <h3 className="mt-1 font-display text-2xl leading-none tracking-wide">
            {run.title}
          </h3>
        </div>
        {CHRISTMAS ? (
          <div className="flex shrink-0 flex-col items-center gap-1">
            <HollySprig className="h-7 w-12" />
            {run.pairOnly && (
              <span className="rotate-[-4deg] rounded-md border-2 border-dashed border-gold px-2 py-0.5 font-display text-sm tracking-widest text-gold">
                ADMIT 2
              </span>
            )}
          </div>
        ) : (
          <Sunburst spikes={12} className="h-10 w-10 shrink-0 text-brick" />
        )}
      </div>

      <div className="relative grid grid-cols-2 gap-4 p-5 text-sm">
        <Info label="Runner" value={runnerName} />
        <Info label="Bib No." value={bibNumber} />
        <Info label="Date" value={runDateLabel(run, true)} />
        <Info label="Time" value={run.time} />
        {distanceKm > 0 && <Info label="Distance" value={`${distanceKm} km`} />}
        <Info label="Location" value={run.location} className="col-span-2" />
      </div>

      {(checkedInAt || startedAt || finishedAt) && (
        <div className="border-t border-dashed border-cream/25 p-5">
          <RaceStatus
            distanceKm={distanceKm}
            checkedInAt={checkedInAt}
            startedAt={startedAt}
            finishedAt={finishedAt}
          />
        </div>
      )}

      {needsDistance && <DistancePicker registrationId={registrationId} />}

      <div className="relative flex items-center justify-between border-t border-dashed border-cream/25 p-5">
        <div
          className="absolute -left-3 -top-3 h-6 w-6 rounded-full bg-cream"
          aria-hidden="true"
        />
        <div
          className="absolute -right-3 -top-3 h-6 w-6 rounded-full bg-cream"
          aria-hidden="true"
        />
        <p className="text-[11px] text-cream/50">
          {needsDistance
            ? "Choose your distance above to unlock your check-in QR."
            : "Show this pass at check-in. No printout needed."}
        </p>
        {!needsDistance && <TicketQr registrationId={registrationId} />}
      </div>
    </div>
    </div>
  );
}

const DISTANCE_OPTIONS = [3, 5, 7];

// One-time choice, locked server-side once saved (no edit path exists).
function DistancePicker({ registrationId }: { registrationId: string }) {
  const { refreshRegistrations } = useRegistrations();
  const [selected, setSelected] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function confirm() {
    if (!selected) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/registrations/distance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ registrationId, distanceKm: selected }),
      });
      const data = await res.json().catch(() => ({}));
      // 409 = already locked in (another tab); refreshing shows the real choice.
      if (!res.ok && res.status !== 409) {
        setError(data.error ?? "Couldn't save, try again");
        return;
      }
      await refreshRegistrations();
    } catch {
      setError("Network error, try again");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="border-t border-dashed border-cream/25 p-5">
      <p className="text-xs font-semibold uppercase tracking-widest text-amber-400">
        Choose your distance
      </p>
      <p className="mt-1 text-xs text-cream/60">
        Pick once, it can&apos;t be changed later. Your time and leaderboard
        spot are based on it.
      </p>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {DISTANCE_OPTIONS.map((km) => (
          <button
            key={km}
            type="button"
            onClick={() => setSelected(km)}
            aria-pressed={selected === km}
            className={`rounded-xl border py-3 font-display text-2xl leading-none transition-colors active:scale-95 ${
              selected === km
                ? "border-brick bg-brick text-cream"
                : "border-cream/25 text-cream"
            }`}
          >
            {km}
            <span className="ml-1 text-xs">km</span>
          </button>
        ))}
      </div>
      {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
      <button
        type="button"
        onClick={confirm}
        disabled={!selected || saving}
        className="mt-3 w-full rounded-full bg-cream py-3 text-sm font-semibold text-ink disabled:opacity-40"
      >
        {saving
          ? "Locking in..."
          : selected
            ? `Lock in ${selected} km`
            : "Select a distance"}
      </button>
    </div>
  );
}

function Info({
  label,
  value,
  className,
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <p className="text-[10px] font-semibold uppercase tracking-widest text-cream/45">
        {label}
      </p>
      <p className="mt-0.5 truncate font-medium">{value}</p>
    </div>
  );
}

function TicketQr({ registrationId }: { registrationId: string }) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    // Generate once at a size that still looks crisp blown up full-screen —
    // the thumbnail just scales it down.
    QRCode.toDataURL(registrationId, { margin: 1, width: 640 }).then((url) => {
      if (!cancelled) setDataUrl(url);
    });
    return () => {
      cancelled = true;
    };
  }, [registrationId]);

  useEffect(() => {
    if (!expanded) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setExpanded(false);
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [expanded]);

  return (
    <>
      <button
        type="button"
        onClick={() => dataUrl && setExpanded(true)}
        disabled={!dataUrl}
        aria-label="Enlarge check-in QR code"
        className="flex h-14 w-14 shrink-0 items-center justify-center rounded-md bg-cream p-1.5 transition-transform active:scale-95"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {dataUrl && <img src={dataUrl} alt="Check-in QR code" className="h-full w-full" />}
      </button>

      {expanded &&
        dataUrl &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-6 bg-ink/95 p-6"
            role="dialog"
            aria-modal="true"
            aria-label="Check-in QR code, enlarged"
            onClick={() => setExpanded(false)}
          >
            <button
              type="button"
              onClick={() => setExpanded(false)}
              aria-label="Close"
              className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-cream/10 text-cream"
            >
              <X className="h-5 w-5" />
            </button>
            <div
              className="w-full max-w-sm rounded-3xl bg-cream p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={dataUrl} alt="Check-in QR code" className="h-full w-full" />
            </div>
            <p className="text-sm font-medium text-cream/70">
              Hold steady for the scanner · tap anywhere to close
            </p>
          </div>,
          document.body
        )}
    </>
  );
}

// Elapsed time is anchored to the server-recorded startedAt timestamp and
// ticks locally every second — it keeps counting through a dropped
// connection since it never needs the network to advance, but the
// timestamp itself can only ever be written by an admin's scan (see
// registrations RLS), so a runner can't fake or alter it from their end.
function RaceStatus({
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

  if (!startedAt) {
    if (!checkedInAt) return null;
    return (
      <div className="flex items-center gap-3">
        <Hourglass className="h-5 w-5 shrink-0 animate-pulse text-amber-400" />
        <div>
          <p className="text-sm font-semibold">You&apos;re checked in</p>
          <p className="mt-1 text-xs text-cream/60">
            Ready, no cap. The timer starts when the run kicks off.
          </p>
        </div>
      </div>
    );
  }

  const endMs = finishedAt ? new Date(finishedAt).getTime() : now;
  const elapsedMs = Math.max(0, endMs - new Date(startedAt).getTime());
  const totalSec = Math.floor(elapsedMs / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const clock = `${h > 0 ? `${h}:` : ""}${m.toString().padStart(h > 0 ? 2 : 1, "0")}:${s.toString().padStart(2, "0")}`;

  if (finishedAt) {
    const paceMinPerKm = elapsedMs / 60000 / distanceKm;
    const pMin = Math.floor(paceMinPerKm);
    const pSec = Math.round((paceMinPerKm - pMin) * 60);
    return (
      <div className="flex items-center gap-3">
        <Flag className="h-5 w-5 shrink-0 text-emerald-400" />
        <div>
          <p className="text-sm font-semibold">Finished: {clock}</p>
          <p className="text-xs text-cream/60">
            {pMin}:{pSec.toString().padStart(2, "0")} /km
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <TimerIcon className="h-5 w-5 shrink-0 animate-pulse text-brick" />
      <div>
        <p className="font-display text-2xl tabular-nums leading-none">
          {clock}
        </p>
        <p className="mt-1 text-xs text-cream/60">Timer running</p>
      </div>
    </div>
  );
}
