import Kicker from "@/components/festive/Kicker";
import { ArrowRight } from "lucide-react";
import Reveal from "@/components/ui/Reveal";
import RunCard from "@/components/runs/RunCard";
import Button from "@/components/ui/Button";
import { isUpcomingRun } from "@/lib/mappers";
import { getRuns } from "@/lib/supabase/queries";
import { CHRISTMAS } from "@/lib/festive";

export default async function UpcomingRunsPreview() {
  const runs = (await getRuns())
    .filter((r) => isUpcomingRun(r.date, r.startsAt))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3);

  return (
    <section className="relative bg-ink py-16 text-cream sm:py-24">
      {CHRISTMAS && (
        <>
          <span className="snowcap" />
          <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
            {Array.from({ length: 18 }).map((_, i) => (
              <span
                key={i}
                className="twinkle absolute rounded-full bg-gold"
                style={{
                  left: `${(i * 41) % 100}%`,
                  top: `${(i * 29) % 100}%`,
                  width: `${2 + (i % 3)}px`,
                  height: `${2 + (i % 3)}px`,
                  animationDelay: `${(i % 7) * 0.4}s`,
                }}
              />
            ))}
          </div>
        </>
      )}
      <div className="mx-auto max-w-6xl px-6 sm:px-8">
        <Reveal className="flex items-end justify-between gap-4">
          <div>
            <Kicker onDark>
              Upcoming
            </Kicker>
            <h2 className="mt-3 font-display text-4xl leading-[0.95] tracking-tight sm:text-5xl">
              Next runs, don&apos;t miss out
            </h2>
          </div>
        </Reveal>

        <div className="mt-10 flex snap-x gap-4 overflow-x-auto pb-4 no-scrollbar sm:mt-14 sm:grid sm:grid-cols-3 sm:overflow-visible">
          {runs.map((run, i) => (
            <Reveal
              key={run.id}
              delay={i * 0.08}
              className="w-[78vw] shrink-0 snap-start sm:w-auto"
            >
              <RunCard run={run} />
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.15} className="mt-10 flex justify-center sm:mt-14">
          <Button href="/runs" variant="outline-cream" size="lg">
            See all runs, lock in <ArrowRight className="h-4 w-4" />
          </Button>
        </Reveal>
      </div>
    </section>
  );
}
