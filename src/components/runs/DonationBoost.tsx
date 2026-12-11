"use client";

import { motion, useReducedMotion } from "framer-motion";
import { confettiFrom } from "@/lib/confetti";
import { MAX_EXTRA_INR } from "@/lib/donations";

// The "add more" box on a cause run's checkout. Optional by design: nothing is
// pre-selected and adding nothing is never called out.
const CHEERS = [
  { value: 21, emoji: "💧", label: "Hydration hero" },
  { value: 51, emoji: "👟", label: "Lace them up", hint: "Nice pick" },
  { value: 101, emoji: "🔥", label: "Pace setter" },
  { value: 501, emoji: "🏆", label: "Legend" },
];

const CONFETTI_FROM = 101;

function cheerLine(extra: number) {
  if (extra >= 501) return "Absolute legend. Take a bow 🏆";
  if (extra >= 101) return "Okay pace setter, we see you 🔥";
  if (extra >= 21) return "Ooh, someone's feeling generous 👀";
  if (extra > 0) return "Every little push helps 💚";
  return "Every rupee counts. Your ticket already does.";
}

export default function DonationBoost({
  value,
  onChange,
}: {
  /** Digits typed or picked, "" for nothing extra. */
  value: string;
  onChange: (value: string) => void;
}) {
  const reduced = useReducedMotion();
  const extra = Math.min(Number(value) || 0, MAX_EXTRA_INR);
  // Square root, so small amounts still visibly move the runner.
  const progress = Math.min(1, Math.sqrt(extra / 501));

  return (
    <div className="mt-3 rounded-2xl bg-pine/10 p-3">
      <p className="text-sm font-bold text-pine">Give them a push (optional)</p>

      <div aria-hidden className="relative mt-2 h-9">
        <div className="absolute inset-x-0 bottom-1 h-1.5 rounded-full bg-pine/20" />
        <motion.div
          className="absolute bottom-1 left-0 h-1.5 rounded-full bg-gold"
          initial={false}
          animate={{ width: `${progress * 100}%` }}
          transition={reduced ? { duration: 0 } : { type: "spring", bounce: 0.45 }}
        />
        <motion.div
          className="absolute bottom-1.5 text-2xl leading-none"
          initial={false}
          animate={{ left: `calc(${progress * 100}% - ${progress * 52}px)` }}
          transition={reduced ? { duration: 0 } : { type: "spring", bounce: 0.45 }}
        >
          <span className="inline-block -scale-x-100">🏃</span>
        </motion.div>
        <span className="absolute bottom-1.5 right-0 text-xl leading-none">🏁</span>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-2">
        {CHEERS.map((c) => {
          const on = value === String(c.value);
          return (
            <motion.button
              key={c.value}
              type="button"
              aria-pressed={on}
              whileTap={reduced ? undefined : { scale: 0.93 }}
              onClick={(e) => {
                onChange(on ? "" : String(c.value));
                if (!on && c.value >= CONFETTI_FROM) {
                  confettiFrom(e.currentTarget, { count: 50, spread: 180 });
                }
              }}
              className={`relative flex items-center gap-2 rounded-xl border-2 px-2.5 py-2 text-left ${
                on ? "border-pine bg-pine text-cream" : "border-transparent bg-white text-ink"
              }`}
            >
              {c.hint && (
                <span className="absolute -top-2 right-1.5 rounded-full bg-gold px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-ink">
                  {c.hint}
                </span>
              )}
              <span aria-hidden className="text-xl leading-none">
                {c.emoji}
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-extrabold leading-tight">+₹{c.value}</span>
                <span className="block truncate text-[11px] opacity-70">{c.label}</span>
              </span>
            </motion.button>
          );
        })}
      </div>

      <input
        aria-label="Your own extra amount in rupees"
        inputMode="numeric"
        placeholder="Or type your own ₹"
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 5))}
        onBlur={(e) => {
          if (extra >= CONFETTI_FROM && !CHEERS.some((c) => String(c.value) === value)) {
            confettiFrom(e.currentTarget, { count: 50, spread: 180 });
          }
        }}
        className="mt-2 w-full rounded-xl border border-ink/10 bg-white px-3 py-2 text-base text-ink sm:text-sm"
      />

      <p aria-live="polite" className="mt-2 text-center text-xs font-semibold text-pine">
        {Number(value) > MAX_EXTRA_INR
          ? `Wow. We can take up to ₹${MAX_EXTRA_INR} extra per ticket.`
          : cheerLine(extra)}
      </p>
    </div>
  );
}
