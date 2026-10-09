"use client";

import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import type { Run } from "@/lib/types";

// Shown on open-ended runs (no seat limit). Nothing here claims scarcity.
export default function ReopenedBanner({ run }: { run: Run }) {
  if (!run.uncapped || run.feeInr === 0 || run.registrationClosed) return null;

  return (
    <motion.div
      animate={{ scale: [1, 1.012, 1] }}
      transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      className="mb-4 overflow-hidden rounded-2xl border-2 border-amber-400 bg-gradient-to-r from-brick via-brick-dark to-ink p-4 text-cream shadow-lg shadow-brick/30 sm:p-5"
    >
      <span className="flex w-fit items-center gap-1.5 rounded-full bg-amber-400 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide text-ink">
        <Sparkles className="h-3.5 w-3.5" /> Registrations reopened
      </span>
      <p className="mt-3 font-display text-3xl leading-[0.95] tracking-wide sm:text-4xl">
        You asked. We opened more spots.
      </p>
      <p className="mt-1.5 text-sm font-semibold text-cream/80">
        Registration is open for a little longer, then it shuts for good.
      </p>
    </motion.div>
  );
}
