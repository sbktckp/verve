import type {
  Announcement,
  AttendanceEntry,
  EventMeta,
  LeaderboardEntry,
  Run,
  StravaActivity,
} from "./types";
import { formatPace, paceSecPerKm } from "./stats";

// Row shapes as they come back from Supabase (snake_case) — kept minimal,
// only the columns each mapper actually reads.

export type PriceTier = {
  // fee applies while spots_taken is below this cumulative count
  upTo: number;
  fee: number;
  // A hike tier whose price must never be shown on the site: the UI only
  // hints that a hike is coming. reserve_seat still charges it.
  hidden?: boolean;
};

export type RunRow = {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  start_lat?: number | null;
  start_lng?: number | null;
  start_label?: string | null;
  end_lat?: number | null;
  end_lng?: number | null;
  end_label?: string | null;
  distance_km: number;
  fee_inr: number;
  original_fee_inr?: number | null;
  spots_total: number;
  spots_taken: number;
  description: string;
  pace: string;
  image: string;
  more_info_url: string | null;
  visible_to_email?: string | null;
  price_tiers?: PriceTier[] | null;
  registration_opens_at?: string | null;
  starts_at?: string | null;
  collaborator?: string | null;
  requires_details?: boolean | null;
  pair_only?: boolean | null;
  date_tba?: boolean | null;
};

// Ticket price steps up automatically as spots fill — e.g. early bird for
// the first 30, then normal, then last-minute. Falls back to the flat
// fee_inr for runs with no tiers set.
export function currentFee(row: RunRow): number {
  if (!row.price_tiers || row.price_tiers.length === 0) return row.fee_inr;
  const tier = row.price_tiers.find((t) => row.spots_taken < t.upTo);
  return tier ? tier.fee : row.price_tiers[row.price_tiers.length - 1].fee;
}

// How close the current price is to stepping up, so the UI can push
// urgency ("only 6 spots left at ₹99") instead of just showing a number.
// Null once there's no further hike coming (sold through every tier).
export function priceHikeInfo(
  row: RunRow
): { nextFee: number; regularFee: number; spotsLeft: number } | null {
  if (!row.price_tiers || row.price_tiers.length === 0) return null;
  const idx = row.price_tiers.findIndex((t) => row.spots_taken < t.upTo);
  if (idx === -1) return null;
  const currentTier = row.price_tiers[idx];
  const nextTier = row.price_tiers[idx + 1];
  if (!nextTier || nextTier.fee === currentTier.fee) return null;
  // Hidden tier prices never leave the server: report the current fee in
  // their place, so nothing downstream can render or leak the real number.
  const visible = row.price_tiers.filter((t) => !t.hidden).map((t) => t.fee);
  return {
    nextFee: nextTier.hidden ? currentTier.fee : nextTier.fee,
    // Highest visible tier is the "regular" price the sale is measured against.
    regularFee: Math.max(currentTier.fee, ...visible),
    spotsLeft: currentTier.upTo - row.spots_taken,
  };
}

// Seats left at the price currently on offer (e.g. "only 30 left at ₹129"),
// including the final tier where no further hike is coming. Never more than
// the run's overall remaining seats.
export function tierSpotsLeft(row: RunRow): number | null {
  if (!row.price_tiers || row.price_tiers.length === 0) return null;
  const tier = row.price_tiers.find((t) => row.spots_taken < t.upTo);
  if (!tier) return null;
  // Open-ended runs have no real seat count to show.
  if (isUncapped(row.spots_total)) return null;
  return Math.min(tier.upTo, row.spots_total) - row.spots_taken;
}

// A run with no real seat limit stores a very large spots_total (the database
// still needs a number). Anything at or above this is "uncapped", so the UI
// must never print a seat count for it.
export const UNCAPPED_FROM = 500;
export function isUncapped(spotsTotal: number): boolean {
  return spotsTotal >= UNCAPPED_FROM;
}

// True while the lowest price is the one on offer.
export function isEarlyBird(row: RunRow): boolean {
  if (!row.price_tiers || row.price_tiers.length < 2) return false;
  const fees = row.price_tiers.map((t) => t.fee);
  return currentFee(row) === Math.min(...fees) && Math.min(...fees) !== Math.max(...fees);
}

// True while the middle tier is live (e.g. ₹129 between ₹99 and ₹149).
export function isSecondWind(row: RunRow): boolean {
  if (!row.price_tiers || row.price_tiers.length < 3) return false;
  const idx = row.price_tiers.findIndex((t) => row.spots_taken < t.upTo);
  return idx > 0 && idx < row.price_tiers.length - 1;
}

// Registration and payment shut once the admin starts the run, or once its
// date (IST) is in the past, whichever comes first.
// Runs with a start time also close registration REG_CLOSE_AFTER_START_MS
// after it (Turf Social 2.0: 4 PM start, closes 6 PM) and leave "Upcoming"
// UPCOMING_GRACE_MS after it (7:30 PM).
export const REG_CLOSE_AFTER_START_MS = 2 * 60 * 60 * 1000;
export const UPCOMING_GRACE_MS = 3.5 * 60 * 60 * 1000;

// Still listed under Upcoming: before the grace window after starts_at, or
// (no start time) until the run's date ends in IST.
export function isUpcomingRun(
  date: string,
  startsAt: string | null | undefined
): boolean {
  if (startsAt)
    return Date.now() < new Date(startsAt).getTime() + UPCOMING_GRACE_MS;
  return (
    date >=
    new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" })
  );
}

export function isRegistrationClosed(
  date: string,
  startedAt: string | null | undefined,
  startsAt?: string | null
): boolean {
  // Runs with a scheduled start stay open until the 2-hour cutoff below, even
  // after the clock has been started; runs without one close on start.
  if (startedAt && !startsAt) return true;
  if (
    startsAt &&
    Date.now() >= new Date(startsAt).getTime() + REG_CLOSE_AFTER_START_MS
  )
    return true;
  const todayIst = new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Kolkata",
  });
  return date < todayIst;
}

export function mapRun(row: RunRow, startedAt?: string | null): Run {
  return {
    id: row.id,
    title: row.title,
    date: row.date,
    time: row.time,
    location: row.location,
    startLat: row.start_lat ?? null,
    startLng: row.start_lng ?? null,
    startLabel: row.start_label ?? null,
    endLat: row.end_lat ?? null,
    endLng: row.end_lng ?? null,
    endLabel: row.end_label ?? null,
    distanceKm: row.distance_km,
    feeInr: currentFee(row),
    originalFeeInr: row.original_fee_inr ?? null,
    priceHike: priceHikeInfo(row),
    tierSpotsLeft: tierSpotsLeft(row),
    earlyBird: isEarlyBird(row),
    secondWind: isSecondWind(row),
    spotsTotal: row.spots_total,
    uncapped: isUncapped(row.spots_total),
    registrationClosesAt: row.starts_at
      ? new Date(new Date(row.starts_at).getTime() + REG_CLOSE_AFTER_START_MS).toISOString()
      : null,
    spotsTaken: row.spots_taken,
    description: row.description,
    pace: row.pace,
    image: row.image,
    moreInfoUrl: row.more_info_url,
    registrationClosed: isRegistrationClosed(row.date, startedAt, row.starts_at),
    registrationOpensAt: row.registration_opens_at ?? null,
    startsAt: row.starts_at ?? null,
    collaborator: row.collaborator ?? null,
    requiresDetails: row.requires_details ?? false,
    pairOnly: row.pair_only ?? false,
    dateTba: row.date_tba ?? false,
  };
}

export type AnnouncementRow = {
  id: string;
  title: string;
  body: string;
  author: string;
  pinned: boolean;
  created_at: string;
  kind?: "standard" | "event" | null;
  meta?: EventMeta | null;
  slug?: string | null;
};

export function mapAnnouncement(row: AnnouncementRow): Announcement {
  return {
    id: row.id,
    title: row.title,
    body: row.body,
    date: row.created_at.slice(0, 10),
    author: row.author,
    pinned: row.pinned,
    kind: row.kind ?? "standard",
    meta: row.meta ?? null,
    slug: row.slug ?? null,
  };
}

export type LeaderboardRow = {
  user_id: string;
  name: string;
  total_km: number;
  runs_attended: number;
  avatar_url?: string | null;
  total_seconds?: number | null;
};

export function mapLeaderboardEntry(
  row: LeaderboardRow,
  currentUserId?: string
): LeaderboardEntry {
  return {
    id: row.user_id,
    name: row.name,
    initials: row.name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase(),
    totalKm: Number(row.total_km),
    runsAttended: row.runs_attended,
    paceSecPerKm: paceSecPerKm(
      Number(row.total_seconds ?? 0),
      Number(row.total_km)
    ),
    avatarUrl: row.avatar_url ?? null,
    isYou: row.user_id === currentUserId,
  };
}

export type StravaActivityRow = {
  id: string;
  name: string;
  date: string;
  distance_km: number;
  duration_min: number;
  elevation_m: number;
};

export function mapStravaActivity(row: StravaActivityRow): StravaActivity {
  const durationMin = Number(row.duration_min);
  const distanceKm = Number(row.distance_km);
  return {
    id: row.id,
    name: row.name,
    date: row.date,
    distanceKm,
    durationMin,
    paceMinKm: formatPace(paceSecPerKm(durationMin * 60, distanceKm)),
    elevationM: Number(row.elevation_m),
  };
}

export type AttendanceRow = {
  date: string;
  run_title: string;
};

export function mapAttendanceEntry(row: AttendanceRow): AttendanceEntry {
  return { date: row.date, runTitle: row.run_title };
}
