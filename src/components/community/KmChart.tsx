"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Flame, Footprints, Users } from "lucide-react";
import { formatKm } from "@/lib/stats";
import type { DayKm } from "@/lib/types";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// "2026-09-26" -> a local Date with no timezone drift.
function parse(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(y, m - 1, d);
}
const short = (date: string) => `${parse(date).getDate()} ${MONTHS[parse(date).getMonth()]}`;
const long = (date: string) => `${WEEKDAYS[parse(date).getDay()]}, ${short(date)}`;

export default function KmChart({ days }: { days: DayKm[] }) {
  const total = useMemo(() => days.reduce((s, d) => s + d.km, 0), [days]);
  const peakIndex = useMemo(
    () => days.reduce((best, d, i) => (d.km > days[best].km ? i : best), 0),
    [days]
  );
  const [selected, setSelected] = useState(peakIndex);

  if (total <= 0) return null;

  const max = Math.max(...days.map((d) => d.km));
  const activeDays = days.filter((d) => d.km > 0).length;
  const day = days[selected];

  // Cumulative line, drawn on a 0-100 box stretched over the bars.
  return (
    <section
      aria-label="Kilometres run in the last 30 days"
      className="relative mt-8 overflow-hidden rounded-3xl border border-amber-400/40 bg-ink p-5 text-cream shadow-2xl shadow-brick/20 sm:p-7"
    >
      <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-brick/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-amber-400/10 blur-3xl" />

      <div className="relative flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-amber-300">
            Last 30 days
          </p>
          <p className="mt-1 font-display text-5xl leading-none tracking-wide sm:text-6xl">
            {formatKm(total)}
            <span className="ml-2 text-2xl text-cream/60 sm:text-3xl">km</span>
          </p>
        </div>
        <div className="flex gap-2 text-[11px] font-bold uppercase tracking-wide text-cream/80">
          <span className="flex items-center gap-1.5 rounded-full bg-cream/10 px-3 py-1.5">
            <Flame className="h-3.5 w-3.5 text-amber-300" />
            Best day {formatKm(max)} km
          </span>
          <span className="flex items-center gap-1.5 rounded-full bg-cream/10 px-3 py-1.5">
            <Footprints className="h-3.5 w-3.5 text-amber-300" />
            {activeDays} active
          </span>
        </div>
      </div>

      <div className="relative mt-6 h-44 sm:h-56">
        {[0.25, 0.5, 0.75, 1].map((g) => (
          <div
            key={g}
            className="absolute inset-x-0 border-t border-dashed border-cream/10"
            style={{ bottom: `${g * 100}%` }}
          />
        ))}

        <div className="absolute inset-0 flex items-end gap-[2px] sm:gap-1">
          {days.map((d, i) => {
            const h = d.km > 0 ? Math.max((d.km / max) * 100, 4) : 0;
            const on = i === selected;
            return (
              <button
                key={d.date}
                type="button"
                onClick={() => setSelected(i)}
                onMouseEnter={() => setSelected(i)}
                onFocus={() => setSelected(i)}
                aria-label={`${long(d.date)}: ${formatKm(d.km)} km`}
                aria-pressed={on}
                className="group relative flex h-full flex-1 items-end outline-none"
              >
                <div
                  className={`absolute inset-x-0 inset-y-0 rounded-md transition-colors ${
                    on ? "bg-cream/10" : "group-hover:bg-cream/5"
                  }`}
                />
                {d.km > 0 ? (
                  <motion.div
                    initial={{ scaleY: 0 }}
                    whileInView={{ scaleY: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7, delay: i * 0.02, ease: [0.16, 1, 0.3, 1] }}
                    style={{ height: `${h}%`, originY: 1 }}
                    className={`relative w-full rounded-t-md bg-gradient-to-t from-brick via-brick-light to-amber-300 transition-all ${
                      on
                        ? "shadow-[0_0_22px_rgba(252,211,77,0.65)] brightness-125"
                        : "opacity-80"
                    }`}
                  />
                ) : (
                  <div className="relative h-[3px] w-full rounded-full bg-cream/15" />
                )}
              </button>
            );
          })}
        </div>

      </div>

      <div className="relative mt-2 flex justify-between text-[10px] font-bold uppercase tracking-widest text-cream/45">
        <span>{short(days[0].date)}</span>
        <span>Today</span>
      </div>

      <motion.div
        key={day.date}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="relative mt-5 rounded-2xl border border-cream/15 bg-cream/5 p-4"
      >
        <div className="flex items-baseline justify-between gap-3">
          <p className="font-display text-xl tracking-wide">{long(day.date)}</p>
          <p className="font-display text-2xl text-amber-300">
            {formatKm(day.km)} km
          </p>
        </div>

        {day.items.length === 0 ? (
          <p className="mt-2 text-sm text-cream/55">No runs logged this day.</p>
        ) : (
          <ul className="mt-3 space-y-3">
            {day.items.map((it) => (
              <li key={`${it.kind}-${it.label}`}>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="flex min-w-0 items-center gap-2 font-semibold">
                    {it.kind === "run" ? (
                      <Users className="h-4 w-4 shrink-0 text-amber-300" />
                    ) : (
                      <Footprints className="h-4 w-4 shrink-0 text-cream/50" />
                    )}
                    <span className="min-w-0">
                      <span className="block truncate">{it.label}</span>
                      {it.kind === "run" && (
                        <span className="block text-xs font-medium text-cream/55">
                          {it.runners} {it.runners === 1 ? "runner" : "runners"}
                        </span>
                      )}
                    </span>
                  </span>
                  <span className="shrink-0 font-bold tabular-nums">
                    {formatKm(it.km)} km
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-cream/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-brick to-amber-300"
                    style={{ width: `${Math.max((it.km / day.km) * 100, 3)}%` }}
                  />
                </div>
              </li>
            ))}
            {day.moreItems > 0 && (
              <li className="text-xs text-cream/50">
                +{day.moreItems} more {day.moreItems === 1 ? "activity" : "activities"}
              </li>
            )}
          </ul>
        )}
      </motion.div>
    </section>
  );
}
