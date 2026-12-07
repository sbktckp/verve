import { clsx } from "clsx";

/** Little Santa hat, meant to sit tilted on top of the logo mark. */
export default function SantaHat({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 64 48"
      className={clsx("pointer-events-none", className)}
    >
      <path d="M8 36 C 14 14, 34 2, 50 10 C 56 14, 58 22, 58 30 L 50 30 C 48 22, 40 18, 34 20 C 26 22, 20 30, 18 36 Z" fill="#c8102e" />
      <path d="M50 10 C 56 14, 58 22, 58 30 L 54 30 C 54 22, 52 16, 47 12 Z" fill="#8f0c22" />
      <rect x="4" y="32" width="38" height="11" rx="5.5" fill="#fffaf0" />
      <circle cx="56" cy="32" r="6.5" fill="#fffaf0" />
    </svg>
  );
}
