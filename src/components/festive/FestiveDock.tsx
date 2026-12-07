"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { clsx } from "clsx";
import { Check, Snowflake as SnowIcon, Wind, X } from "lucide-react";
import { GIFTS, blizzard, setSnowOn, useFoundGifts, useSnowOn } from "@/lib/festiveStore";
import GiftBox from "./GiftBox";

/**
 * Floating festive button (bottom-right, above the mobile tab bar). Opens a
 * small panel with the gift-hunt progress, a snow on/off switch and a
 * "shake the snow globe" blizzard button.
 */
export default function FestiveDock() {
  const found = useFoundGifts();
  const snowOn = useSnowOn();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: PointerEvent) => {
      if (panel.current && !panel.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  if (!mounted) return null;
  const done = found.length;
  const all = done === GIFTS.length;

  return (
    <div ref={panel} className="fixed bottom-24 right-4 z-40 md:bottom-6 md:right-6">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            transition={{ type: "spring", bounce: 0.3, duration: 0.4 }}
            className="absolute bottom-16 right-0 w-72 origin-bottom-right overflow-hidden rounded-3xl border-2 border-ink bg-cream shadow-[6px_6px_0_0_var(--color-ink)]"
          >
            <div className="candy-cane h-2" />
            <div className="p-4">
              <div className="flex items-center justify-between">
                <p className="font-display text-xl tracking-wide text-ink">Gift hunt</p>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close"
                  className="rounded-full p-1.5 text-ink/50 hover:bg-ink/5"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="text-xs text-ink/60">
                {all
                  ? "You found all of them. Merry Christmas! 🎄"
                  : `${GIFTS.length} presents are hidden around the site. ${done} found.`}
              </p>
              <ul className="mt-3 space-y-1.5">
                {GIFTS.map((g) => {
                  const got = found.includes(g.id);
                  return (
                    <li key={g.id}>
                      <Link
                        href={g.page}
                        onClick={() => setOpen(false)}
                        className={clsx(
                          "flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm font-semibold transition-colors",
                          got ? "bg-pine/10 text-pine" : "bg-ink/5 text-ink/70 hover:bg-xmas/10 hover:text-xmas"
                        )}
                      >
                        <span
                          className={clsx(
                            "flex h-6 w-6 items-center justify-center rounded-full",
                            got ? "bg-pine text-cream" : "bg-white text-base"
                          )}
                        >
                          {got ? <Check className="h-3.5 w-3.5" /> : "🎁"}
                        </span>
                        {g.where}
                        <span className="ml-auto text-[10px] font-bold uppercase tracking-wide opacity-60">
                          {got ? "Found" : "Hidden"}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-4 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSnowOn(!snowOn)}
                  aria-pressed={snowOn}
                  className={clsx(
                    "btn-fx flex items-center justify-center gap-1.5 rounded-full py-2.5 text-xs font-extrabold uppercase tracking-wide",
                    snowOn ? "bg-ink text-cream" : "border-2 border-ink/20 text-ink/60"
                  )}
                >
                  <SnowIcon className="h-3.5 w-3.5" /> Snow {snowOn ? "on" : "off"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    blizzard();
                    setOpen(false);
                  }}
                  className="btn-fx flex items-center justify-center gap-1.5 rounded-full bg-xmas py-2.5 text-xs font-extrabold uppercase tracking-wide text-cream"
                >
                  <Wind className="h-3.5 w-3.5" /> Let it snow
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={`Festive extras: ${done} of ${GIFTS.length} gifts found`}
        className="group relative flex h-14 w-14 items-center justify-center rounded-full border-2 border-ink bg-xmas shadow-[3px_3px_0_0_var(--color-ink)] transition-transform hover:-translate-y-0.5 active:scale-95"
      >
        <GiftBox box="#fffaf0" ribbon="#c8102e" className={clsx("h-9 w-9", !all && "gift-wobble")} />
        <span className="absolute -right-1 -top-1 flex h-6 min-w-6 items-center justify-center rounded-full border-2 border-ink bg-gold px-1 text-[11px] font-extrabold text-ink">
          {done}/{GIFTS.length}
        </span>
      </button>
    </div>
  );
}
