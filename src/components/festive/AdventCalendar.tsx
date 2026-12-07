"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { clsx } from "clsx";
import { Lock, Share2, Check } from "lucide-react";
import Reveal from "@/components/ui/Reveal";
import Snowflake from "./Snowflake";
import { ADVENT_DAYS } from "./adventDays";
import GiftBox from "./GiftBox";
import Link from "next/link";
import { CHRISTMAS_RUN_ID } from "@/lib/christmasRun";

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

/** How many doors are unlocked right now, by the Bhubaneswar calendar. */
function unlockedCount(now: Date): number {
  const ist = new Date(now.getTime() + IST_OFFSET_MS);
  const month = ist.getUTCMonth(); // 11 = December
  const day = ist.getUTCDate();
  if (month < 11) return 0;
  return Math.min(day, 25);
}

function msToNextUnlock(now: Date): number {
  const ist = new Date(now.getTime() + IST_OFFSET_MS);
  const nextMidnightIst = Date.UTC(
    ist.getUTCFullYear(),
    ist.getUTCMonth(),
    ist.getUTCDate() + 1
  );
  return nextMidnightIst - IST_OFFSET_MS - now.getTime();
}

function formatWait(ms: number) {
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

/** Consecutive days opened, ending today (or yesterday, so it isn't lost before you open today's). */
function streakOf(opened: Set<number>, today: number) {
  let end = opened.has(today) ? today : today - 1;
  let n = 0;
  while (end >= 1 && opened.has(end)) {
    n++;
    end--;
  }
  return n;
}

export default function AdventCalendar() {
  const storageKey = useMemo(
    () => `verve-advent-${new Date().getFullYear()}`,
    []
  );
  const [now, setNow] = useState<Date | null>(null);
  const [opened, setOpened] = useState<Set<number>>(() => new Set());
  const [selected, setSelected] = useState<number | null>(null);
  const [nudge, setNudge] = useState<number | null>(null);
  const [shared, setShared] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setOpened(new Set(JSON.parse(raw) as number[]));
    } catch {
      /* ignore bad storage */
    }
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, [storageKey]);

  const unlocked = now ? unlockedCount(now) : 0;
  const streak = streakOf(opened, unlocked);

  const persist = useCallback(
    (next: Set<number>) => {
      try {
        localStorage.setItem(storageKey, JSON.stringify([...next]));
      } catch {
        /* storage full or blocked */
      }
    },
    [storageKey]
  );

  const onDoor = (day: number) => {
    if (day > unlocked) {
      setNudge(day);
      setTimeout(() => setNudge((d) => (d === day ? null : d)), 1800);
      return;
    }
    if (!opened.has(day)) {
      const next = new Set(opened).add(day);
      setOpened(next);
      persist(next);
    }
    setShared(false);
    setSelected(day);
  };

  const share = async () => {
    if (selected == null) return;
    const d = ADVENT_DAYS[selected - 1];
    const text = `Day ${selected} of the Verve Run-vent calendar: ${d.title}. ${d.body}`;
    const url = typeof window !== "undefined" ? window.location.origin : "";
    try {
      if (navigator.share) await navigator.share({ title: "Verve Run-vent", text, url });
      else await navigator.clipboard.writeText(`${text} ${url}`);
      setShared(true);
    } catch {
      /* user dismissed the share sheet */
    }
  };

  const openedCount = [...opened].filter((d) => d <= 25).length;

  return (
    <section className="px-4 pt-8 pb-2 sm:px-8 sm:pt-10 sm:pb-4">
      <Reveal className="relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] border-2 border-ink bg-pine p-5 text-cream shadow-[8px_8px_0_0_var(--color-ink)] sm:p-8">
        {/* soft corner glow + faint flakes, purely decorative */}
        <div
          aria-hidden
          className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-gold/20 blur-3xl"
        />
        <Snowflake
          spin
          className="pointer-events-none absolute -bottom-10 -left-10 h-44 w-44 text-cream/[0.06]"
        />

        <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,30rem)] lg:items-start lg:gap-12">
        <div>
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between lg:flex-col lg:items-start">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-gold">
              Dec 1 – 25 · new door every midnight
            </p>
            <h2 className="text-shimmer mt-2 font-display text-4xl leading-[0.95] tracking-tight sm:text-6xl">
              The Run-vent Calendar
            </h2>
            <p className="mt-3 max-w-md text-sm text-cream/75 sm:text-base">
              One tiny challenge a day till Christmas. Open today&apos;s door,
              do the thing, come back tomorrow.
            </p>
          </div>

          {now && (
            <div className="flex gap-3">
              <Stat label="Opened" value={`${openedCount}/${Math.max(unlocked, 1)}`} />
              <Stat
                label="Streak"
                value={
                  <span className="inline-flex items-center gap-1">
                    {streak}
                    <motion.span
                      animate={streak > 0 ? { scale: [1, 1.25, 1] } : {}}
                      transition={{ duration: 1.6, repeat: Infinity }}
                    >
                      🔥
                    </motion.span>
                  </span>
                }
              />
            </div>
          )}
        </div>

        {/* progress, in candy-cane */}
        <div className="relative mt-6 h-2 overflow-hidden rounded-full bg-cream/10">
          <motion.div
            className="candy-cane h-full rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${(openedCount / 25) * 100}%` }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          />
        </div>

        {selected != null ? (
          <DetailPanel
            className="hidden lg:block"
            selected={selected}
            shared={shared}
            onShare={share}
          />
        ) : (
          now && (
            <TodayTeaser
              className="hidden lg:block"
              now={now}
              unlocked={unlocked}
              todayOpened={opened.has(unlocked)}
              onOpen={() => unlocked > 0 && onDoor(unlocked)}
            />
          )
        )}
        </div>

        <div className="relative mx-auto grid w-full max-w-xl grid-cols-5 gap-2 pt-2 sm:gap-3 lg:pt-0">
          {ADVENT_DAYS.map((d, i) => {
            const day = i + 1;
            const isLocked = !now || day > unlocked;
            const isOpen = opened.has(day);
            const isToday = day === unlocked && !isOpen;
            return (
              <motion.button
                key={day}
                type="button"
                onClick={() => onDoor(day)}
                aria-label={
                  isLocked
                    ? `Day ${day}, locked`
                    : `Day ${day}${isOpen ? `: ${d.title}` : ", ready to open"}`
                }
                animate={nudge === day ? { x: [0, -5, 5, -3, 3, 0] } : {}}
                transition={{ duration: 0.4 }}
                whileHover={isLocked ? {} : { y: -3 }}
                whileTap={{ scale: 0.95 }}
                className={clsx(
                  "door-scene relative aspect-square rounded-xl text-left outline-offset-2 sm:rounded-2xl",
                  isOpen && "is-open",
                  selected === day && "ring-2 ring-gold ring-offset-2 ring-offset-pine"
                )}
              >
                <div className="door-inner">
                  {/* front: the closed door */}
                  <div
                    className={clsx(
                      "door-face flex flex-col justify-between overflow-hidden rounded-xl border p-2 sm:rounded-2xl sm:p-3",
                      isLocked
                        ? "border-cream/10 bg-pine-dark/60 text-cream/35"
                        : "border-cream/25 bg-brick text-cream",
                      isToday && "border-gold shadow-[0_0_0_3px_rgb(224_177_74/0.35),0_0_24px_rgb(224_177_74/0.45)]"
                    )}
                  >
                    {/* hover sheen on unlocked doors */}
                    {!isLocked && (
                      <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 [.door-scene:hover_&]:translate-x-full" />
                    )}
                    <span className="font-display text-xl leading-none sm:text-4xl">
                      {day}
                    </span>
                    <span className="self-end">
                      {isLocked ? (
                        <Lock className="h-3 w-3 sm:h-4 sm:w-4" />
                      ) : isToday ? (
                        <motion.span
                          animate={{ opacity: [0.5, 1, 0.5] }}
                          transition={{ duration: 1.8, repeat: Infinity }}
                          className="hidden text-[10px] font-bold uppercase tracking-widest text-gold sm:inline"
                        >
                          Open me
                        </motion.span>
                      ) : null}
                    </span>
                  </div>
                  {/* back: the opened door */}
                  <div className="door-face door-back flex flex-col items-center justify-center gap-1 rounded-xl border border-gold/40 bg-cream text-ink sm:rounded-2xl">
                    <span className="text-xl sm:text-3xl">{d.emoji}</span>
                    <span className="hidden px-1 text-center text-[11px] font-semibold leading-tight sm:block">
                      {d.title}
                    </span>
                    <span className="absolute left-1.5 top-1 font-display text-[10px] text-ink/40 sm:text-xs">
                      {day}
                    </span>
                  </div>
                </div>

                <AnimatePresence>
                  {nudge === day && now && (
                    <motion.span
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="pointer-events-none absolute -top-8 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink px-2.5 py-1 text-[11px] font-semibold text-cream"
                    >
                      {day === unlocked + 1
                        ? `Opens in ${formatWait(msToNextUnlock(now))}`
                        : `Patience. Dec ${day} 🎁`}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            );
          })}
        </div>
        </div>

        <DetailPanel
          className="lg:hidden"
          selected={selected}
          shared={shared}
          onShare={share}
        />
      </Reveal>
    </section>
  );
}

function DetailPanel({
  selected,
  shared,
  onShare,
  className,
}: {
  selected: number | null;
  shared: boolean;
  onShare: () => void;
  className?: string;
}) {
  const sel = selected != null ? ADVENT_DAYS[selected - 1] : null;
  return (
    <div className={className}>
      <AnimatePresence mode="wait">
        {sel && selected != null && (
          <motion.div
            key={selected}
            initial={{ opacity: 0, y: 12, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: -6, height: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="relative overflow-hidden"
          >
            <div className="mt-6 flex flex-col gap-4 rounded-2xl bg-cream p-5 text-ink sm:flex-row sm:items-center sm:p-6">
              <span className="text-4xl sm:text-5xl">{sel.emoji}</span>
              <div className="flex-1">
                <p className="text-[11px] font-bold uppercase tracking-widest text-brick">
                  Day {selected}
                </p>
                <p className="font-display text-2xl leading-tight sm:text-3xl">
                  {sel.title}
                </p>
                <p className="mt-1 text-sm text-ink/75 sm:text-base">{sel.body}</p>
              </div>
              <button
                type="button"
                onClick={onShare}
                className="btn-fx inline-flex items-center justify-center gap-2 self-start rounded-full border-2 border-ink px-4 py-2 text-sm font-semibold sm:self-center"
              >
                {shared ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
                {shared ? "Shared" : "Share"}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="min-w-24 rounded-2xl border border-cream/15 bg-cream/5 px-4 py-3 backdrop-blur-sm">
      <p className="text-[10px] font-bold uppercase tracking-widest text-cream/55">
        {label}
      </p>
      <p className="mt-0.5 font-display text-2xl tabular-nums">{value}</p>
    </div>
  );
}

/**
 * Desktop filler beside the doors while nothing is selected: nudges to open
 * today's door, counts down to the next one, and points at the festive run.
 */
function TodayTeaser({
  now,
  unlocked,
  todayOpened,
  onOpen,
  className,
}: {
  now: Date;
  unlocked: number;
  todayOpened: boolean;
  onOpen: () => void;
  className?: string;
}) {
  const daysToXmas = Math.max(0, 25 - unlocked);
  const ready = unlocked > 0 && !todayOpened;
  return (
    <div className={className}>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="mt-6 space-y-3"
      >
        <button
          type="button"
          onClick={onOpen}
          disabled={!ready}
          className="group relative flex w-full items-center gap-5 overflow-hidden rounded-2xl bg-cream p-5 text-left text-ink transition-transform duration-300 enabled:hover:-translate-y-0.5 disabled:cursor-default"
        >
          <span aria-hidden className="absolute inset-y-0 right-14 w-3 bg-gradient-to-r from-[#c9952f] via-[#f3d27a] to-[#c9952f] opacity-80" />
          <motion.span
            animate={ready ? { rotate: [0, -8, 8, -5, 5, 0] } : {}}
            transition={{ duration: 1.1, repeat: Infinity, repeatDelay: 1.4 }}
            className="relative shrink-0"
          >
            <GiftBox open={!ready && unlocked > 0} className="h-16 w-16" />
          </motion.span>
          <span className="relative min-w-0 flex-1 pr-10">
            <span className="block text-[11px] font-bold uppercase tracking-widest text-xmas">
              {unlocked === 0 ? "Starts December 1" : ready ? `Day ${unlocked} is ready` : "All caught up"}
            </span>
            <span className="mt-0.5 block font-display text-2xl leading-tight">
              {unlocked === 0
                ? "The first door opens soon"
                : ready
                  ? "Open today's door"
                  : `Next door in ${formatWait(msToNextUnlock(now))}`}
            </span>
            <span className="mt-1 block text-sm text-ink/65">
              {ready
                ? "A tiny challenge is waiting behind it. Tap to unwrap."
                : "Nice. Come back at midnight to keep your streak alive."}
            </span>
          </span>
        </button>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-cream/15 bg-cream/5 p-4">
            <p className="text-[10px] font-bold uppercase tracking-widest text-cream/55">
              Till Christmas
            </p>
            <p className="mt-0.5 font-display text-3xl tabular-nums">
              {daysToXmas} <span className="text-base text-cream/60">{daysToXmas === 1 ? "day" : "days"}</span>
            </p>
          </div>
          <Link
            href={unlocked <= 13 ? `/runs/${CHRISTMAS_RUN_ID}` : "/runs"}
            className="group rounded-2xl border-2 border-gold/60 bg-xmas p-4 transition-transform duration-300 hover:-translate-y-0.5"
          >
            <p className="text-[10px] font-bold uppercase tracking-widest text-gold">
              {unlocked <= 13 ? "Festive duo run · 13 Dec" : "Keep the streak going"}
            </p>
            <p className="mt-0.5 font-display text-xl leading-tight">
              {unlocked <= 13 ? "Grab your plus-one" : "Find your next run"} <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
            </p>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}