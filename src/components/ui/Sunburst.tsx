"use client";

import { motion } from "framer-motion";
import { clsx } from "clsx";

/**
 * Math.cos/Math.sin can differ in their last bit between the Node.js SSR
 * pass and the browser's JS engine, which turns into mismatched `points`
 * strings and a hydration warning. Rounding pins both renders to the same
 * text.
 */
function round3(n: number): number {
  return Math.round(n * 1000) / 1000;
}

type SunburstProps = {
  className?: string;
  spikes?: number;
  spin?: boolean;
  /** stroke-only ring in the center instead of a filled dot */
  hollow?: boolean;
};

/**
 * The sunburst medallion from the Verve mark. Reused as a loading spinner,
 * section divider, and badge/ticket ornament — always drawn from the same
 * path generator so every instance stays visually identical.
 */
export default function Sunburst({
  className,
  spikes = 16,
  spin = false,
  hollow = false,
}: SunburstProps) {
  const outerR = 48;
  const longR = 40;
  const shortR = 30;
  const innerR = 14;
  const cx = 50;
  const cy = 50;

  const points: string[] = [];
  const step = (Math.PI * 2) / spikes;
  for (let i = 0; i < spikes; i++) {
    const tipAngle = i * step - Math.PI / 2;
    const tipR = i % 2 === 0 ? outerR : longR;
    const baseR = shortR;
    const baseSpread = step * 0.32;

    const tipX = round3(cx + tipR * Math.cos(tipAngle));
    const tipY = round3(cy + tipR * Math.sin(tipAngle));
    const b1X = round3(cx + baseR * Math.cos(tipAngle - baseSpread));
    const b1Y = round3(cy + baseR * Math.sin(tipAngle - baseSpread));
    const b2X = round3(cx + baseR * Math.cos(tipAngle + baseSpread));
    const b2Y = round3(cy + baseR * Math.sin(tipAngle + baseSpread));

    points.push(`${b1X},${b1Y} ${tipX},${tipY} ${b2X},${b2Y}`);
  }

  const Wrapper = spin ? motion.svg : "svg";
  const spinProps = spin
    ? {
        animate: { rotate: 360 },
        transition: { duration: 6, repeat: Infinity, ease: "linear" as const },
      }
    : {};

  return (
    <Wrapper
      viewBox="0 0 100 100"
      className={clsx("overflow-visible", className)}
      {...spinProps}
    >
      {points.map((pts, i) => (
        <polygon key={i} points={pts} fill="currentColor" />
      ))}
      {hollow ? (
        <circle
          cx={cx}
          cy={cy}
          r={(innerR + shortR) / 2}
          fill="none"
          stroke="currentColor"
          strokeWidth={shortR - innerR}
        />
      ) : (
        <circle cx={cx} cy={cy} r={innerR} fill="currentColor" />
      )}
    </Wrapper>
  );
}
