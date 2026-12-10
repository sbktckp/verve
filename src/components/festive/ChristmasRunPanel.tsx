"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import type { Run } from "@/lib/types";
import { CHRISTMAS_PERKS } from "@/lib/christmasRun";
import Snowflake from "./Snowflake";
import SoldOutBanner from "./SoldOutBanner";
import { ticketsLeft, ticketsTotal, tierTicketsLeft } from "@/lib/spots";

function useNow(active: boolean) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNow(Date.now());
    if (!active) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [active]);
  return now;
}

function split(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return [
    Math.floor(s / 3600),
    Math.floor((s % 3600) / 60),
    s % 60,
  ];
}

/** Big flip-style "registrations open in" clock. */
export function OpensClock({
  opensAt,
  compact = false,
}: {
  opensAt: string;
  compact?: boolean;
}) {
  const target = new Date(opensAt).getTime();
  const now = useNow(true);
  if (now === null || now >= target) return null;
  const [h, m, s] = split(target - now);
  const cells: [number, string][] = [
    [h, "hrs"],
    [m, "min"],
    [s, "sec"],
  ];
  return (
    <div className={compact ? "flex gap-1.5" : "flex gap-2"}>
      {cells.map(([v, label]) => (
        <div
          key={label}
          className={
            compact
              ? "flex min-w-11 flex-col items-center rounded-lg bg-cream/10 px-2 py-1 ring-1 ring-cream/15"
              : "flex min-w-16 flex-col items-center rounded-xl bg-ink/35 px-3 py-2 ring-1 ring-gold/40"
          }
        >
          <span className="relative h-[1em] overflow-hidden font-display text-2xl leading-none tabular-nums text-cream sm:text-3xl">
            <motion.span
              key={v}
              initial={{ y: "-100%" }}
              animate={{ y: "0%" }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="block"
            >
              {String(v).padStart(2, "0")}
            </motion.span>
          </span>
          <span className="mt-0.5 text-[9px] font-bold uppercase tracking-widest text-gold">
            {label}
          </span>
        </div>
      ))}
    </div>
  );
}

/** Spots-left meter: early bird seats first, then the rest. */
export function SpotsMeter({ run, dark = false }: { run: Run; dark?: boolean }) {
  // shown in duo tickets on duo runs (one ticket = two runners)
  const left = ticketsLeft(run);
  const total = ticketsTotal(run);
  const earlyLeft = run.earlyBird ? tierTicketsLeft(run) : null;
  const pct = Math.min(100, (run.spotsTaken / run.spotsTotal) * 100);
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <p className={dark ? "text-sm font-bold text-cream" : "text-sm font-bold text-ink"}>
          <span className="font-display text-2xl tracking-wide">{left}</span>{" "}
          of {total} {run.pairOnly ? "duo tickets" : "spots"} left
        </p>
        {earlyLeft != null && earlyLeft > 0 && (
          <p className="text-xs font-bold text-gold">
            {earlyLeft} early bird left
          </p>
        )}
      </div>
      {/* Santa's sleigh rides the tip of the meter */}
      <div className="relative mt-6">
        <div
          className={
            dark
              ? "h-2.5 overflow-hidden rounded-full bg-cream/10"
              : "h-2.5 overflow-hidden rounded-full bg-ink/10"
          }
        >
          <motion.div
            className="candy-cane h-full rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${Math.max(pct, 2)}%` }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          />
        </div>
        <motion.span
          aria-hidden
          className="pointer-events-none absolute -top-[1.35rem] text-2xl"
          style={{ x: "-50%" }}
          initial={{ left: "0%" }}
          animate={{ left: `${Math.min(Math.max(pct, 3), 97)}%`, y: [0, -2, 0] }}
          transition={{
            left: { duration: 1, ease: [0.16, 1, 0.3, 1] },
            y: { duration: 1.2, repeat: Infinity, ease: "easeInOut" },
          }}
        >
          🛷
        </motion.span>
      </div>
    </div>
  );
}

/** The festive block on the Christmas run page: countdown, price hint, seats, perks. */
export default function ChristmasRunPanel({ run }: { run: Run }) {
  const opensAt = run.registrationOpensAt;
  const now = useNow(!!opensAt);
  const notOpen = !!opensAt && (now === null || now < new Date(opensAt).getTime());
  const soldOut = !notOpen && ticketsLeft(run) === 0;

  return (
    <div className="relative mt-4 overflow-hidden rounded-3xl border-2 border-ink bg-xmas p-4 text-cream shadow-[6px_6px_0_0_var(--color-pine)] sm:p-5">
      <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-gold/20 blur-3xl" />
      <Snowflake
        spin
        className="pointer-events-none absolute -bottom-8 -right-8 h-28 w-28 text-cream/[0.07]"
      />

      {soldOut ? (
        <SoldOutBanner tickets={ticketsTotal(run)} duo={run.pairOnly} startsAt={run.startsAt} />
      ) : (
      <>
      <div className="relative flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold">
            {notOpen ? "Registrations open tonight · 12:00 AM" : run.earlyBird ? "Early bird is live" : "Registrations open"}
          </p>
          <p className="mt-1 font-display text-3xl leading-none tracking-wide">
            {run.earlyBird || notOpen ? (
              <>
                ₹{run.feeInr}{" "}
                <span className="align-middle text-sm font-sans font-bold tracking-normal text-cream/70">
                  for two · early bird, first 25 tickets
                </span>
              </>
            ) : (
              <>
                ₹{run.feeInr}{" "}
                <span className="align-middle text-sm font-sans font-bold tracking-normal text-cream/70">
                  for two
                </span>
              </>
            )}
          </p>
          {(run.earlyBird || notOpen) && (
            <p className="mt-1 text-xs font-semibold text-cream/75">
              The price goes up once the early bird tickets are gone.
            </p>
          )}
        </div>
        {notOpen && opensAt && <OpensClock opensAt={opensAt} />}
      </div>

      <div className="relative mt-4">
        <SpotsMeter run={run} dark />
      </div>
      </>
      )}

      <p className="relative mt-4 text-[11px] font-bold uppercase tracking-[0.25em] text-cream/60">
        {soldOut ? "What's waiting on the day" : "Your duo ticket includes"}
      </p>
      <div className="relative mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {CHRISTMAS_PERKS.map((p, i) => (
          <motion.div
            key={p.title}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.07 }}
            whileHover={{ y: -3, rotate: i % 2 ? 1.5 : -1.5 }}
            className="relative flex flex-col gap-2 overflow-hidden rounded-2xl bg-cream p-3 text-ink shadow-md shadow-ink/15"
          >
            <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brick via-gold to-pine" />
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink/5 text-2xl ring-1 ring-ink/10">
              {p.emoji}
            </span>
            <span>
              <span className="block text-sm font-extrabold leading-tight">{p.title}</span>
              <span className="mt-0.5 block text-xs leading-snug text-ink/60">{p.note}</span>
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
