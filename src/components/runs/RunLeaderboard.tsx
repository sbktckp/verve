"use client";

import { useState } from "react";
import { Ticket, Trophy } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import type { RunResult } from "@/lib/types";
import { PERK_MOVIE, PERK_WINNERS } from "@/lib/perks";
import {
  compareRacePace,
  formatDuration,
  formatPace,
  paceSecPerKm,
  rankEntries,
} from "@/lib/stats";

// Multi-distance runs (Verve Field Day) share one leaderboard, split by the
// distance each runner chose. Other runs have a single distance and no tabs.
const DISTANCE_TABS = [3, 5, 7];

export default function RunLeaderboard({
  runId,
  results,
  multiDistance,
  distanceKm,
}: {
  runId: string;
  results: RunResult[];
  multiDistance: boolean;
  distanceKm: number;
}) {
  const isMultiDistance = multiDistance;
  const [tab, setTab] = useState(3);
  const inTab = (r: RunResult) => !isMultiDistance || r.distanceKm === tab;

  // Fastest pace first (same distance per tab, so also fastest time);
  // identical times share a rank.
  const finishers = rankEntries(
    results.filter((r) => r.elapsedSeconds !== null && inTab(r)),
    (a, b) =>
      compareRacePace(
        { elapsedSeconds: a.elapsedSeconds as number, distanceKm: a.distanceKm },
        { elapsedSeconds: b.elapsedSeconds as number, distanceKm: b.distanceKm }
      ),
    (a, b) => a.name.localeCompare(b.name)
  );
  const winners = PERK_WINNERS[runId] ?? {};
  const turfOnly = results
    .filter((r) => r.elapsedSeconds === null && inTab(r))
    .sort((a, b) => a.name.localeCompare(b.name));

  if (results.length === 0) return null;

  return (
    <section className="mt-10">
      <h2 className="flex items-center gap-2 font-display text-2xl tracking-wide text-ink">
        <Trophy className="h-5 w-5 text-brick" /> Leaderboard
        {!isMultiDistance && distanceKm > 0 && (
          <span className="text-base text-ink/50">· {distanceKm} km run</span>
        )}
      </h2>

      {isMultiDistance && (
        <div
          role="tablist"
          aria-label="Leaderboard distance"
          className="mt-3 grid grid-cols-3 gap-2"
        >
          {DISTANCE_TABS.map((km) => (
            <button
              key={km}
              type="button"
              role="tab"
              aria-selected={tab === km}
              onClick={() => setTab(km)}
              className={`rounded-full border py-2 text-sm font-semibold transition-colors ${
                tab === km
                  ? "border-brick bg-brick text-cream"
                  : "border-ink/15 bg-white text-ink/70"
              }`}
            >
              {km} km
            </button>
          ))}
        </div>
      )}

      <div className="mt-3 overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-sm">
        {finishers.length === 0 ? (
          <p className="p-6 text-sm text-ink/50">No finishers yet{isMultiDistance ? ` at ${tab} km` : ""}, be the first fr.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-ink/10 text-xs uppercase tracking-wide text-ink/45">
                  <th className="px-5 py-3 font-semibold">Rank</th>
                  <th className="px-5 py-3 font-semibold">Name</th>
                  <th className="px-5 py-3 font-semibold">Time</th>
                  <th className="px-5 py-3 font-semibold">Pace</th>
                </tr>
              </thead>
              <tbody>
                {finishers.map(({ item: r, rank }) => (
                  <tr
                    key={r.id}
                    className={`border-b border-ink/5 last:border-0 ${
                      winners[r.id] ? "bg-brick/5" : ""
                    }`}
                  >
                    <td className="whitespace-nowrap px-5 py-3 font-bold text-brick">
                      {rank}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 font-medium text-ink">
                      <span className="flex items-center gap-2.5">
                        <Avatar
                          name={r.name}
                          src={r.avatarUrl}
                          className="h-7 w-7 text-[10px]"
                        />
                        <span className="flex flex-col">
                          {r.name}
                          {winners[r.id] && (
                            <span className="mt-0.5 flex items-center gap-1 text-[11px] font-semibold text-brick">
                              <Ticket className="h-3 w-3" />
                              {winners[r.id]} · free {PERK_MOVIE} tickets
                            </span>
                          )}
                        </span>
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-ink/70">
                      {formatDuration(r.elapsedSeconds as number)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 font-semibold text-ink">
                      {formatPace(
                        paceSecPerKm(r.elapsedSeconds as number, r.distanceKm)
                      )}
                      /km
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {turfOnly.length > 0 && (
        <details className="group mt-4 rounded-2xl border border-ink/10 bg-white/40 p-4">
          <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold text-ink [&::-webkit-details-marker]:hidden">
            Also at the turf ({turfOnly.length})
            <span className="text-xs font-normal text-ink/45 group-open:hidden">
              Show
            </span>
            <span className="hidden text-xs font-normal text-ink/45 group-open:inline">
              Hide
            </span>
          </summary>
          <ul className="mt-3 space-y-1.5 text-sm text-ink/70">
            {turfOnly.map((r) => (
              <li key={r.id} className="flex items-center gap-2.5">
                <Avatar
                  name={r.name}
                  src={r.avatarUrl}
                  className="h-7 w-7 text-[10px]"
                />
                {r.name}
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
