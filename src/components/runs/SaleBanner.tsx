"use client";

import { motion } from "framer-motion";
import { Flame } from "lucide-react";
import type { Run } from "@/lib/types";

// Only rendered when there's a real tiered price to talk about, so it never
// overstates urgency. The seat count follows the tiers automatically:
// "Only 30 left at ₹99", then "Only 30 left at ₹129", then the final tier.
export default function SaleBanner({ run }: { run: Run }) {
  const { priceHike, tierSpotsLeft, earlyBird, secondWind } = run;
  if (tierSpotsLeft == null || tierSpotsLeft <= 0) return null;

  const label = earlyBird
    ? "Early bird live"
    : secondWind
      ? "Second Wind live"
      : priceHike
        ? "Price rising"
        : "Final spots";

  return (
    <motion.div
      animate={{ scale: [1, 1.015, 1] }}
      transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
      className="mb-4 overflow-hidden rounded-2xl border-2 border-amber-400 bg-gradient-to-r from-brick via-brick-dark to-ink p-4 text-cream shadow-lg shadow-brick/30 sm:p-5"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide text-ink">
          <Flame className="h-3.5 w-3.5" /> {label}
        </span>
        <span className="text-[11px] font-bold uppercase tracking-wide text-amber-300">
          {priceHike ? "Price jumps soon" : "Last chance"}
        </span>
      </div>
      <div className="mt-2 flex items-baseline gap-3">
        <span className="font-display text-4xl tracking-wide">₹{run.feeInr}</span>
        {priceHike && priceHike.regularFee > run.feeInr && (
          <span className="text-lg font-semibold text-cream/50 line-through">
            ₹{priceHike.regularFee}
          </span>
        )}
      </div>
      <p className="mt-1 text-sm font-bold text-amber-300">
        Only {tierSpotsLeft} spot{tierSpotsLeft === 1 ? "" : "s"} left at this price
      </p>
    </motion.div>
  );
}
