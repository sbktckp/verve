"use client";

import { motion } from "framer-motion";
import { clsx } from "clsx";

export type RegStep = { key: string; label: string; done: boolean };

/**
 * Festive progress tracker for signing up: each step is a bauble hanging on a
 * string. Done steps fill red with a tick, the next one glows gold.
 */
export default function RegistrationSteps({ steps }: { steps: RegStep[] }) {
  const current = steps.findIndex((s) => !s.done);
  const doneCount = steps.filter((s) => s.done).length;
  const pct = steps.length > 1 ? (Math.min(doneCount, steps.length - 1) / (steps.length - 1)) * 100 : 0;

  return (
    <div className="mb-5 rounded-2xl border-2 border-ink bg-cream px-4 pb-3 pt-3 shadow-[4px_4px_0_0_var(--color-xmas)]">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-xmas">
          Your sleigh checklist
        </p>
        <p className="text-[11px] font-bold text-ink/50">
          {doneCount === steps.length ? "All set, ho ho ho 🎅" : `${doneCount} of ${steps.length} done`}
        </p>
      </div>
      <div className="relative mt-3 px-3">
        {/* the string */}
        <div className="absolute inset-x-3 top-[7px] h-0.5 rounded-full bg-ink/15" />
        <div
          className="absolute left-3 top-[7px] h-0.5 rounded-full bg-xmas transition-[width] duration-700 ease-out"
          style={{ width: `calc((100% - 1.5rem) * ${pct / 100})` }}
        />
        <ol className="relative flex justify-between">
          {steps.map((s, i) => {
            const isCurrent = i === current;
            return (
              <li key={s.key} className="flex w-0 flex-col items-center">
                <span className="h-2 w-0.5 bg-ink/25" />
                <motion.span
                  initial={false}
                  animate={
                    s.done
                      ? { scale: [1, 1.25, 1], rotate: [0, -12, 8, 0] }
                      : isCurrent
                        ? { rotate: [-6, 6, -6] }
                        : { rotate: 0 }
                  }
                  transition={
                    s.done
                      ? { duration: 0.5 }
                      : isCurrent
                        ? { duration: 2.2, repeat: Infinity, ease: "easeInOut" }
                        : {}
                  }
                  style={{ transformOrigin: "50% -6px" }}
                  className="flex flex-col items-center"
                >
                  <span className="h-1 w-2 rounded-sm bg-[#b5a37a]" />
                  <span
                    className={clsx(
                      "flex h-7 w-7 items-center justify-center rounded-full text-xs font-extrabold transition-colors duration-300",
                      s.done
                        ? "bg-xmas text-cream shadow-[inset_-3px_-4px_6px_rgb(0_0_0/0.25)]"
                        : isCurrent
                          ? "bg-gold text-ink shadow-[0_0_0_4px_rgb(224_177_74/0.3),inset_-3px_-4px_6px_rgb(0_0_0/0.15)]"
                          : "border-2 border-dashed border-ink/25 bg-cream text-ink/40"
                    )}
                  >
                    {s.done ? "✓" : i + 1}
                  </span>
                </motion.span>
                <span
                  className={clsx(
                    "mt-1.5 whitespace-nowrap text-center text-[10px] font-bold uppercase tracking-wide",
                    s.done ? "text-xmas" : isCurrent ? "text-ink" : "text-ink/40"
                  )}
                >
                  {s.label}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
