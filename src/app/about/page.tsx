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
          Making movement fun, social, and meaningful.
        </p>
        <p className="mt-4 text-ink/70">
          Verve started in July 2025 with one simple idea: to make fitness
          something people genuinely enjoy. We wanted to create a space where
          running wasn&apos;t just about pace, distance, or performance, but
          about people, experiences, and community.
        </p>
        <p className="mt-4 text-ink/70">
          What started as an idea to bring like-minded people together has
          grown into a growing community of runners who show up to move,
          connect, challenge themselves, and have a good time along the way.
        </p>
        <p className="mt-4 text-ink/70">
          In just over a year, Verve has brought together 900+ active runners
          and hosted 20+ events, creating opportunities for people to
          discover running, build friendships, and become part of something
          bigger than a workout.
        </p>
        <p className="mt-4 text-ink/70">
          Because at Verve, we believe fitness is better when you don&apos;t
          have to do it alone.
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
