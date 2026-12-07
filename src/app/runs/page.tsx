import Kicker from "@/components/festive/Kicker";
import HiddenGift from "@/components/festive/HiddenGift";
import Reveal from "@/components/ui/Reveal";
import RunsTabs from "@/components/runs/RunsTabs";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { isUpcomingRun } from "@/lib/mappers";
import { getRuns } from "@/lib/supabase/queries";

export const metadata: Metadata = pageMetadata({
  path: "/runs",
  image: null,
  title: "Runs & Events in Bhubaneswar | Verve Turf Social 2.0",
  description:
    "Run first, then the real main event: football, pickleball and cricket. Book your spot for Verve Run Club's next run in Bhubaneswar, Verve Turf Social 2.0.",
  absoluteTitle: true,
});

export default async function RunsPage() {
  const runs = await getRuns();
  const upcoming = runs
    .filter((r) => isUpcomingRun(r.date, r.startsAt))
    .sort((a, b) => a.date.localeCompare(b.date));
  const past = runs
    .filter((r) => !isUpcomingRun(r.date, r.startsAt))
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="relative mx-auto max-w-6xl px-6 py-10 sm:px-8 sm:py-14">
      <HiddenGift id="runs" className="absolute right-6 top-8 sm:right-8 sm:top-12" />
      <Reveal>
        <Kicker>
          Calendar
        </Kicker>
        <h1 className="mt-2 font-display text-4xl leading-[0.95] tracking-tight text-ink sm:text-5xl">
          Runs, let&apos;s gooo
        </h1>
      </Reveal>

      <RunsTabs upcoming={upcoming} past={past} />
    </div>
  );
}
