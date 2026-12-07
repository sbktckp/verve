import { clsx } from "clsx";
import { CHRISTMAS } from "@/lib/festive";
import HollySprig from "./HollySprig";

/**
 * Small uppercase section label. In the festive season it turns Christmas
 * red and gets a holly sprig; `onDark` keeps it readable on ink/red bands.
 */
export default function Kicker({
  children,
  className,
  onDark = false,
}: {
  children: React.ReactNode;
  className?: string;
  onDark?: boolean;
}) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest",
        onDark ? (CHRISTMAS ? "text-gold" : "text-cream/60") : CHRISTMAS ? "text-xmas" : "text-brick",
        className
      )}
    >
      {CHRISTMAS && <HollySprig className="-ml-0.5 h-4 w-6 shrink-0" />}
      {children}
    </span>
  );
}
