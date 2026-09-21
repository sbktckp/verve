import { Trophy } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import type { RunResult } from "@/lib/types";

function formatTime(totalSec: number) {
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return h > 0
    ? `${h}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`
    : `${m}:${s.toString().padStart(2, "0")}`;
}

function formatPace(totalSec: number, distanceKm: number) {
  const perKm = totalSec / distanceKm;
  const min = Math.floor(perKm / 60);
  const sec = Math.round(perKm % 60);
  return sec === 60
    ? `${min + 1}:00`
    : `${min}:${sec.toString().padStart(2, "0")}`;
}

export default function RunLeaderboard({ results }: { results: RunResult[] }) {
  const finishers = results
    .filter((r) => r.elapsedSeconds !== null)
    .sort(
      (a, b) =>
        (a.elapsedSeconds as number) / a.distanceKm -
        (b.elapsedSeconds as number) / b.distanceKm
    );
  const turfOnly = results
    .filter((r) => r.elapsedSeconds === null)
    .sort((a, b) => a.name.localeCompare(b.name));

  if (results.length === 0) return null;

  return (
    <section className="mt-10">
      <h2 className="flex items-center gap-2 font-display text-2xl tracking-wide text-ink">
        <Trophy className="h-5 w-5 text-brick" /> Leaderboard
      </h2>

      <div className="mt-3 overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-sm">
        {finishers.length === 0 ? (
          <p className="p-6 text-sm text-ink/50">No finishers yet.</p>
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
                {finishers.map((r, i) => (
                  <tr key={r.id} className="border-b border-ink/5 last:border-0">
                    <td className="whitespace-nowrap px-5 py-3 font-bold text-brick">
                      {i + 1}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 font-medium text-ink">
                      <span className="flex items-center gap-2.5">
                        <Avatar
                          name={r.name}
                          src={r.avatarUrl}
                          className="h-7 w-7 text-[10px]"
                        />
                        {r.name}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-ink/70">
                      {formatTime(r.elapsedSeconds as number)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 font-semibold text-ink">
                      {formatPace(r.elapsedSeconds as number, r.distanceKm)}/km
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
