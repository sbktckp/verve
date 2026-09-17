"use client";

import RunnerFigure from "./RunnerFigure";

// A small pack, spread wide enough that limbs never merge into one another,
// with the lead runner largest/most opaque and the others receding behind.
// `left` is a percentage of the group's own width; `scale` is a fraction of
// the group's own *height* (not width) so a wide, short container never
// crops a runner's head.
const pack = [
  { phase: 0.85, speed: 0.9, variant: "c" as const, scale: 0.62, opacity: 0.32, left: "14%", bottom: "16%" },
  { phase: 0.15, speed: 1.06, variant: "b" as const, scale: 0.82, opacity: 0.62, left: "42%", bottom: "5%" },
  { phase: 0.5, speed: 1, variant: "a" as const, scale: 1, opacity: 1, left: "72%", bottom: "0%" },
];

export default function RunnerGroup({ className }: { className?: string }) {
  return (
    <div className={`${className} relative overflow-hidden`}>
      {/* shared ground line the pack appears to run along */}
      <div className="absolute bottom-0 left-0 h-px w-full bg-cream/15" />

      {pack.map((r, i) => (
        <div
          key={i}
          className="absolute"
          style={{
            left: r.left,
            bottom: r.bottom,
            transform: "translateX(-50%)",
            height: `${r.scale * 100}%`,
            opacity: r.opacity,
            zIndex: i,
            filter: i < 2 ? "blur(0.4px)" : undefined,
          }}
        >
          <RunnerFigure
            phase={r.phase}
            speed={r.speed}
            variant={r.variant}
            color="var(--color-cream)"
            className="h-full w-auto"
          />
        </div>
      ))}
    </div>
  );
}
