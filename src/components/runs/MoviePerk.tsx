import { Clapperboard, Ticket } from "lucide-react";
import type { Run } from "@/lib/types";
import { PERK_MOVIE, hasMoviePerk } from "@/lib/perks";

type Variant = "compact" | "card" | "banner";

// Gold "free movie tickets" perk for runs that have it. Renders nothing for
// every other run, so callers can drop it in unconditionally.
export default function MoviePerk({
  run,
  variant = "card",
}: {
  run: Run;
  variant?: Variant;
}) {
  if (!hasMoviePerk(run.id)) return null;

  if (variant === "compact") {
    return (
      <div className="flex items-center gap-2 border-t-2 border-amber-400 bg-gradient-to-r from-amber-400 to-amber-300 px-4 py-2.5 text-ink">
        <Clapperboard className="h-4 w-4 shrink-0" />
        <span className="text-xs font-extrabold uppercase leading-tight tracking-wide">
          Free tickets to {PERK_MOVIE}
          <span className="font-bold normal-case tracking-normal text-ink/70">
            {" "}
            · top 2 runners win 2 each
          </span>
        </span>
      </div>
    );
  }

  const big = variant === "banner";
  return (
    <div
      className={`relative overflow-hidden rounded-2xl border-2 border-amber-400 bg-gradient-to-br from-amber-300 via-amber-400 to-amber-500 text-ink shadow-lg shadow-amber-400/30 ${
        big ? "p-4 sm:p-5" : "p-3.5"
      }`}
    >
      <Ticket className="pointer-events-none absolute -right-3 -top-3 h-20 w-20 rotate-12 text-ink/10" />
      <span className="flex w-fit items-center gap-1.5 rounded-full bg-ink px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide text-amber-300">
        <Clapperboard className="h-3.5 w-3.5" /> Movie night on us
      </span>
      <p
        className={`mt-2 font-display leading-[0.95] tracking-wide ${
          big ? "text-3xl sm:text-4xl" : "text-2xl"
        }`}
      >
        Free tickets to {PERK_MOVIE}
      </p>
      <p className="mt-1.5 text-sm font-bold leading-snug text-ink/80">
        Top 2 runners each win 2 tickets. That&apos;s 4 seats, straight to the
        fastest.
      </p>
    </div>
  );
}
