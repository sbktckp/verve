import Reveal from "@/components/ui/Reveal";
import RunsTabs from "@/components/runs/RunsTabs";
import type { Metadata } from "next";
import { getRuns } from "@/lib/supabase/queries";

export const metadata: Metadata = {
  title: "Runs | Verve Turf Social 2.0",
  description:
    "Run first, then the real main event: football, pickleball and cricket. Grab your spot for Verve Turf Social 2.0.",
};

export default async function RunsPage() {
  const runs = await getRuns();
  const now = new Date();
  const upcoming = runs
    .filter((r) => new Date(r.date) >= now)
    .sort((a, b) => a.date.localeCompare(b.date));
  const past = runs
    .filter((r) => new Date(r.date) < now)
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="mx-auto max-w-6xl px-6 py-10 sm:px-8 sm:py-14">
      <Reveal>
        <span className="text-xs font-bold uppercase tracking-widest text-brick">
          Calendar
        </span>
        <h1 className="mt-2 font-display text-4xl leading-[0.95] tracking-tight text-ink sm:text-5xl">
          Runs, let&apos;s gooo
        </h1>
      </Reveal>

      <RunsTabs upcoming={upcoming} past={past} />
    </div>
  );
}
