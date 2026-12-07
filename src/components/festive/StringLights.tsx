"use client";

import { useState } from "react";
import { clsx } from "clsx";

const COLORS = ["#d42a2a", "#f5c542", "#2f8f4e", "#3b82c4", "#f08a24"];

/**
 * A strand of twinkling bulbs hanging off the bottom edge of the nav.
 * Each bulb can be tapped on and off: a small easter egg.
 */
export default function StringLights({ count = 28 }: { count?: number }) {
  const [off, setOff] = useState<Set<number>>(() => new Set());

  const toggle = (i: number) =>
    setOff((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 -bottom-[14px] z-10 h-[18px] overflow-hidden"
    >
      <svg
        className="absolute inset-x-0 top-0 h-[8px] w-full"
        preserveAspectRatio="none"
        viewBox="0 0 100 8"
      >
        <path
          d={
            "M0 1 " +
            Array.from({ length: count }, (_, i) => {
              const w = 100 / count;
              return `Q ${(i + 0.5) * w} 6 ${(i + 1) * w} 1`;
            }).join(" ")
          }
          fill="none"
          stroke="#1f3b2a"
          strokeWidth="0.6"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <ul className="absolute inset-x-0 top-0 flex justify-around">
        {Array.from({ length: count }).map((_, i) => (
          <li
            key={i}
            onClick={() => toggle(i)}
            className={clsx(
              "xmas-bulb pointer-events-auto cursor-pointer",
              off.has(i) && "is-off",
              // fewer bulbs on small screens so they don't crowd
              i % 2 === 1 && "hidden sm:block"
            )}
            style={
              {
                "--bulb": COLORS[i % COLORS.length],
                animationDelay: `${(i % 5) * 0.35}s`,
              } as React.CSSProperties
            }
          />
        ))}
      </ul>
    </div>
  );
}
