"use client";

import { useEffect, useState } from "react";

type Flake = {
  left: number;
  size: number;
  duration: number;
  delay: number;
  drift: number;
  opacity: number;
  glyph: boolean;
};

// Built on the client only, so random positions never cause a hydration
// mismatch.
function makeFlakes(count: number): Flake[] {
  return Array.from({ length: count }, () => ({
    left: Math.random() * 100,
    size: 6 + Math.random() * 10,
    duration: 9 + Math.random() * 12,
    delay: -Math.random() * 20,
    drift: (Math.random() - 0.5) * 80,
    opacity: 0.5 + Math.random() * 0.5,
    glyph: Math.random() < 0.35,
  }));
}

/** Gentle site-wide snowfall. Sits under the nav and modals, never blocks taps. */
export default function Snowfall() {
  const [flakes, setFlakes] = useState<Flake[]>([]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const count = window.innerWidth < 640 ? 22 : 40;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFlakes(makeFlakes(count));
  }, []);

  if (!flakes.length) return null;

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
    >
      {flakes.map((f, i) => (
        <span
          key={i}
          className="snowflake"
          style={
            {
              left: `${f.left}%`,
              fontSize: `${f.size}px`,
              width: f.glyph ? undefined : `${f.size * 0.55}px`,
              height: f.glyph ? undefined : `${f.size * 0.55}px`,
              opacity: f.opacity,
              animationDuration: `${f.duration}s`,
              animationDelay: `${f.delay}s`,
              "--drift": `${f.drift}px`,
            } as React.CSSProperties
          }
        >
          {f.glyph ? "❄" : <span className="snowdot" />}
        </span>
      ))}
    </div>
  );
}
