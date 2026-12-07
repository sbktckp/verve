import { clsx } from "clsx";

/** Six-armed snowflake icon, drop-in for the Sunburst in festive spots. */
export default function Snowflake({
  className,
  spin = false,
}: {
  className?: string;
  spin?: boolean;
}) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      className={clsx(spin && "animate-spin-slow", className)}
    >
      {[0, 60, 120].map((deg) => (
        <g key={deg} transform={`rotate(${deg} 12 12)`}>
          <line x1="12" y1="2" x2="12" y2="22" />
          <polyline points="9,4.5 12,7 15,4.5" />
          <polyline points="9,19.5 12,17 15,19.5" />
        </g>
      ))}
    </svg>
  );
}
