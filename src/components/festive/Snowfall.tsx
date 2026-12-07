"use client";

import { useEffect, useState } from "react";
import { useSnowOn } from "@/lib/festiveStore";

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
function makeFlakes(count: number, burst = false): Flake[] {
  return Array.from({ length: count }, () => ({
    left: Math.random() * 100,
    size: 6 + Math.random() * (burst ? 14 : 10),
    duration: burst ? 3.5 + Math.random() * 3 : 9 + Math.random() * 12,
    delay: burst ? -Math.random() * 2 : -Math.random() * 20,
    drift: (Math.random() - 0.5) * (burst ? 220 : 80),
    opacity: 0.5 + Math.random() * 0.5,
    glyph: Math.random() < (burst ? 0.55 : 0.35),
  }));
}

/**
 * Gentle site-wide snowfall. Sits under the nav and modals, never blocks
 * taps. Can be switched off from the festive dock, and a "blizzard" event
 * adds a short, heavy flurry on top.
 */
export default function Snowfall() {
  const on = useSnowOn();
  const [flakes, setFlakes] = useState<Flake[]>([]);
  const [storm, setStorm] = useState<Flake[]>([]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const count = window.innerWidth < 640 ? 22 : 40;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFlakes(makeFlakes(count));

    let timer: ReturnType<typeof setTimeout> | undefined;
    const onBlizzard = () => {
      setStorm(makeFlakes(window.innerWidth < 640 ? 70 : 140, true));
      clearTimeout(timer);
      timer = setTimeout(() => setStorm([]), 6500);
    };
    window.addEventListener("verve-blizzard", onBlizzard);
    return () => {
      window.removeEventListener("verve-blizzard", onBlizzard);
      clearTimeout(timer);
    };
  }, []);

  const all = [...(on ? flakes : []), ...storm];
  if (!all.length) return null;

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
    >
      {all.map((f, i) => (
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
