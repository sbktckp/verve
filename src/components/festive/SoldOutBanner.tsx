"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { confetti } from "@/lib/confetti";
import Crackers from "./Crackers";

/** The celebration shown once every ticket for the festive run is gone. */
export default function SoldOutBanner({ tickets, duo }: { tickets: number; duo: boolean }) {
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
      </div>
    </div>
  );
}
