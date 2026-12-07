"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

// Christmas morning in Bhubaneswar (IST). Uses the current year, or next
// year's once this one has passed.
function nextChristmas(now: Date) {
  const y = now.getFullYear();
  const thisYear = new Date(`${y}-12-25T00:00:00+05:30`);
  const end = new Date(`${y}-12-26T00:00:00+05:30`);
  if (now < end) return { target: thisYear, isDay: now >= thisYear };
  return { target: new Date(`${y + 1}-12-25T00:00:00+05:30`), isDay: false };
}

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return {
    d: Math.floor(s / 86400),
    h: Math.floor((s % 86400) / 3600),
    m: Math.floor((s % 3600) / 60),
    s: s % 60,
  };
}

function Digit({ value, label }: { value: number; label: string }) {
  const v = String(value).padStart(2, "0");
  return (
    <span className="inline-flex items-baseline gap-0.5">
      <span className="relative inline-block overflow-hidden tabular-nums">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={v}
            initial={{ y: "-100%", opacity: 0 }}
            animate={{ y: "0%", opacity: 1 }}
            exit={{ y: "100%", opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="inline-block"
          >
            {v}
          </motion.span>
        </AnimatePresence>
      </span>
      <span className="text-[0.75em] text-cream/55">{label}</span>
    </span>
  );
}

/** Live ticking countdown chip to Christmas Day. */
export default function ChristmasCountdown() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!now) {
    return <span className="opacity-0">Christmas countdown</span>;
  }

  const { target, isDay } = nextChristmas(now);
  if (isDay) return <span>Merry Christmas from the pack 🎄</span>;

  const t = parts(target.getTime() - now.getTime());
  return (
    <span className="inline-flex items-center gap-2" aria-live="off">
      <span>Christmas in</span>
      <span className="inline-flex gap-1.5 text-cream">
        <Digit value={t.d} label="d" />
        <Digit value={t.h} label="h" />
        <Digit value={t.m} label="m" />
        <Digit value={t.s} label="s" />
      </span>
    </span>
  );
}
