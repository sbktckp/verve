import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { formatKm } from "@/lib/stats";
import Reveal from "@/components/ui/Reveal";
import CommunityTabs from "@/components/community/CommunityTabs";
import KmChart from "@/components/community/KmChart";
import {
  getAnnouncements,
  getDailyKm,
  getLeaderboard,
  getRunnerCount,
} from "@/lib/supabase/queries";

export const metadata: Metadata = pageMetadata({
  path: "/community",
  title: "Community & Leaderboard",
  description:
    "Announcements, run updates and the distance-and-pace leaderboard from the Verve Run Club community in Bhubaneswar.",
});

export default async function CommunityPage() {
  const [announcements, leaderboard, runnerCount, dailyKm] = await Promise.all([
    getAnnouncements(),
    getLeaderboard(),
    getRunnerCount(),
    getDailyKm(30),
  ]);

  const totalKm = leaderboard.reduce((sum, e) => sum + e.totalKm, 0);

  return (
    <div className="mx-auto max-w-3xl px-6 py-10 sm:px-8 sm:py-14">
      <Reveal>
        <span className="text-xs font-bold uppercase tracking-widest text-brick">
          Verve
        </span>
        <h1 className="mt-2 font-display text-4xl leading-[0.95] tracking-tight text-ink sm:text-5xl">
          The Fam
        </h1>
        <div className="mt-4 flex gap-8">
          {runnerCount !== null && runnerCount > 0 && (
            <div>
              <p className="font-display text-3xl leading-none text-brick">
                {runnerCount.toLocaleString("en-IN")}
              </p>
              <p className="mt-1 text-xs font-bold uppercase tracking-widest text-ink/60">
                Registered runners
              </p>
            </div>
          )}
          {totalKm > 0 && (
            <div>
              <p className="font-display text-3xl leading-none text-brick">
                {formatKm(totalKm)}
              </p>
              <p className="mt-1 text-xs font-bold uppercase tracking-widest text-ink/60">
                Km run together
              </p>
            </div>
          )}
        </div>
      </Reveal>

      <KmChart days={dailyKm} />

      <CommunityTabs
        initialAnnouncements={announcements}
        leaderboard={leaderboard}
      />
    </div>
  );
}
