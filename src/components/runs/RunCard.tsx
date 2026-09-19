import Link from "next/link";
import { MapPin, Users, Zap } from "lucide-react";
import type { Run } from "@/lib/types";
import { formatRunDate } from "@/lib/format";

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
  const isFull = spotsLeft <= 0;
  const closed = run.registrationClosed;

  return (
    <Link
      href={`/runs/${run.id}`}
      className="group block overflow-hidden rounded-2xl border border-ink/10 bg-white/50 transition-shadow hover:shadow-lg hover:shadow-ink/5"
    >
      <div
        className={`relative flex h-32 items-end overflow-hidden p-4 ${
          run.image.startsWith("/")
            ? ""
            : `bg-gradient-to-br ${imageGradients[run.image] ?? imageGradients.sunrise}`
        }`}
      >
        {run.image.startsWith("/") && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={run.image}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" />
          </>
        )}
        <span className="relative rounded-full bg-cream/90 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-ink">
          {run.distanceKm} km
        </span>
        {run.feeInr === 0 ? (
          <span className="ml-auto rounded-full bg-ink/80 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-cream">
            Free
          </span>
        ) : (
          <span className="ml-auto rounded-full bg-ink/80 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-cream">
            ₹{run.feeInr}
          </span>
        )}
      </div>

      <div className="p-4">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-display text-2xl leading-none tracking-wide text-ink">
            {run.title}
          </h3>
        </div>

        <p className="mt-1.5 text-sm font-medium text-brick">
          {formatRunDate(run.date)} · {run.time}
        </p>

        <div className="mt-3 space-y-1.5 text-sm text-ink/70">
          <div className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{run.location}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Zap className="h-3.5 w-3.5 shrink-0" />
            <span>{run.pace} pace</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 shrink-0" />
            <span className={closed || isFull ? "font-semibold text-brick" : ""}>
              {closed ? "Completed" : isFull ? "Full" : spotsLeft <= 5 ? "Few spots left" : "Filling fast"}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
