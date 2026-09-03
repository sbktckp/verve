import { clsx } from "clsx";
import Sunburst from "./Sunburst";

/** A sunburst-centered rule, used to break up sections. */
export default function SunDivider({ className }: { className?: string }) {
  return (
    <div className={clsx("flex items-center gap-4", className)} aria-hidden="true">
      <div className="h-px flex-1 bg-current opacity-20" />
      <Sunburst className="h-6 w-6 shrink-0 text-brick" spikes={12} />
      <div className="h-px flex-1 bg-current opacity-20" />
    </div>
  );
}
