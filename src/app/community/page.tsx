import Reveal from "@/components/ui/Reveal";
import CommunityTabs from "@/components/community/CommunityTabs";
import {
  getAnnouncements,
  getDirectory,
  getLeaderboard,
} from "@/lib/supabase/queries";

export default async function CommunityPage() {
  const [announcements, leaderboard, directory] = await Promise.all([
    getAnnouncements(),
    getLeaderboard(),
    getDirectory(),
  ]);

  return (
    <div className="mx-auto max-w-3xl px-6 py-10 sm:px-8 sm:py-14">
      <Reveal>
        <span className="text-xs font-bold uppercase tracking-widest text-brick">
          Verve
        </span>
        <h1 className="mt-2 font-display text-4xl leading-[0.95] tracking-tight text-ink sm:text-5xl">
          Community
        </h1>
      </Reveal>

      <CommunityTabs
        initialAnnouncements={announcements}
        leaderboard={leaderboard}
        directory={directory}
      />
    </div>
  );
}
