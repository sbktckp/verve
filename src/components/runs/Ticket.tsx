"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Flag, Timer as TimerIcon } from "lucide-react";
import QRCode from "qrcode";
import Sunburst from "@/components/ui/Sunburst";
import type { Run } from "@/lib/types";
import { formatRunDateLong } from "@/lib/format";

export default function Ticket({
  run,
  registrationId,
  bibNumber,
  runnerName = "Runner",
  startedAt = null,
  finishedAt = null,
}: {
  run: Run;
  registrationId: string;
  bibNumber: string;
  runnerName?: string;
  startedAt?: string | null;
  finishedAt?: string | null;
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-ink text-cream shadow-xl">
      <div className="flex items-center justify-between gap-3 border-b border-dashed border-cream/25 p-5">
        <div>
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5" /> Confirmed
          </p>
          <h3 className="mt-1 font-display text-2xl leading-none tracking-wide">
            {run.title}
          </h3>
        </div>
        <Sunburst spikes={12} className="h-10 w-10 shrink-0 text-brick" />
      </div>

      <div className="grid grid-cols-2 gap-4 p-5 text-sm">
        <Info label="Runner" value={runnerName} />
        <Info label="Bib No." value={bibNumber} />
        <Info label="Date" value={formatRunDateLong(run.date)} />
        <Info label="Time" value={run.time} />
        <Info label="Location" value={run.location} className="col-span-2" />
      </div>

      {(startedAt || finishedAt) && (
        <div className="border-t border-dashed border-cream/25 p-5">
          <RaceStatus
            distanceKm={run.distanceKm}
            startedAt={startedAt}
            finishedAt={finishedAt}
          />
        </div>
      )}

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
          Show this pass at check-in. No printout needed.
        </p>
        <TicketQr registrationId={registrationId} />
      </div>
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

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(registrationId, { margin: 0, width: 112 }).then((url) => {
      if (!cancelled) setDataUrl(url);
    });
    return () => {
      cancelled = true;
    };
  }, [registrationId]);

  return (
    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-md bg-cream p-1.5">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {dataUrl && <img src={dataUrl} alt="Check-in QR code" className="h-full w-full" />}
    </div>
  );
}

// Elapsed time is anchored to the server-recorded startedAt timestamp and
// ticks locally every second — it keeps counting through a dropped
// connection since it never needs the network to advance, but the
// timestamp itself can only ever be written by an admin's scan (see
// registrations RLS), so a runner can't fake or alter it from their end.
function RaceStatus({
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

  if (!startedAt) return null;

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
          <p className="text-sm font-semibold">Finished — {clock}</p>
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
