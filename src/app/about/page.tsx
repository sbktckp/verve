import Kicker from "@/components/festive/Kicker";
import HiddenGift from "@/components/festive/HiddenGift";
import type { Metadata } from "next";
import Image from "next/image";
import Reveal from "@/components/ui/Reveal";
import Button from "@/components/ui/Button";
import TeamSection from "@/components/about/TeamSection";
import Highlights from "@/components/about/Highlights";

const URL = "https://ververun.club/about";
const TITLE = "About Verve Run Club | Meet the Crew";
const DESCRIPTION =
  "Meet the six people behind Verve Run Club, one of East India's leading running communities: 900+ runners, 20+ events, and one mission. Pull up and run with us.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: {
    type: "website",
    url: URL,
    siteName: "Verve Run Club",
    title: TITLE,
    description: DESCRIPTION,
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-10 sm:px-8 sm:py-14">
      <Reveal>
        <Kicker>
          About
        </Kicker>
        <h1 className="mt-2 font-display text-4xl leading-[0.95] tracking-tight text-ink sm:text-5xl">
          Verve Run Club
        </h1>
      </Reveal>

      <Reveal delay={0.05} className="mt-8">
        <h2 className="font-display text-2xl tracking-wide text-ink">
          Our story
        </h2>
        <p className="mt-2 text-ink/70">
          Building one of East India&apos;s most respected running
          communities, one session at a time, no cap.
        </p>
        <p className="mt-4 text-ink/70">
          Verve was founded in July 2025 on a simple premise: running
          hits different when it is done together. We set out to build a
          club where structured training, honest effort, and genuine
          community carry equal weight, where showing up matters as much as
          your splits.
        </p>
        <p className="mt-4 text-ink/70">
          That premise resonated, fr fr. In just over a year, Verve has
          grown from a handful of early risers into a 900-strong community
          of runners, spanning every experience level and background,
          united by a shared commitment to the sport.
        </p>
        <p className="mt-4 text-ink/70">
          We have hosted more than 20 organized events: training runs, race
          days, and community meets, each designed to help runners get
          faster, stay consistent, and build lasting connections along the
          way. Verve has become a fixture of the regional running scene, and
          a proving ground for runners chasing new personal bests.
        </p>
        <p className="mt-4 text-ink/70">
          Our belief remains the same as it was on day one: the best
          performances come from athletes who train with a community behind
          them. That&apos;s the whole vibe.
        </p>
      </Reveal>

      <Reveal delay={0.08} className="mt-8">
        <h2 className="font-display text-2xl tracking-wide text-ink">
          Highlights
        </h2>
        <p className="mt-2 text-ink/70">A few receipts from the pack.</p>
        <Highlights />
      </Reveal>

      <Reveal delay={0.1} className="mt-10">
        <h2 className="font-display text-2xl tracking-wide text-ink">
          The team
        </h2>
        <p className="mt-2 text-ink/70">
          Verve is led by a dedicated core of organizers and experienced
          volunteers who plan every training session, coordinate race-day
          logistics, and keep the community connected. Interested in helping
          organize a run or taking on a larger role within the club? Pull up
          and speak with any organizer at your next session.
        </p>
        <TeamSection />
        <div className="relative mt-12">
          <HiddenGift id="about" className="absolute -right-2 -top-6" />
        <div className="overflow-hidden rounded-2xl">
          <Image
            src="/team/team-photo.jpg"
            alt="The Verve run club team"
            width={2000}
            height={1125}
            className="h-auto w-full object-cover"
          />
        </div>
        </div>
      </Reveal>

      <Reveal delay={0.15} className="mt-10 flex justify-center">
        <Button href="/runs" variant="brick" size="lg">
          Find a run, lock in
        </Button>
      </Reveal>
    </div>
  );
}
