"use client";

import { useEffect, useState } from "react";
import { Hourglass } from "lucide-react";

// "Run starts in ..." countdown to a run's own start time (runs.starts_at).
export default function RegistrationCountdown({
  startsAt,
}: {
  startsAt: string;
}) {
  const startMs = new Date(startsAt).getTime();
  const [remaining, setRemaining] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setRemaining(Math.max(0, startMs - Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [startMs]);

  // Avoid a hydration mismatch: server render has no clock, so render
  // nothing until the client has computed the real remaining time.
  if (remaining === null) return null;

  if (remaining === 0) {
    return (
      <div className="mb-4 flex items-center gap-3 rounded-2xl border border-brick/20 bg-brick/5 px-4 py-3 sm:px-5">
        <Hourglass className="h-4 w-4 shrink-0 text-brick" />
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-widest text-brick">
            Run starting in a few
          </p>
          <p className="mt-0.5 text-sm font-semibold text-ink">
            Check in asap and get ready!
          </p>
        </div>
      </div>
    );
  }

  const totalSeconds = Math.floor(remaining / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return (
    <div className="mb-4 flex items-center gap-3 rounded-2xl border border-brick/20 bg-brick/5 px-4 py-3 sm:px-5">
      <Hourglass className="h-4 w-4 shrink-0 text-brick" />
      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-widest text-brick">
          Run starts in, let&apos;s gooo
        </p>
        <p className="mt-0.5 font-display text-lg tracking-wide text-ink sm:text-xl">
          {days > 0 && `${days}d `}
          {String(hours).padStart(2, "0")}h{" "}
          {String(minutes).padStart(2, "0")}m{" "}
          {String(seconds).padStart(2, "0")}s
        </p>
      </div>
    </div>
  );
}
