import { isPoster } from "@/lib/posters";
import Link from "next/link";
import { ArrowRight, Calendar, Clock, MapPin } from "lucide-react";
import type { Run } from "@/lib/types";
import { runDateLabel } from "@/lib/format";
import MoviePerk from "@/components/runs/MoviePerk";
import ChristmasFeaturedCard from "@/components/festive/ChristmasFeaturedCard";
import { isChristmasRun } from "@/lib/christmasRun";

// A run is featured while its early bird price is live: registration open,
// spots left, and a price hike genuinely coming.
export function isOnSale(run: Run): boolean {
  const notYetOpen =
    !!run.registrationOpensAt && new Date(run.registrationOpensAt) > new Date();
  return (
    run.feeInr > 0 &&
    (!!run.priceHike || run.uncapped) &&
    !run.registrationClosed &&
    !notYetOpen &&
    run.spotsTotal - run.spotsTaken > 0
  );
}

// The Christmas run is featured from the moment it's announced, so the
// "opens tonight" countdown gets the spotlight too.
export function isFeatured(run: Run): boolean {
  if (isChristmasRun(run)) {
    return !run.registrationClosed && run.spotsTotal - run.spotsTaken >= 2;
  }
  return isOnSale(run);
}

export default function FeaturedRunCard({ run }: { run: Run }) {
  if (isChristmasRun(run)) return <ChristmasFeaturedCard run={run} />;
  const hike = run.priceHike;
  const hasPoster = isPoster(run.image);

  return (
    <Link
      href={`/runs/${run.id}`}
      className="group relative col-span-full block transition-transform duration-300 hover:-translate-y-1 active:scale-[0.995]"
    >
      <div className="absolute -inset-1.5 animate-pulse rounded-[30px] bg-gradient-to-r from-amber-400 via-brick to-amber-400 opacity-50 blur-lg" />
      <div className="relative grid overflow-hidden rounded-3xl border-2 border-amber-400 bg-ink text-cream shadow-2xl lg:grid-cols-[1.35fr_1fr]">
        <div className="relative aspect-[1200/630] lg:aspect-auto lg:min-h-[340px]">
          {hasPoster ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={run.image}
              alt={run.title}
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-orange-400/70 via-brick to-brick-dark" />
          )}
        </div>

        <div className="flex flex-col justify-center gap-4 p-6 sm:p-8">
          <span className="flex w-fit items-center gap-2 rounded-full bg-brick px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-cream">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-300 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-300" />
            </span>
            {run.uncapped
              ? "Registrations reopened"
              : run.earlyBird
                ? "Early bird live"
                : run.secondWind
                  ? "Second Wind live"
                  : "Selling fast"}
          </span>

          <h2 className="font-display text-4xl leading-[0.95] tracking-tight sm:text-5xl">
            {run.title}
          </h2>

          <div className="space-y-1.5 text-sm text-cream/80">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 shrink-0 text-amber-300" />
              {runDateLabel(run, true)}
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 shrink-0 text-amber-300" />
              {run.time}
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-amber-300" />
              {run.location}
            </div>
          </div>

          <MoviePerk run={run} />

          <div>
            <div className="flex items-baseline gap-3">
              <span className="font-display text-5xl tracking-wide text-amber-300">
                ₹{run.feeInr}
              </span>
              {hike && hike.regularFee > run.feeInr && (
                <span className="text-xl font-semibold text-cream/50 line-through">
                  ₹{hike.regularFee}
                </span>
              )}
            </div>
            {hike && (
              <p className="mt-1 text-sm font-bold text-amber-300">
                Only {hike.spotsLeft} spot{hike.spotsLeft === 1 ? "" : "s"} left at this price
              </p>
            )}
            {run.uncapped && (
              <p className="mt-1 text-sm font-bold text-amber-300">
                You asked, we opened more spots. Closing soon.
              </p>
            )}
          </div>

          <span className="flex w-fit items-center gap-2 rounded-full bg-amber-400 px-6 py-3 text-sm font-extrabold uppercase tracking-wide text-ink shadow-lg shadow-amber-400/30 transition-all group-hover:gap-3">
            Grab your spot <ArrowRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}
