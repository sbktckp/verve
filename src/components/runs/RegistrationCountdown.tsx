"use client";

import { useEffect, useState } from "react";
import { Hourglass } from "lucide-react";

// Registration closes 30 minutes before the gun goes off, so runners have
// bibs assigned and are checked in before the run starts.
const CUTOFF_BEFORE_START_MIN = 30;

function parseDeadline(date: string, time: string): number {
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(time.trim());
  if (!match) return NaN;
  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const meridiem = match[3].toUpperCase();
  if (meridiem === "PM" && hours !== 12) hours += 12;
  if (meridiem === "AM" && hours === 12) hours = 0;
  const startMs = new Date(
    `${date}T${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:00+05:30`
  ).getTime();
  return startMs - CUTOFF_BEFORE_START_MIN * 60 * 1000;
}

export default function RegistrationCountdown({
  date,
  time,
}: {
  date: string;
  time: string;
}) {
  const deadline = parseDeadline(date, time);
  const [remaining, setRemaining] = useState<number | null>(null);

  useEffect(() => {
    if (Number.isNaN(deadline)) return;
    const tick = () => setRemaining(Math.max(0, deadline - Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [deadline]);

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
          Time left to register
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
