"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, animate } from "framer-motion";

/**
 * Animates a numeric prefix inside an otherwise-static string (e.g. "900+",
 * "4x") from 0 up to its target once scrolled into view. Falls back to the
 * plain string immediately if it can't find a leading number.
 */
export default function CountUp({
  value,
  duration = 1.4,
  className,
}: {
  value: string;
  duration?: number;
  className?: string;
}) {
  const match = value.match(/^(\d+)(.*)$/);
  const target = match ? parseInt(match[1], 10) : null;
  const suffix = match ? match[2] : "";

  const ref = useRef<HTMLParagraphElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const [display, setDisplay] = useState(target === null ? value : "0");

  useEffect(() => {
    if (target === null || !inView) return;
    const controls = animate(0, target, {
      duration,
      ease: "easeOut",
      onUpdate: (v) => setDisplay(Math.round(v).toString()),
    });
    return () => controls.stop();
  }, [inView, target, duration]);

  return (
    <p ref={ref} className={className}>
      {display}
      {suffix}
    </p>
  );
}
