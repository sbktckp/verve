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

export async function getRuns(): Promise<Run[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("runs_with_spots")
    .select("*")
    .order("date", { ascending: true });
  if (error) throw error;
  return ((data as RunRow[]) ?? []).map(mapRun);
}

export async function getRun(id: string): Promise<Run | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("runs_with_spots")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data ? mapRun(data as RunRow) : null;
}

export async function getAnnouncements(): Promise<Announcement[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("announcements")
    .select("*")
    .order("pinned", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) throw error;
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
  if (error) throw error;
  return ((data as LeaderboardRow[]) ?? []).map((row) =>
    mapLeaderboardEntry(row, user?.id)
  );
}
