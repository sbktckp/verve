// Single source of truth for every pace / time / ranking calculation.
//
// Conventions (so numbers agree everywhere):
//  - Time is carried as whole seconds; distance in km.
//  - Pace is seconds per km, and is ALWAYS distance-weighted when averaging
//    (total seconds / total km), never a mean of per-run paces.
//  - Pace is rounded to whole seconds once, at formatting time, before it is
//    split into minutes:seconds, so "5:60" can never appear.

export function paceSecPerKm(totalSec: number, distanceKm: number): number | null {
  if (!(totalSec > 0) || !(distanceKm > 0)) return null;
  return totalSec / distanceKm;
}

/** Distance-weighted average pace over many runs. */
export function averagePaceSecPerKm(
  runs: { seconds: number; km: number }[]
): number | null {
  let sec = 0;
  let km = 0;
  for (const r of runs) {
    if (r.seconds > 0 && r.km > 0) {
      sec += r.seconds;
      km += r.km;
    }
  }
  return paceSecPerKm(sec, km);
}

/** 326.3 -> "5:26". null -> "-". */
export function formatPace(secPerKm: number | null): string {
  if (secPerKm === null || !Number.isFinite(secPerKm) || secPerKm <= 0) return "-";
  const total = Math.round(secPerKm);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

/** 1648 -> "27:28"; 3723 -> "1:02:03". */
export function formatDuration(totalSec: number): string {
  const t = Math.max(0, Math.round(totalSec));
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = t % 60;
  const pad = (n: number) => n.toString().padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

/** 1648 -> "27m 28s"; 3723 -> "1h 02m 03s". */
export function formatDurationLong(totalSec: number): string {
  const t = Math.max(0, Math.round(totalSec));
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = t % 60;
  const pad = (n: number) => n.toString().padStart(2, "0");
  return h > 0 ? `${h}h ${pad(m)}m ${pad(s)}s` : `${m}m ${pad(s)}s`;
}

/** Compact total for stat tiles: "1h 05m" / "27m". */
export function formatTotalTime(totalSec: number): string {
  const totalMin = Math.round(Math.max(0, totalSec) / 60);
  return totalMin >= 60
    ? `${Math.floor(totalMin / 60)}h ${(totalMin % 60).toString().padStart(2, "0")}m`
    : `${totalMin}m`;
}

/** Distance for display: at most 2 decimals, no trailing zeros (5.05, 10, 4.5). */
export function formatKm(km: number): string {
  return (Math.round(km * 100) / 100).toString();
}

/**
 * Parses a colon-format duration into whole seconds: "27:28" (mm:ss) or
 * "1:02:03" (h:mm:ss). Anything else, including a bare number, is rejected on
 * purpose (ambiguous: minutes? decimal minutes?).
 */
export function parseDuration(input: string): number | null {
  const str = input.trim().toLowerCase();
  if (!str) return null;

  const colon = str.match(/^(?:(\d+):)?(\d{1,3}):(\d{1,2}(?:\.\d+)?)$/);
  if (colon) {
    const h = Number(colon[1] ?? 0);
    const m = Number(colon[2]);
    const s = Number(colon[3]);
    if (s >= 60 || (colon[1] !== undefined && m >= 60)) return null;
    return Math.round(h * 3600 + m * 60 + s);
  }

  return null;
}

// ── Ranking ────────────────────────────────────────────────────────────────

const kmKey = (km: number) => Math.round(km * 100); // Strava precision: 0.01 km
const paceKey = (p: number | null) =>
  p === null ? Infinity : Math.round(p * 100) / 100; // 0.01 s/km

/**
 * Overall order: more distance first; equal distance is settled by the faster
 * average pace; runners without a timed pace sort after those with one.
 * Returns <0 if a ranks ahead of b, 0 if they are genuinely tied.
 */
export function compareOverall(
  a: { totalKm: number; paceSecPerKm: number | null },
  b: { totalKm: number; paceSecPerKm: number | null }
): number {
  const km = kmKey(b.totalKm) - kmKey(a.totalKm);
  if (km !== 0) return km;
  const pa = paceKey(a.paceSecPerKm);
  const pb = paceKey(b.paceSecPerKm);
  if (pa === pb) return 0;
  return pa < pb ? -1 : 1;
}

/**
 * Sorts and assigns competition ranks ("1224"): tied entries share a rank and
 * the next rank skips accordingly. Ties keep a stable, readable order via
 * `tieBreak` (display order only; it never changes the rank).
 */
export function rankEntries<T>(
  items: T[],
  compare: (a: T, b: T) => number,
  tieBreak: (a: T, b: T) => number = () => 0
): { item: T; rank: number }[] {
  const sorted = [...items].sort((a, b) => compare(a, b) || tieBreak(a, b));
  const out: { item: T; rank: number }[] = [];
  sorted.forEach((item, i) => {
    const prev = out[i - 1];
    out.push({
      item,
      rank: prev && compare(prev.item, item) === 0 ? prev.rank : i + 1,
    });
  });
  return out;
}

/** Same-distance race order: faster pace (time/distance) first. */
export function compareRacePace(
  a: { elapsedSeconds: number; distanceKm: number },
  b: { elapsedSeconds: number; distanceKm: number }
): number {
  const pa = paceKey(a.elapsedSeconds / a.distanceKm);
  const pb = paceKey(b.elapsedSeconds / b.distanceKm);
  return pa === pb ? 0 : pa < pb ? -1 : 1;
}

export function ordinal(n: number): string {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  const suffix = ({ 1: "st", 2: "nd", 3: "rd" } as Record<number, string>)[n % 10] ?? "th";
  return `${n}${suffix}`;
}
