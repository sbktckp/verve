"use client";

import { clsx } from "clsx";
import Sunburst from "@/components/ui/Sunburst";
import Avatar from "@/components/ui/Avatar";
import { useAuth } from "@/lib/store";
import type { LeaderboardEntry } from "@/lib/types";
import { compareOverall, formatPace, rankEntries } from "@/lib/stats";
import { CHRISTMAS } from "@/lib/festive";

// Festive podium: Santa leads the sleigh, then the reindeer and the snowman.
const XMAS_RANK: Record<number, { icon: string; tag: string }> = {
  1: { icon: "🎅", tag: "Top of the nice list" },
  2: { icon: "🦌", tag: "Lead reindeer" },
  3: { icon: "⛄", tag: "Frosty finisher" },
};

const RANK_ACCENT: Record<number, string> = {
  1: "text-brick",
  2: "text-ink/70",
  3: "text-ink/50",
};

export default function LeaderboardList({
  entries,
}: {
  entries: LeaderboardEntry[];
}) {
  const { user } = useAuth();
  // Distance first; equal distance is settled by faster average pace. Exact
  // ties share a rank (display order within a tie: more runs, then name).
  const ranked = rankEntries(
    entries,
    compareOverall,
    (a, b) => b.runsAttended - a.runsAttended || a.name.localeCompare(b.name)
  );

  if (ranked.length === 0) {
    return (
      <p className="text-center text-sm text-ink/50">
        No mileage logged yet, lowkey empty in here - connect Strava from
        your profile to show up.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {ranked.map(({ item: entry, rank }) => {
        const displayName = entry.isYou && user ? user.name : entry.name;
        const xr = CHRISTMAS ? XMAS_RANK[rank] : undefined;
        return (
          <div
            key={entry.id}
            className={clsx(
              "flex items-center gap-3 rounded-2xl border p-3.5 transition-transform duration-300",
              CHRISTMAS && "hover:-translate-y-0.5 hover:rotate-[-0.3deg]",
              entry.isYou
                ? CHRISTMAS
                  ? "border-xmas/40 bg-xmas/5"
                  : "border-brick/30 bg-brick/5"
                : xr && rank === 1
                  ? "border-2 border-ink bg-cream shadow-[4px_4px_0_0_var(--color-xmas)]"
                  : "border-ink/10 bg-white/60"
            )}
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center">
              {xr ? (
                <span className="gift-wobble text-2xl" aria-label={`Rank ${rank}`}>
                  {xr.icon}
                </span>
              ) : rank === 1 ? (
                <Sunburst spikes={12} className="h-6 w-6 text-brick" />
              ) : (
                <span
                  className={clsx(
                    "font-display text-lg",
                    RANK_ACCENT[rank] ?? "text-ink/40"
                  )}
                >
                  {rank}
                </span>
              )}
            </div>

            <Avatar
              name={displayName}
              src={entry.isYou && user?.avatarUrl ? user.avatarUrl : entry.avatarUrl}
              className="h-10 w-10"
            />

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-ink">
                {displayName}
                {entry.isYou && (
                  <span className={clsx("ml-1.5 text-xs font-normal", CHRISTMAS ? "text-xmas" : "text-brick")}>(you)</span>
                )}
              </p>
              {xr && (
                <p className="text-[10px] font-bold uppercase tracking-widest text-xmas">{xr.tag}</p>
              )}
              <p className="text-xs text-ink/45">
                {entry.runsAttended} runs
                {entry.paceSecPerKm !== null &&
                  ` · ${formatPace(entry.paceSecPerKm)}/km avg`}
              </p>
            </div>

            <p className="shrink-0 font-display text-lg text-ink">
              {(Math.round(entry.totalKm * 100) / 100).toFixed(2)}
              <span className="ml-1 text-xs font-sans font-normal text-ink/45">km</span>
            </p>
          </div>
        );
      })}
    </div>
  );
}
