"use client";

import { clsx } from "clsx";
import Sunburst from "@/components/ui/Sunburst";
import Avatar from "@/components/ui/Avatar";
import { useAuth } from "@/lib/store";
import type { LeaderboardEntry } from "@/lib/types";

const RANK_ACCENT: Record<number, string> = {
  1: "text-brick",
  2: "text-ink/70",
  3: "text-ink/50",
};

function formatPace(secPerKm: number) {
  const min = Math.floor(secPerKm / 60);
  const sec = Math.round(secPerKm % 60);
  return sec === 60
    ? `${min + 1}:00`
    : `${min}:${sec.toString().padStart(2, "0")}`;
}

export default function LeaderboardList({
  entries,
}: {
  entries: LeaderboardEntry[];
}) {
  const { user } = useAuth();
  // Distance first; equal distance is settled by faster average pace.
  const sorted = [...entries].sort(
    (a, b) =>
      b.totalKm - a.totalKm ||
      (a.paceSecPerKm ?? Infinity) - (b.paceSecPerKm ?? Infinity)
  );

  if (sorted.length === 0) {
    return (
      <p className="text-center text-sm text-ink/50">
        No mileage logged yet - connect Strava from your profile to show up
        here.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {sorted.map((entry, i) => {
        const rank = i + 1;
        const displayName = entry.isYou && user ? user.name : entry.name;
        return (
          <div
            key={entry.id}
            className={clsx(
              "flex items-center gap-3 rounded-2xl border p-3.5",
              entry.isYou
                ? "border-brick/30 bg-brick/5"
                : "border-ink/10 bg-white/60"
            )}
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center">
              {rank === 1 ? (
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
                  <span className="ml-1.5 text-xs font-normal text-brick">(you)</span>
                )}
              </p>
              <p className="text-xs text-ink/45">
                {entry.runsAttended} runs
                {entry.paceSecPerKm !== null &&
                  ` · ${formatPace(entry.paceSecPerKm)}/km`}
              </p>
            </div>

            <p className="shrink-0 font-display text-lg text-ink">
              {entry.totalKm.toFixed(1)}
              <span className="ml-1 text-xs font-sans font-normal text-ink/45">km</span>
            </p>
          </div>
        );
      })}
    </div>
  );
}
