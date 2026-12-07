"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import GiftBox from "./GiftBox";
import { confetti, confettiFrom } from "@/lib/confetti";

/**
 * Right after signing up, the ticket arrives gift-wrapped: tap to pull the
 * ribbon and it pops open with confetti. When `wrapped` is false the
 * children show straight away.
 */
export default function UnwrapReveal({
  wrapped,
  label = "Your ticket is under the tree",
  children,
}: {
  wrapped: boolean;
  label?: string;
  children: React.ReactNode;
}) {
  const [phase, setPhase] = useState<"wrapped" | "opening" | "open">(
    wrapped ? "wrapped" : "open"
  );
  const boxRef = useRef<HTMLButtonElement>(null);

  function unwrap() {
    if (phase !== "wrapped") return;
    setPhase("opening");
    confettiFrom(boxRef.current, { count: 90, spread: 320 });
    setTimeout(() => {
      setPhase("open");
      confetti({ count: 70, spread: 420 });
    }, 750);
  }

  return (
    <AnimatePresence mode="wait" initial={false}>
      {phase === "open" ? (
        <motion.div
          key="open"
          initial={{ opacity: 0, scale: 0.85, rotate: -2, y: 20 }}
          animate={{ opacity: 1, scale: 1, rotate: 0, y: 0 }}
          transition={{ type: "spring", bounce: 0.45, duration: 0.7 }}
        >
          {children}
        </motion.div>
      ) : (
        <motion.div
          key="wrapped"
          exit={{ opacity: 0, scale: 1.08 }}
          transition={{ duration: 0.25 }}
          className="relative overflow-hidden rounded-3xl border-2 border-ink bg-xmas p-6 text-center text-cream shadow-[6px_6px_0_0_var(--color-ink)]"
        >
          {/* wrapping paper: gold ribbon cross + polka snow */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                "radial-gradient(circle, #fffaf0 1.5px, transparent 2px), radial-gradient(circle, #fffaf0 1px, transparent 1.5px)",
              backgroundSize: "26px 26px, 18px 18px",
              backgroundPosition: "0 0, 9px 13px",
            }}
          />
          <span aria-hidden className="absolute inset-y-0 left-1/2 w-5 -translate-x-1/2 bg-gradient-to-r from-[#c9952f] via-[#f3d27a] to-[#c9952f]" />
          <span aria-hidden className="absolute inset-x-0 top-1/2 h-5 -translate-y-1/2 bg-gradient-to-b from-[#c9952f] via-[#f3d27a] to-[#c9952f]" />
          <div className="relative">
            <motion.button
              ref={boxRef}
              type="button"
              onClick={unwrap}
              aria-label="Unwrap your ticket"
              animate={phase === "wrapped" ? { rotate: [0, -6, 6, -4, 4, 0], y: [0, -4, 0] } : { scale: 1.15 }}
              transition={
                phase === "wrapped"
                  ? { duration: 1.2, repeat: Infinity, repeatDelay: 0.8 }
                  : { duration: 0.3 }
              }
              className="mx-auto block rounded-full bg-cream/95 p-3 shadow-xl ring-4 ring-gold/60"
            >
              <GiftBox open={phase === "opening"} className="h-24 w-24" />
            </motion.button>
            <p className="mx-auto mt-4 block w-fit rounded-full bg-ink/80 px-4 py-1.5 font-display text-2xl tracking-wide">
              {phase === "opening" ? "Ho ho ho! 🎉" : label}
            </p>
            <p className="mx-auto mt-2 block w-fit rounded-full bg-ink/60 px-3 py-1 text-xs font-bold uppercase tracking-widest text-gold">
              {phase === "opening" ? "Unwrapping…" : "Tap the present to unwrap"}
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
