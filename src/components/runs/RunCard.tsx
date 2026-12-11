import { isPoster, isTitledPoster } from "@/lib/posters";
import Link from "next/link";
import { ArrowUpRight, MapPin, Users, Zap } from "lucide-react";
import type { Run } from "@/lib/types";
import { formatRunDate } from "@/lib/format";
import { DATE_TBA_LABEL } from "@/lib/format";
import MoviePerk from "@/components/runs/MoviePerk";
import XmasRunArt from "@/components/festive/XmasRunArt";
import { isChristmasRun } from "@/lib/christmasRun";
import { CHRISTMAS } from "@/lib/festive";
import { clsx } from "clsx";
import { ticketsLeft, ticketsTotal, tierTicketsLeft } from "@/lib/spots";

const imageGradients: Record<string, string> = {
  sunrise: "from-orange-400/70 via-brick to-brick-dark",
  night: "from-indigo-900 via-brick-dark to-ink",
  trail: "from-emerald-700/70 via-brick-dark to-ink",
  park: "from-lime-600/60 via-brick to-brick-dark",
  lake: "from-sky-700/60 via-brick-dark to-ink",
  quad: "from-amber-500/60 via-brick to-brick-dark",
};

export default function RunCard({ run }: { run: Run }) {
  const spotsLeft = run.spotsTotal - run.spotsTaken;
  const unit = run.pairOnly ? "duo tickets" : "spots";
  const xmas = isChristmasRun(run);
  const isFull = spotsLeft <= 0;
  const closed = run.registrationClosed;
  const notYetOpen =
    !!run.registrationOpensAt && new Date(run.registrationOpensAt) > new Date();
  const onSale = !!run.priceHike && !closed && !notYetOpen && !isFull;

  return (
    <Link
      href={`/runs/${run.id}`}
      className={clsx(
        "group relative block overflow-hidden rounded-2xl transition-all duration-300 ease-out hover:-translate-y-1.5 active:translate-y-0 active:scale-[0.99]",
        CHRISTMAS
          ? "border-2 border-ink bg-cream shadow-[5px_5px_0_0_var(--color-xmas)] hover:rotate-[-0.4deg] hover:shadow-[7px_7px_0_0_var(--color-xmas)]"
          : "border border-ink/10 bg-white/50 hover:border-brick/30 hover:shadow-xl hover:shadow-brick/10"
      )}
    >
      {CHRISTMAS && (
        <>
          {/* snow dripping off the top edge and a bow on the corner */}
          <span aria-hidden className="snowcap z-[3]" />
          <span
            aria-hidden
            className="pointer-events-none absolute left-2 top-1.5 z-[4] text-2xl drop-shadow transition-transform duration-500 group-hover:rotate-[-18deg] group-hover:scale-125"
          >
            🎀
          </span>
        </>
      )}
      <div
        className={`relative flex items-end overflow-hidden ${
          isTitledPoster(run.image) ? "aspect-[1200/630] p-3" : "h-32 p-4"
        } ${
          isPoster(run.image) || xmas
            ? ""
            : `bg-gradient-to-br ${imageGradients[run.image] ?? imageGradients.sunrise}`
        }`}
      >
        {xmas && !isPoster(run.image) && <XmasRunArt className="transition-transform duration-700 ease-out group-hover:scale-105" />}
        {!isPoster(run.image) && !xmas && (
          <div className="absolute inset-0 origin-center transition-transform duration-700 ease-out group-hover:scale-110 [background:inherit]" />
        )}
        {isPoster(run.image) && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={run.image}
              alt=""
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
            />
            {!isTitledPoster(run.image) && (
              <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" />
            )}
          </>
        )}
        {run.pairOnly && (
          <span className="relative mr-1.5 rounded-full bg-gold px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide text-ink">
            Duo ticket
          </span>
        )}
        {run.distanceKm > 0 && (
          <span className="relative rounded-full bg-cream/90 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-ink">
            {run.distanceKm} km
          </span>
        )}
        {run.feeInr === 0 ? (
          <span className="relative ml-auto flex items-center gap-1.5 rounded-full bg-amber-400 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide text-ink shadow-lg shadow-amber-400/40">
            {run.originalFeeInr ? (
              <span className="font-semibold text-ink/50 line-through decoration-brick decoration-2">
                ₹{run.originalFeeInr}
              </span>
            ) : null}
            Free
          </span>
        ) : onSale && run.priceHike ? (
          <span className="relative ml-auto flex items-center gap-1.5 rounded-full bg-amber-400 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide text-ink shadow-lg shadow-amber-400/40">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brick opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-brick" />
            </span>
            {run.earlyBird ? "Early bird" : run.secondWind ? "Second Wind" : "Now"} ₹{run.feeInr}
            {run.priceHike.regularFee > run.feeInr && (
              <span className="font-semibold text-ink/50 line-through">
                ₹{run.priceHike.regularFee}
              </span>
            )}
          </span>
        ) : run.uncapped && !closed && !notYetOpen && !isFull ? (
          <span className="relative ml-auto flex items-center gap-1.5 rounded-full bg-amber-400 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide text-ink shadow-lg shadow-amber-400/40">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brick opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-brick" />
            </span>
            Reopened ₹{run.feeInr}
          </span>
        ) : (
          <span className="ml-auto rounded-full bg-ink/80 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-cream">
            ₹{run.feeInr}
          </span>
        )}
      </div>

      <div className="p-4">
        <div className="flex items-baseline justify-between gap-2">
          <h3
            className={clsx(
              "font-display text-2xl leading-none tracking-wide text-ink transition-colors",
              CHRISTMAS ? "group-hover:text-xmas" : "group-hover:text-brick"
            )}
          >
            {run.title}
          </h3>
          <ArrowUpRight className="h-5 w-5 shrink-0 -translate-x-1 translate-y-1 text-brick opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100" />
        </div>

        <p className={clsx("mt-1.5 text-sm font-medium", CHRISTMAS ? "text-xmas" : "text-brick")}>
          {run.dateTba
            ? /announced soon/i.test(run.time)
              ? "Date & time announced soon"
              : `${DATE_TBA_LABEL} · ${run.time}`
            : `${formatRunDate(run.date)} · ${run.time}`}
        </p>
        {run.collaborator && (
          <p className="mt-0.5 text-xs font-semibold text-ink/60">
            In collaboration with {run.collaborator}
          </p>
        )}

        <div className="mt-3 space-y-1.5 text-sm text-ink/70">
          <div className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{run.location}</span>
          </div>
          {run.pace.toLowerCase() !== "tba" && (
            <div className="flex items-center gap-1.5">
              <Zap className="h-3.5 w-3.5 shrink-0" />
              <span>{run.pace} pace</span>
            </div>
          )}
          <div className="flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 shrink-0" />
            <span className={closed || isFull ? "font-semibold text-brick" : ""}>
              {closed
                ? "Completed"
                : notYetOpen
                ? run.uncapped
                  ? "Registration opens soon"
                  : `Opens soon · only ${ticketsTotal(run)} ${unit}`
                : isFull
                ? "Full, sorry bestie"
                : run.uncapped && run.feeInr === 0
                ? "Free, open to all"
                : run.uncapped
                ? "More spots opened, closing soon"
                : run.earlyBird && run.tierSpotsLeft != null
                ? `${ticketsLeft(run)} ${unit} left · ${tierTicketsLeft(run)} at ₹${run.feeInr}`
                : `${ticketsLeft(run)} of ${ticketsTotal(run)} ${unit} left`}
            </span>
          </div>
        </div>
      </div>
      {!closed && <MoviePerk run={run} variant="compact" />}
    </Link>
  );
}
