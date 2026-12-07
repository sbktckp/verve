import "server-only";
import { createClient } from "./server";
import { createAdminClient } from "./admin";
import {
  mapAnnouncement,
  mapLeaderboardEntry,
  mapRun,
  type AnnouncementRow,
  type LeaderboardRow,
  type RunRow,
} from "@/lib/mappers";
import type {
  Announcement,
  DayKm,
  DayKmItem,
  RunResult,
  LeaderboardEntry,
  Run,
} from "@/lib/types";
import { ADMIN_EMAILS } from "@/lib/admin";

// The `runs_with_spots`/`announcements`/`leaderboard` schema may not be
// migrated onto the connected Supabase project yet (PGRST205 = table not
// found in the schema cache). Degrade to an empty result in that case
// instead of 500ing the whole page — real errors are still logged.
function isMissingSchemaError(error: { code?: string } | null): boolean {
  return error?.code === "PGRST205" || error?.code === "42P01";
}

// `runs_with_spots` is deliberately not security_invoker (see its
// definition), so it returns every run regardless of RLS — including ones
// flagged `visible_to_email` for private testers (e.g. a QR/bib scan dry
// run). That gate has to be enforced here instead: everyone sees public
// runs, but a `visible_to_email` run only shows for one of its listed
// emails (comma-separated) or for an admin managing it.
function isVisible(row: RunRow, viewerEmail: string | null, isAdmin: boolean) {
  if (!row.visible_to_email || isAdmin) return true;
  if (!viewerEmail) return false;
  return row.visible_to_email
    .split(",")
    .map((e) => e.trim())
    .includes(viewerEmail);
}

// runs_with_spots predates runs.started_at and does not expose it, so read it
// straight from the (publicly selectable) runs table.
async function getStartedAtByRun(
  supabase: Awaited<ReturnType<typeof createClient>>
) {
  const { data } = await supabase.from("runs").select("id, started_at");
  return new Map(
    (data ?? []).map((r) => [r.id as string, r.started_at as string | null])
  );
}

export async function getRuns(): Promise<Run[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const isAdmin = !!user?.email && ADMIN_EMAILS.includes(user.email);

  const { data, error } = await supabase
    .from("runs_with_spots")
    .select("*")
    .order("date", { ascending: true });
  if (error) {
    if (isMissingSchemaError(error)) return [];
    throw error;
  }
  const startedAt = await getStartedAtByRun(supabase);
  return ((data as RunRow[]) ?? [])
    .filter((row) => isVisible(row, user?.email ?? null, isAdmin))
    .map((row) => mapRun(row, startedAt.get(row.id)));
}

export async function getRun(id: string): Promise<Run | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const isAdmin = !!user?.email && ADMIN_EMAILS.includes(user.email);

  const { data, error } = await supabase
    .from("runs_with_spots")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) {
    if (isMissingSchemaError(error)) return null;
    throw error;
  }
  if (!data) return null;
  const row = data as RunRow;
  if (!isVisible(row, user?.email ?? null, isAdmin)) return null;
  const startedAt = await getStartedAtByRun(supabase);
  return mapRun(row, startedAt.get(row.id));
}

// Profiles are RLS-private, so the public head-count needs the service role.
// Only the number leaves the server.
export async function getRunnerCount(): Promise<number | null> {
  try {
    const { count, error } = await createAdminClient()
      .from("profiles")
      .select("id", { count: "exact", head: true });
    return error ? null : count;
  } catch {
    return null;
  }
}

export async function getAnnouncements(): Promise<Announcement[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("announcements")
    .select("*")
    .order("pinned", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) {
    if (isMissingSchemaError(error)) return [];
    throw error;
  }
  return ((data as AnnouncementRow[]) ?? []).map(mapAnnouncement);
}

export async function getLeaderboard(): Promise<LeaderboardEntry[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data, error } = await supabase
    .from("leaderboard")
    .select("*")
    .order("total_km", { ascending: false });
  if (error) {
    if (isMissingSchemaError(error)) return [];
    throw error;
  }

  // Pace comes from the view's total_seconds / total_km (same rows, so it is
  // a true distance-weighted average of exactly the distance being ranked).
  return ((data as LeaderboardRow[]) ?? []).map((row) =>
    mapLeaderboardEntry(row, user?.id)
  );
}

/**
 * The two headline numbers on /community (registered runners, km run
 * together), computed the same way the page does. Used for its live
 * link preview, so a failure degrades to nulls instead of throwing.
 */
export async function getCommunityStats(): Promise<{ runners: number | null; km: number | null }> {
  const [runners, board] = await Promise.all([
    getRunnerCount(),
    getLeaderboard().catch(() => null),
  ]);
  const km = board ? board.reduce((sum, e) => sum + e.totalKm, 0) : null;
  return { runners, km };
}

export async function getRunResults(runId: string): Promise<RunResult[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("run_directory")
    .select("*")
    .eq("run_id", runId);
  if (error) {
    if (isMissingSchemaError(error)) return [];
    throw error;
  }
  return (data ?? []).map((row) => ({
    id: row.registration_id as string,
    name: row.name as string,
    initials: (row.name as string)
      .split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase(),
    distanceKm: Number(row.distance_km),
    avatarUrl: (row.avatar_url as string | null | undefined) ?? null,
    elapsedSeconds: row.elapsed_seconds as number | null,
  }));
}

const DAY_MS = 86_400_000;
const MAX_ITEMS_PER_DAY = 6;

// Community km per day for the last `days` days (today included, IST).
// strava_activities is RLS-private, so this reads with the service role and
// only ever returns per-day aggregates: event runs collapse into one item,
// solo activities show the runner's public leaderboard name.
export async function getDailyKm(days = 30): Promise<DayKm[]> {
  const todayIst = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
  }).format(new Date());
  const end = new Date(`${todayIst}T00:00:00Z`).getTime();
  const dates = Array.from({ length: days }, (_, i) =>
    new Date(end - (days - 1 - i) * DAY_MS).toISOString().slice(0, 10)
  );

  const empty = dates.map((date) => ({ date, km: 0, items: [], moreItems: 0 }));
  try {
    const admin = createAdminClient();
    const [{ data: acts, error }, { data: runs }] = await Promise.all([
      admin
        .from("strava_activities")
        .select("user_id, name, date, distance_km")
        .gte("date", dates[0])
        .lte("date", dates[dates.length - 1]),
      admin.from("runs").select("title"),
    ]);
    if (error || !acts) return empty;

    const runTitles = new Set((runs ?? []).map((r) => r.title as string));
    const soloIds = [
      ...new Set(
        acts.filter((a) => !runTitles.has(a.name)).map((a) => a.user_id as string)
      ),
    ];
    const { data: profiles } = soloIds.length
      ? await admin.from("profiles").select("id, name").in("id", soloIds)
      : { data: [] };
    const nameById = new Map(
      (profiles ?? []).map((p) => [p.id as string, p.name as string])
    );

    const byDate = new Map<string, Map<string, DayKmItem>>();
    for (const a of acts) {
      const km = Number(a.distance_km);
      if (!(km > 0)) continue;
      const isRun = runTitles.has(a.name);
      const key = isRun ? `run:${a.name}` : `user:${a.user_id}`;
      const day = byDate.get(a.date) ?? new Map<string, DayKmItem>();
      const item = day.get(key) ?? {
        label: isRun ? (a.name as string) : (nameById.get(a.user_id) ?? "A Verve runner"),
        km: 0,
        kind: isRun ? ("run" as const) : ("runner" as const),
        runners: 0,
      };
      item.km += km;
      item.runners += 1;
      day.set(key, item);
      byDate.set(a.date, day);
    }

    return dates.map((date) => {
      const all = [...(byDate.get(date)?.values() ?? [])].sort((a, b) => b.km - a.km);
      return {
        date,
        km: all.reduce((s, i) => s + i.km, 0),
        items: all.slice(0, MAX_ITEMS_PER_DAY),
        moreItems: Math.max(0, all.length - MAX_ITEMS_PER_DAY),
      };
    });
  } catch {
    return empty;
  }
}
