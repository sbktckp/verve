"use client";

import { useEffect, useState } from "react";
import { Hourglass } from "lucide-react";

// Server has no clock, so both server and first client render must agree:
// stay "not yet open" until an effect actually checks the time. That keeps
// the pre-open state (and the disabled Register button that depends on it)
// consistent and avoids a hydration mismatch.
export default function RegistrationOpensCountdown({
  opensAt,
}: {
  opensAt: string;
}) {
  const opensAtMs = new Date(opensAt).getTime();
  const [remaining, setRemaining] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setRemaining(Math.max(0, opensAtMs - Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [opensAtMs]);

  if (remaining === null || remaining === 0) return null;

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
          Early bird opens in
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

export function useRegistrationNotYetOpen(opensAt: string | null): boolean {
  const opensAtMs = opensAt ? new Date(opensAt).getTime() : null;
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    if (opensAtMs === null) return;
    const tick = () => setNow(Date.now());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [opensAtMs]);

  if (opensAtMs === null) return false;
  // now === null on the server and on first client render, so this starts
  // "not yet open" everywhere and only flips once the effect confirms the
  // real time — same hydration-safety trick as the countdown above.
  return now === null || now < opensAtMs;
}
