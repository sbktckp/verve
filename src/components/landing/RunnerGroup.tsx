"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import RunnerFigure from "./RunnerFigure";

// A small pack, spread wide enough that limbs never merge into one another,
// with the lead runner largest/most opaque and the others receding behind.
// `left` is a percentage of the group's own width, so spacing stays
// consistent regardless of each figure's scale.
const pack = [
  { phase: 0.85, speed: 0.94, variant: "c" as const, scale: 0.52, opacity: 0.38, left: "20%", bottom: "16%" },
  { phase: 0.15, speed: 1.03, variant: "b" as const, scale: 0.7, opacity: 0.66, left: "44%", bottom: "5%" },
  { phase: 0.5, speed: 1, variant: "a" as const, scale: 1, opacity: 1, left: "68%", bottom: "0%" },
];

export default function RunnerGroup({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [0, 60]);

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y }} className="relative h-full w-full">
        {pack.map((r, i) => (
          <div
            key={i}
            className="absolute"
            style={{
              left: r.left,
              bottom: r.bottom,
              transform: "translateX(-50%)",
              width: `${r.scale * 32}%`,
              opacity: r.opacity,
              zIndex: i,
            }}
          >
            <RunnerFigure
              phase={r.phase}
              speed={r.speed}
              variant={r.variant}
              color="var(--color-cream)"
              className="w-full"
            />
          </div>
        ))}
      </motion.div>
    </div>
  );
}
