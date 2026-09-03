"use client";

import { useState } from "react";
import Link from "next/link";
import { LogOut } from "lucide-react";
import Reveal from "@/components/ui/Reveal";
import Button from "@/components/ui/Button";
import Ticket from "@/components/runs/Ticket";
import StravaConnectCard from "@/components/profile/StravaConnectCard";
import StatsGrid from "@/components/profile/StatsGrid";
import ActivityList from "@/components/profile/ActivityList";
import AIInsights from "@/components/profile/AIInsights";
import StreakCard from "@/components/profile/StreakCard";
import { useAuth, useRegistrations } from "@/lib/store";
import { runs } from "@/lib/mock-data";
import type { Run } from "@/lib/types";

export default function ProfilePage() {
  const { user, ready, signOut } = useAuth();
  const { registrations } = useRegistrations();
  const [stravaConnected, setStravaConnected] = useState(false);

  if (!ready) return null;

  if (!user) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="font-display text-3xl tracking-wide text-ink">
          Sign in to see your profile
        </p>
        <p className="max-w-xs text-sm text-ink/50">
          Your stats, tickets, and Strava connection live here once
          you&apos;re signed in.
        </p>
        <Button href="/auth?next=/profile" variant="brick" size="lg">
          Sign In
        </Button>
      </div>
    );
  }

  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  type RegWithRun = { reg: (typeof registrations)[number]; run: Run };
  const myRuns: RegWithRun[] = registrations.flatMap((reg) => {
    const run = runs.find((r) => r.id === reg.runId);
    return run ? [{ reg, run }] : [];
  });

  return (
    <div className="mx-auto max-w-3xl px-6 py-10 sm:px-8 sm:py-14">
      <Reveal className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brick font-display text-xl text-cream">
            {initials}
          </div>
          <div>
            <p className="font-display text-2xl leading-none tracking-wide text-ink">
              {user.name}
            </p>
            <p className="mt-1 text-sm text-ink/50">{user.email}</p>
          </div>
        </div>
        <button
          onClick={signOut}
          className="flex h-11 w-11 items-center justify-center rounded-full text-ink/50 hover:bg-ink/5"
          aria-label="Sign out"
        >
          <LogOut className="h-5 w-5" />
        </button>
      </Reveal>

      <Reveal delay={0.05} className="mt-8">
        <StreakCard />
      </Reveal>

      <Reveal delay={0.1} className="mt-10">
        <h2 className="font-display text-2xl tracking-wide text-ink">
          Strava Stats
        </h2>
        <div className="mt-4">
          {stravaConnected ? (
            <div className="space-y-6">
              <StatsGrid />
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-ink/45">
                  Recent Activities
                </p>
                <ActivityList />
              </div>
            </div>
          ) : (
            <StravaConnectCard onConnect={() => setStravaConnected(true)} />
          )}
        </div>
      </Reveal>

      {stravaConnected && (
        <Reveal delay={0.1} className="mt-8">
          <AIInsights />
        </Reveal>
      )}

      <Reveal delay={0.15} className="mt-10">
        <h2 className="font-display text-2xl tracking-wide text-ink">
          Your Runs
        </h2>
        {myRuns.length === 0 ? (
          <p className="mt-3 text-sm text-ink/50">
            No registrations yet.{" "}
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
                bibNumber={reg.bibNumber}
                runnerName={user.name}
              />
            ))}
          </div>
        )}
      </Reveal>
    </div>
  );
}
