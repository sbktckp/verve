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

// Km covered by finished event runs (chosen distance, else the run's own,
// else 3 km for multi-distance runs). Strava km is summed separately.
export async function getEventKm(): Promise<number> {
  try {
    const { data, error } = await createAdminClient()
      .from("registrations")
      .select("chosen_distance_km, runs(distance_km)")
      .not("finished_at", "is", null);
    if (error || !data) return 0;
    return (
      data as unknown as {
        chosen_distance_km: number | null;
        runs: { distance_km: number | null } | null;
      }[]
    ).reduce(
      (sum, r) =>
        sum + (r.chosen_distance_km || Number(r.runs?.distance_km) || 3),
      0
    );
  } catch {
    return 0;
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
