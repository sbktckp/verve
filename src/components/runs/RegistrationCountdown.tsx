"use client";

import { useEffect, useState } from "react";
import { Hourglass } from "lucide-react";

// Flag-off for Verve Turf Social: 7:00 AM IST on 19 Sept 2026.
const FLAG_OFF_MS = new Date("2026-09-19T07:00:00+05:30").getTime();

export default function RegistrationCountdown() {
  const [remaining, setRemaining] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setRemaining(Math.max(0, FLAG_OFF_MS - Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  // Avoid a hydration mismatch: server render has no clock, so render
  // nothing until the client has computed the real remaining time.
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
          Time left to flag off, let&apos;s gooo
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
