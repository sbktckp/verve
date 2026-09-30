import { Clapperboard } from "lucide-react";
import type { Run } from "@/lib/types";
import { PERK_MOVIE, PERK_POSTER, hasMoviePerk } from "@/lib/perks";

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
      <div className="flex items-center gap-3 border-t-2 border-amber-400 bg-gradient-to-r from-amber-400 to-amber-300 px-4 py-2.5 text-ink">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={PERK_POSTER}
          alt=""
          className="h-11 w-9 shrink-0 rounded object-cover object-top shadow-md"
        />
        <span className="text-xs font-extrabold uppercase leading-tight tracking-wide">
          Free tickets to {PERK_MOVIE}
          <span className="block font-bold normal-case tracking-normal text-ink/70">
            Top 2 runners win 2 each
          </span>
        </span>
      </div>
    );
  }

  const big = variant === "banner";
  return (
    <div className="relative overflow-hidden rounded-2xl border-2 border-amber-400 bg-ink text-cream shadow-lg shadow-amber-400/30">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={PERK_POSTER}
        alt=""
        className="absolute inset-0 h-full w-full object-cover object-[50%_18%]"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/30" />
      <div className={`relative ${big ? "p-4 sm:p-6" : "p-3.5"}`}>
        <span className="flex w-fit items-center gap-1.5 rounded-full bg-amber-400 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide text-ink">
          <Clapperboard className="h-3.5 w-3.5" /> Movie night on us
        </span>
        <p
          className={`mt-2 max-w-[20ch] font-display leading-[0.95] tracking-wide text-amber-300 ${
            big ? "text-3xl sm:text-5xl" : "text-2xl"
          }`}
        >
          Free tickets to {PERK_MOVIE}
        </p>
        <p className="mt-2 max-w-[34ch] text-sm font-bold leading-snug text-cream/90">
          Top 2 runners on the leaderboard each win 2 tickets. That&apos;s 4
          seats up for grabs.
        </p>
        {big && (
          <p className="mt-2 text-[11px] font-bold uppercase tracking-widest text-amber-300/80">
            In cinemas 2 Oct · same day as the run
          </p>
        )}
      </div>
    </div>
  );
}
