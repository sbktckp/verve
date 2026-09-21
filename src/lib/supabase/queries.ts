import "server-only";
import { createClient } from "./server";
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

  // Tie-breaker: average pace over each runner's timed club runs.
  const { data: timed } = await supabase
    .from("run_directory")
    .select("user_id, distance_km, elapsed_seconds")
    .not("elapsed_seconds", "is", null);
  const totals = new Map<string, { sec: number; km: number }>();
  for (const t of timed ?? []) {
    const cur = totals.get(t.user_id as string) ?? { sec: 0, km: 0 };
    cur.sec += t.elapsed_seconds as number;
    cur.km += Number(t.distance_km);
    totals.set(t.user_id as string, cur);
  }

  return ((data as LeaderboardRow[]) ?? []).map((row) => {
    const t = totals.get(row.user_id);
    return mapLeaderboardEntry(
      row,
      user?.id,
      t && t.km > 0 ? t.sec / t.km : null
    );
  });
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
