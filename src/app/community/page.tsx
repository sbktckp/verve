import Kicker from "@/components/festive/Kicker";
import HiddenGift from "@/components/festive/HiddenGift";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { formatKm } from "@/lib/stats";
import Reveal from "@/components/ui/Reveal";
import Button from "@/components/ui/Button";
import CommunityTabs from "@/components/community/CommunityTabs";
import KmChart from "@/components/community/KmChart";
import {
  getAnnouncements,
  getCommunityStats,
  getDailyKm,
  getLeaderboard,
  getRunnerCount,
} from "@/lib/supabase/queries";

// The preview image carries the live stats in its URL (?v=runners-km), so a
// share after the numbers move always gets a fresh image, never a cached one.
export async function generateMetadata(): Promise<Metadata> {
  const { runners, km } = await getCommunityStats();
  const parts = [
    runners ? `${runners.toLocaleString("en-IN")} registered runners` : null,
    km ? `${Math.round(km).toLocaleString("en-IN")} km run together` : null,
  ].filter(Boolean);
  return pageMetadata({
    path: "/community",
    title: "Community & Leaderboard",
    description: `${parts.length ? `${parts.join(", ")}. ` : ""}Announcements, run updates and the distance-and-pace leaderboard from the Verve Run Club community in Bhubaneswar.`,
    image: `/og/community?v=${runners ?? 0}-${Math.round(km ?? 0)}`,
  });
}

export default async function CommunityPage() {
  const [announcements, leaderboard, runnerCount, dailyKm] = await Promise.all([
    getAnnouncements(),
    getLeaderboard(),
    getRunnerCount(),
    getDailyKm(30),
  ]);

  const totalKm = leaderboard.reduce((sum, e) => sum + e.totalKm, 0);

  return (
    <div className="relative mx-auto max-w-3xl px-6 py-10 sm:px-8 sm:py-14">
      <HiddenGift id="community" className="absolute right-6 top-10 sm:right-8 sm:top-14" />
      <Reveal>
        <Kicker>
          Verve
        </Kicker>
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
        {/* Signed-out runners are asked to sign in on the profile page. */}
        <Button href="/profile" variant="brick" size="lg" className="mt-5 w-full sm:w-auto">
          + Log your run
        </Button>
      </Reveal>

      <KmChart days={dailyKm} />

      <CommunityTabs
        initialAnnouncements={announcements}
        leaderboard={leaderboard}
      />
    </div>
  );
}
