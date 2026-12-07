"use client";

import { useState } from "react";
import { clsx } from "clsx";
import { confettiFrom } from "@/lib/confetti";

const BAUBLES = ["#c8102e", "#e0b14a", "#c8102e", "#fffaf0", "#1f5c3a", "#c8102e", "#e0b14a"];

/**
 * A pine garland swag across the page with baubles hanging off it. Each
 * bauble is a button: tap it and it swings; tap the gold star in the middle
 * for a confetti pop. Used as a festive divider between sections.
 */
export default function Garland({ className, dark = false }: { className?: string; dark?: boolean }) {
  const [swinging, setSwinging] = useState<Record<number, number>>({});

  const swing = (i: number) =>
    setSwinging((s) => ({ ...s, [i]: (s[i] ?? 0) + 1 }));

  return (
    <div className={clsx("relative mx-auto h-24 w-full max-w-6xl select-none sm:h-28", className)}>
      <svg
        aria-hidden
        viewBox="0 0 1000 60"
        preserveAspectRatio="none"
        className="absolute inset-x-0 top-0 h-12 w-full"
      >
        {/* two droops of pine: a thick dark rope with lighter needles */}
        <path d="M0 6 Q 250 58 500 14 Q 750 58 1000 6" fill="none" stroke={dark ? "#0f2a1b" : "#163f29"} strokeWidth="14" strokeLinecap="round" />
        <path d="M0 6 Q 250 58 500 14 Q 750 58 1000 6" fill="none" stroke="#2f8f4e" strokeWidth="6" strokeDasharray="2 7" strokeLinecap="round" />
        <path d="M0 6 Q 250 58 500 14 Q 750 58 1000 6" fill="none" stroke="#1f5c3a" strokeWidth="9" strokeDasharray="1 5" strokeLinecap="round" opacity="0.9" />
      </svg>

      {/* bow at each end and a star in the middle */}
      <span aria-hidden className="absolute left-0 top-0 -translate-y-1/3 text-2xl sm:-translate-x-1/3">🎀</span>
      <span aria-hidden className="absolute right-0 top-0 -translate-y-1/3 text-2xl sm:translate-x-1/3">🎀</span>
      <button
        type="button"
        aria-label="Pop the star"
        onClick={(e) => confettiFrom(e.currentTarget, { count: 40, spread: 180 })}
        className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-2 text-2xl transition-transform hover:scale-125 active:scale-90"
      >
        <span className="twinkle inline-block">⭐</span>
      </button>

      {BAUBLES.map((c, i) => {
        // spread baubles along the two droops; their string length follows the curve
        const x = 7 + i * 14.3;
        const seg = (x % 50) / 50;
        const sag = 4 * seg * (1 - seg);
        const top = 4 + sag * 30;
        return (
          <button
            key={i}
            type="button"
            aria-label="Swing the bauble"
            onClick={() => swing(i)}
            className={clsx(
              "bauble absolute flex flex-col items-center",
              i % 2 === 1 && "hidden sm:flex",
              swinging[i] && "is-swinging"
            )}
            style={{ left: `${x}%`, top: `${top}px` }}
            onAnimationEnd={() => setSwinging((s) => ({ ...s, [i]: 0 }))}
          >
            <span className="h-4 w-px bg-ink/40" />
            <span className="h-1.5 w-2.5 rounded-sm bg-[#b5a37a]" />
            <span
              className="relative h-7 w-7 rounded-full shadow-[inset_-4px_-5px_8px_rgb(0_0_0/0.28),0_4px_10px_-3px_rgb(0_0_0/0.35)] sm:h-8 sm:w-8"
              style={{ background: c }}
            >
              <span className="absolute left-1.5 top-1.5 h-2 w-1.5 rotate-[30deg] rounded-full bg-white/70" />
              {i % 3 === 0 && (
                <span className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 bg-white/35" />
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
