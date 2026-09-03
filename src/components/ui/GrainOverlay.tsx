import { clsx } from "clsx";

/** Subtle distressed-texture overlay — use once per hero-type section, not globally. */
export default function GrainOverlay({ className }: { className?: string }) {
  return <div className={clsx("grain-overlay", className)} aria-hidden="true" />;
}
