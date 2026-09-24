import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Reveal from "@/components/ui/Reveal";
import CommunityTabs from "@/components/community/CommunityTabs";
import {
  getAnnouncements,
  getLeaderboard,
} from "@/lib/supabase/queries";

export const metadata: Metadata = pageMetadata({
  path: "/community",
  title: "Community & Leaderboard",
  description:
    "Announcements, run updates and the distance-and-pace leaderboard from the Verve Run Club community in Bhubaneswar.",
});

export default async function CommunityPage() {
  const [announcements, leaderboard] = await Promise.all([
    getAnnouncements(),
    getLeaderboard(),
  ]);

  return (
    <div className="mx-auto max-w-3xl px-6 py-10 sm:px-8 sm:py-14">
      <Reveal>
        <span className="text-xs font-bold uppercase tracking-widest text-brick">
          Verve
        </span>
        <h1 className="mt-2 font-display text-4xl leading-[0.95] tracking-tight text-ink sm:text-5xl">
          The Fam
        </h1>
      </Reveal>

      <CommunityTabs
        initialAnnouncements={announcements}
        leaderboard={leaderboard}
      />
    </div>
  );
}
