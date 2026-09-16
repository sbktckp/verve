import Reveal from "@/components/ui/Reveal";
import Button from "@/components/ui/Button";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-10 sm:px-8 sm:py-14">
      <Reveal>
        <span className="text-xs font-bold uppercase tracking-widest text-brick">
          About
        </span>
        <h1 className="mt-2 font-display text-4xl leading-[0.95] tracking-tight text-ink sm:text-5xl">
          Verve Run Club
        </h1>
      </Reveal>

      <Reveal delay={0.05} className="mt-8">
        <h2 className="font-display text-2xl tracking-wide text-ink">
          Our story
        </h2>
        <p className="mt-2 text-ink/70">
          Verve started as a handful of friends meeting at the campus gate
          before early lectures. It grew into a running habit shared across
          campus: first-years to final years, sprinters to shufflers,
          whoever shows up. No qualifying pace, no membership fee to join in
          &mdash; just a run, and breakfast after.
        </p>
      </Reveal>

      <Reveal delay={0.1} className="mt-8">
        <h2 className="font-display text-2xl tracking-wide text-ink">
          The team
        </h2>
        <p className="mt-2 text-ink/70">
          Verve is organized and run by club members and volunteers who plan
          the weekly runs, set up race days, and keep the community feed
          going. If you want to help organize a run or get more involved,
          say so at any group run.
        </p>
      </Reveal>

      <Reveal delay={0.15} className="mt-10 flex justify-center">
        <Button href="/runs" variant="brick" size="lg">
          Find a run
        </Button>
      </Reveal>
    </div>
  );
}
