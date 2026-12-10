"use client";

import { isPoster } from "@/lib/posters";
import { ticketsLeft } from "@/lib/spots";
import Crackers from "./Crackers";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Calendar, MapPin } from "lucide-react";
import type { Run } from "@/lib/types";
import { runDateLabel } from "@/lib/format";
import { CHRISTMAS_PERKS } from "@/lib/christmasRun";
import XmasRunArt from "./XmasRunArt";
import { OpensClock, SpotsMeter } from "./ChristmasRunPanel";

/** Featured card for the Christmas run: art, opening clock, duo price, seats, perks. */
export default function ChristmasFeaturedCard({ run }: { run: Run }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const opensAt = run.registrationOpensAt ? new Date(run.registrationOpensAt).getTime() : null;
  const notOpen = opensAt !== null && (now === null || now < opensAt);
  // once the run has its poster, the poster is the art (like every other run)
  const poster = isPoster(run.image) ? run.image : null;
  const soldOut = !notOpen && ticketsLeft(run) === 0;

  return (
    <Link
      href={`/runs/${run.id}`}
      className="group relative col-span-full block transition-transform duration-300 hover:-translate-y-1 active:scale-[0.995]"
    >
      <div className="absolute -inset-1.5 rounded-[30px] bg-gradient-to-r from-gold via-brick to-pine opacity-50 blur-lg transition-opacity group-hover:opacity-70" />
      <div className="relative grid overflow-hidden rounded-3xl border-2 border-gold bg-ink text-cream shadow-2xl lg:grid-cols-[1.2fr_1fr]">
        <span className="snowcap" />
        {poster ? (
          <div className="relative aspect-[1200/630] lg:aspect-auto lg:min-h-[320px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={poster}
              alt={run.title}
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
          </div>
        ) : (
        <div className="relative min-h-56 lg:min-h-[320px]">
          <XmasRunArt dense className="transition-transform duration-700 ease-out group-hover:scale-105" />
          {/* text sits in the clear sky above the tree line */}
          <div className="relative flex h-full flex-col p-6 pb-24 sm:p-8 sm:pb-28">
            <div className="flex flex-wrap gap-1.5">
              <span className="rounded-full bg-gold px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide text-ink shadow-md shadow-ink/20">
                🎄 Festive special
              </span>
              <span className="rounded-full bg-cream/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-cream ring-1 ring-cream/25 backdrop-blur-sm">
                Duo ticket · 2 runners
              </span>
            </div>
            <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.3em] text-cream/60">
              Verve&apos;s festive run
            </p>
            <h2 className="text-shimmer mt-1 font-display text-5xl leading-none tracking-tight text-cream drop-shadow-[0_4px_14px_rgb(0_0_0/0.35)] sm:text-6xl">
              {run.title}
            </h2>
            <p className="mt-2 max-w-xs text-sm leading-snug text-cream/80">
              A quick 5K with your +1. One ticket covers you both. 8:30 AM, Campus 25.
            </p>
          </div>
        </div>
        )}

        <div className="relative flex flex-col justify-center gap-3 p-5 sm:p-6">
          {soldOut && <Crackers className="absolute inset-0 opacity-70" />}
          {poster && (
            <h2 className="font-display text-4xl leading-[0.95] tracking-tight sm:text-5xl">
              {run.title}
            </h2>
          )}
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-gold" />
            </span>
            <span className="text-[11px] font-bold uppercase tracking-widest text-gold">
              {notOpen ? "Registrations open tonight · 12:00 AM" : soldOut ? "Sold out" : run.earlyBird ? "Early bird live" : "Registrations open"}
            </span>
          </div>

          {notOpen && run.registrationOpensAt && (
            <OpensClock opensAt={run.registrationOpensAt} compact />
          )}

          <div>
            <p className="flex items-baseline gap-2">
              <span className="font-display text-5xl tracking-wide text-gold">₹{run.feeInr}</span>
              <span className="text-sm font-bold text-cream/70">for two</span>
            </p>
            {!soldOut && (run.earlyBird || notOpen) && (
              <p className="text-xs font-semibold text-cream/70">
                Early bird for the first 25 duo tickets, then the price goes up.
              </p>
            )}
          </div>

          <SpotsMeter run={run} dark />

          <div className="flex flex-wrap gap-1.5">
            {CHRISTMAS_PERKS.map((p) => (
              <span
                key={p.title}
                className="rounded-full bg-cream/10 px-2.5 py-1 text-[11px] font-semibold text-cream ring-1 ring-cream/15"
              >
                {p.emoji} {p.title}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-cream/60">
            <span className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-gold" /> {runDateLabel(run, true)}
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-gold" /> {run.location}
            </span>
          </div>

          <span className="flex w-fit items-center gap-2 rounded-full bg-gold px-6 py-3 text-sm font-extrabold uppercase tracking-wide text-ink shadow-lg shadow-gold/30 transition-all group-hover:gap-3">
            {notOpen ? "Get ready" : soldOut ? "Sold out · see the run" : "Grab your duo spot"} <ArrowRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}
