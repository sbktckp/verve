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
import type { Announcement, LeaderboardEntry, Run } from "@/lib/types";

// The `runs_with_spots`/`announcements`/`leaderboard` schema may not be
// migrated onto the connected Supabase project yet (PGRST205 = table not
// found in the schema cache). Degrade to an empty result in that case
// instead of 500ing the whole page — real errors are still logged.
function isMissingSchemaError(error: { code?: string } | null): boolean {
  return error?.code === "PGRST205" || error?.code === "42P01";
}

export async function getRuns(): Promise<Run[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("runs_with_spots")
    .select("*")
    .order("date", { ascending: true });
  if (error) {
    if (isMissingSchemaError(error)) return [];
    throw error;
  }
  return ((data as RunRow[]) ?? []).map(mapRun);
}

export async function getRun(id: string): Promise<Run | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("runs_with_spots")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) {
    if (isMissingSchemaError(error)) return null;
    throw error;
  }
  return data ? mapRun(data as RunRow) : null;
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

export async function getAnnouncementBySlug(
  slug: string
): Promise<Announcement | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("announcements")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();
  if (error) {
    if (isMissingSchemaError(error)) return null;
    throw error;
  }
  return data ? mapAnnouncement(data as AnnouncementRow) : null;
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
  return ((data as LeaderboardRow[]) ?? []).map((row) =>
    mapLeaderboardEntry(row, user?.id)
  );
}
