"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LogOut } from "lucide-react";
import Reveal from "@/components/ui/Reveal";
import ProfilePhoto from "@/components/profile/ProfilePhoto";
import Button from "@/components/ui/Button";
import Ticket from "@/components/runs/Ticket";
import StravaComingSoon from "@/components/profile/StravaComingSoon";
import ProgressUpload from "@/components/profile/ProgressUpload";
import DeleteAccount from "@/components/profile/DeleteAccount";
import StatsGrid from "@/components/profile/StatsGrid";
import ActivityList from "@/components/profile/ActivityList";
import InsightsCard from "@/components/profile/InsightsCard";
import StreakCard from "@/components/profile/StreakCard";
import { useAuth, useRegistrations } from "@/lib/store";
import { createClient } from "@/lib/supabase/client";
import {
  mapAttendanceEntry,
  mapRun,
  mapStravaActivity,
  type AttendanceRow,
  type RunRow,
  type StravaActivityRow,
} from "@/lib/mappers";
import type { Run, StravaActivity, AttendanceEntry } from "@/lib/types";
import {
  averagePaceSecPerKm,
  compareOverall,
  compareRacePace,
  formatPace,
  formatTotalTime,
  ordinal,
  paceSecPerKm,
  rankEntries,
} from "@/lib/stats";


export default function ProfilePage() {
  const { user, ready, signOut } = useAuth();
  const { registrations } = useRegistrations();
  const [runsById, setRunsById] = useState<Record<string, Run>>({});
  const [activities, setActivities] = useState<StravaActivity[]>([]);
  const [attendance, setAttendance] = useState<AttendanceEntry[]>([]);
  const [standing, setStanding] = useState<{
    position: number;
    total: number;
  } | null>(null);
  const [runStandings, setRunStandings] = useState<
    { runId: string; title: string; position: number; total: number }[]
  >([]);

  useEffect(() => {
    if (!user) return;
    const supabase = createClient();

    const runIds = registrations.map((r) => r.runId);
    if (runIds.length > 0) {
      supabase
        .from("runs_with_spots")
        .select("*")
        .in("id", runIds)
        .then(({ data }) => {
          const rows = (data as RunRow[]) ?? [];
          setRunsById(
            Object.fromEntries(rows.map((row) => [row.id, mapRun(row)]))
          );
        });
    }

    supabase
      .from("strava_activities")
      .select("*")
      .eq("user_id", user.id)
      .order("date", { ascending: false })
      .then(({ data }) => {
        const rows = (data as StravaActivityRow[]) ?? [];
        setActivities(rows.map(mapStravaActivity));
      });

    // Same comparator as the community leaderboard, so the position shown
    // here always matches the rank on that page.
    supabase
      .from("leaderboard")
      .select("user_id, total_km, total_seconds")
      .then(({ data }) => {
        const rows =
          (data as {
            user_id: string;
            total_km: number;
            total_seconds: number | null;
          }[]) ?? [];
        const ranked = rankEntries(
          rows.map((r) => ({
            id: r.user_id,
            totalKm: Number(r.total_km),
            paceSecPerKm: paceSecPerKm(
              Number(r.total_seconds ?? 0),
              Number(r.total_km)
            ),
          })),
          compareOverall
        );
        const mine = ranked.find((r) => r.item.id === user.id);
        if (!mine) return;
        setStanding({ position: mine.rank, total: rows.length });
      });

    supabase
      .from("run_directory")
      .select("user_id, run_id, run_title, distance_km, elapsed_seconds")
      .not("elapsed_seconds", "is", null)
      .then(({ data }) => {
        type Row = {
          user_id: string;
          run_id: string;
          run_title: string;
          distance_km: number;
          elapsed_seconds: number;
        };
        const byRun = new Map<string, Row[]>();
        for (const r of (data as Row[]) ?? []) {
          byRun.set(r.run_id, [...(byRun.get(r.run_id) ?? []), r]);
        }
        const out: {
          runId: string;
          title: string;
          position: number;
          total: number;
        }[] = [];
        for (const [runId, rows] of byRun) {
          const ranked = rankEntries(rows, (a, b) =>
            compareRacePace(
              {
                elapsedSeconds: a.elapsed_seconds,
                distanceKm: Number(a.distance_km),
              },
              {
                elapsedSeconds: b.elapsed_seconds,
                distanceKm: Number(b.distance_km),
              }
            )
          );
          const mine = ranked.find((r) => r.item.user_id === user.id);
          if (!mine) continue;
          out.push({
            runId,
            title: mine.item.run_title,
            position: mine.rank,
            total: rows.length,
          });
        }
        setRunStandings(out);
      });

    supabase
      .from("attendance_entries")
      .select("date, run_title")
      .eq("user_id", user.id)
      .then(({ data }) => {
        const rows = (data as AttendanceRow[]) ?? [];
        setAttendance(rows.map(mapAttendanceEntry));
      });
    // registrations is re-fetched by the store on every auth change; runIds
    // derived from it is enough of a dependency signal here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, registrations.length]);

  if (!ready) return null;

  if (!user) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="font-display text-3xl tracking-wide text-ink">
          Sign in to see your profile, bestie
        </p>
        <p className="max-w-xs text-sm text-ink/50">
          Your stats, tickets, and Strava connection live here once
          you&apos;re signed in. No cap, it&apos;s worth it.
        </p>
        <Button href="/auth?next=/profile" variant="brick" size="lg">
          Sign In
        </Button>
      </div>
    );
  }

  const myRuns = registrations.flatMap((reg) => {
    const run = runsById[reg.runId];
    return run ? [{ reg, run }] : [];
  });

  const hasVerifiedActivity = activities.length > 0;
  const totalSeconds = activities.reduce((s, a) => s + a.durationMin * 60, 0);
  const monthlyStats = {
    totalKm: Math.round(activities.reduce((s, a) => s + a.distanceKm, 0) * 100) / 100,
    totalRuns: activities.length,
    // Distance-weighted: total time / total distance across every run.
    avgPace: hasVerifiedActivity
      ? formatPace(
          averagePaceSecPerKm(
            activities.map((a) => ({ seconds: a.durationMin * 60, km: a.distanceKm }))
          )
        )
      : "-",
    totalTimeLabel: formatTotalTime(totalSeconds),
  };

  return (
    <div className="mx-auto max-w-3xl px-6 py-10 sm:px-8 sm:py-14">
      <Reveal className="flex items-center justify-between gap-4">
        <ProfilePhoto />
        <button
          onClick={signOut}
          className="flex h-11 w-11 items-center justify-center rounded-full text-ink/50 hover:bg-ink/5"
          aria-label="Sign out"
        >
          <LogOut className="h-5 w-5" />
        </button>
      </Reveal>

      {(standing || runStandings.length > 0) && (
        <Reveal delay={0.03} className="mt-8">
          <div className="rounded-2xl border border-brick/30 bg-brick/5 p-4">
            <p className="text-xs font-bold uppercase tracking-widest text-brick">
              Your position
            </p>
            {standing && (
              <p className="mt-1 text-sm text-ink">
                Overall in Verve, you are currently{" "}
                <span className="font-display text-xl">
                  {ordinal(standing.position)}
                </span>{" "}
                out of {standing.total} registered runners.
              </p>
            )}
            {runStandings.length > 0 && (
              <ul className="mt-3 space-y-1.5 border-t border-brick/20 pt-3">
                {runStandings.map((r) => (
                  <li
                    key={r.runId}
                    className="flex items-baseline justify-between gap-3 text-sm text-ink"
                  >
                    <span className="min-w-0 truncate">{r.title}</span>
                    <span className="shrink-0">
                      <span className="font-display text-lg">
                        {ordinal(r.position)}
                      </span>{" "}
                      <span className="text-ink/50">
                        of {r.total} finishers
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Reveal>
      )}

      <Reveal delay={0.05} className="mt-8">
        <StreakCard attendance={attendance} />
      </Reveal>

      <Reveal delay={0.1} className="mt-10">
        <h2 className="font-display text-2xl tracking-wide text-ink">
          Strava Stats
        </h2>
        <div className="mt-4 space-y-4">
          {hasVerifiedActivity ? (
            <div className="space-y-6">
              <StatsGrid stats={monthlyStats} />
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-ink/45">
                  Recent Activities
                </p>
                <ActivityList activities={activities} />
              </div>
            </div>
          ) : (
            <StravaComingSoon />
          )}
          <ProgressUpload userId={user.id} userEmail={user.email} />
        </div>
      </Reveal>

      <Reveal delay={0.1} className="mt-8">
        <InsightsCard stats={monthlyStats} />
      </Reveal>

      <Reveal delay={0.15} className="mt-10">
        <h2 className="font-display text-2xl tracking-wide text-ink">
          Your Runs
        </h2>
        {myRuns.length === 0 ? (
          <p className="mt-3 text-sm text-ink/50">
            No registrations yet, lowkey sus.{" "}
            <Link href="/runs" className="font-medium text-brick underline underline-offset-2">
              Find a run
            </Link>
            .
          </p>
        ) : (
          <div className="mt-4 space-y-4">
            {myRuns.map(({ reg, run }) => (
              <Ticket
                key={reg.runId}
                run={run}
                registrationId={reg.id}
                bibNumber={reg.bibNumber}
                runnerName={user.name}
                checkedInAt={reg.checkedInAt}
                startedAt={reg.startedAt}
                finishedAt={reg.finishedAt}
                chosenDistanceKm={reg.chosenDistanceKm}
              />
            ))}
          </div>
        )}
      </Reveal>

      <DeleteAccount
        upcomingRuns={myRuns.filter(({ reg }) => !reg.finishedAt).length}
      />
    </div>
  );
}
