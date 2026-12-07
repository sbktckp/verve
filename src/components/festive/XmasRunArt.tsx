import { clsx } from "clsx";
import Snowflake from "./Snowflake";

// Hanging baubles: [left %, string length px, colour, size px, sway delay s]
const BAUBLES: [number, number, string, number, number][] = [
  [8, 26, "#e0b14a", 18, 0],
  [22, 46, "#c8102e", 22, 0.6],
  [38, 18, "#f0e4cc", 14, 1.2],
  [61, 38, "#e0b14a", 20, 0.3],
  [78, 22, "#c8102e", 16, 0.9],
  [92, 50, "#f0e4cc", 18, 1.5],
];

/**
 * Pure CSS/SVG Christmas artwork for the Christmas run: pine gradient, swaying
 * baubles, drifting flakes, a tree line and a snowbank. Fills its parent.
 */
export default function XmasRunArt({
  className,
  dense = false,
}: {
  className?: string;
  dense?: boolean;
}) {
  return (
    <div
      aria-hidden
      className={clsx(
        "pointer-events-none absolute inset-0 overflow-hidden bg-[radial-gradient(120%_90%_at_70%_0%,#2b7a4b_0%,var(--color-pine)_45%,var(--color-pine-dark)_100%)]",
        className
      )}
    >
      {/* warm glow */}
      <div className="absolute -right-10 -top-16 h-48 w-48 rounded-full bg-gold/25 blur-3xl" />
      <div className="absolute -bottom-16 -left-10 h-40 w-40 rounded-full bg-brick/40 blur-3xl" />

      {/* baubles on strings */}
      {BAUBLES.slice(0, dense ? 6 : 4).map(([left, len, color, size, delay], i) => (
        <div
          key={i}
          className="xmas-sway absolute top-0 flex flex-col items-center"
          style={{ left: `${left}%`, animationDelay: `${delay}s` }}
        >
          <span className="w-px bg-cream/40" style={{ height: len }} />
          <span
            className="rounded-full shadow-[inset_-3px_-4px_6px_rgb(0_0_0/0.25),0_4px_10px_rgb(0_0_0/0.3)]"
            style={{
              width: size,
              height: size,
              background: `radial-gradient(circle at 32% 30%, #fff8 0 12%, ${color} 40%)`,
            }}
          />
        </div>
      ))}

      {/* still flakes, each slowly turning */}
      <Snowflake spin className="absolute left-[14%] top-[55%] h-5 w-5 text-cream/30" />
      <Snowflake spin className="absolute left-[48%] top-[30%] h-3 w-3 text-cream/40" />
      <Snowflake spin className="absolute right-[12%] top-[48%] h-7 w-7 text-cream/20" />
      {dense && (
        <>
          <Snowflake spin className="absolute left-[30%] top-[70%] h-4 w-4 text-cream/25" />
          <Snowflake spin className="absolute right-[34%] top-[62%] h-3 w-3 text-cream/35" />
        </>
      )}

      {/* tree line + snowbank */}
      <svg
        className="absolute inset-x-0 bottom-0 h-[38%] w-full"
        viewBox="0 0 400 100"
        preserveAspectRatio="none"
      >
        <g fill="#0f2c1c" opacity="0.85">
          {[20, 70, 130, 200, 255, 320, 375].map((x, i) => {
            const h = 50 + ((i * 17) % 30);
            return (
              <polygon
                key={x}
                points={`${x - 18},${100 - 18} ${x},${100 - 18 - h} ${x + 18},${100 - 18}`}
              />
            );
          })}
        </g>
        <path
          d="M0 82 C 60 70, 110 92, 180 80 S 300 70, 400 84 L400 100 L0 100 Z"
          fill="#fffaf0"
        />
        <path
          d="M0 90 C 80 84, 150 98, 240 90 S 350 86, 400 92 L400 100 L0 100 Z"
          fill="#e9eef0"
        />
      </svg>
    </div>
  );
}
