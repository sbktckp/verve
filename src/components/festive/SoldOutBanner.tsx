"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { confetti } from "@/lib/confetti";
import Crackers from "./Crackers";

/** Days, hours, minutes and seconds to flag-off; gone once the run starts. */
function RunStartsIn({ startsAt }: { startsAt: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  const left = now === null ? 0 : Math.floor((new Date(startsAt).getTime() - now) / 1000);
  if (left <= 0) return null;
  const cells: [number, string][] = [
    [Math.floor(left / 86400), "days"],
    [Math.floor((left % 86400) / 3600), "hrs"],
    [Math.floor((left % 3600) / 60), "min"],
    [left % 60, "sec"],
  ];
  return (
    <div role="timer" className="mt-7">
      <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-cream/70">Run starts in</p>
      <div className="mt-2 flex justify-center gap-2">
        {cells.map(([value, label]) => (
          <div key={label} className="min-w-16 rounded-xl bg-cream/10 px-3 py-2 ring-1 ring-gold/40 backdrop-blur-sm">
            <p className="font-display text-3xl leading-none tabular-nums text-cream">
              {String(value).padStart(2, "0")}
            </p>
            <p className="mt-1 text-[9px] font-bold uppercase tracking-widest text-gold">{label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/** The celebration shown once every ticket for the festive run is gone. */
export default function SoldOutBanner({
  tickets,
  duo,
  startsAt,
}: {
  tickets: number;
  duo: boolean;
  startsAt: string | null;
}) {
  useEffect(() => {
    const id = setTimeout(() => confetti({ count: 120, spread: 380 }), 400);
    return () => clearTimeout(id);
  }, []);

  return (
    <div className="relative -mx-4 -mt-4 overflow-hidden bg-ink px-4 py-10 text-center sm:-mx-5 sm:-mt-5 sm:py-14">
      <Crackers className="absolute inset-0" />
      <div className="relative">
        <motion.p
          initial={{ scale: 2.2, rotate: -14, opacity: 0 }}
          animate={{ scale: 1, rotate: -4, opacity: 1 }}
          transition={{ type: "spring", stiffness: 190, damping: 14, delay: 0.15 }}
          className="inline-block rounded-2xl border-4 border-gold bg-xmas px-6 py-2 font-display text-5xl tracking-wide text-cream shadow-[0_10px_40px_rgb(0_0_0/0.45)] sm:text-7xl"
        >
          SOLD OUT
        </motion.p>
        <p className="mt-6 font-display text-2xl tracking-wide text-gold sm:text-3xl">
          All {tickets} {duo ? "duo tickets" : "spots"} are gone
        </p>
        <p className="mx-auto mt-2 max-w-sm text-sm font-semibold text-cream/80">
          Thank you for filling it up. If you have a ticket, we&apos;ll see you at the start line.
        </p>
        {startsAt && <RunStartsIn startsAt={startsAt} />}
      </div>
    </div>
  );
}
