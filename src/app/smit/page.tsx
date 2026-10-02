import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  CreditCard,
  Megaphone,
  QrCode,
  ScanLine,
  Timer,
  Trophy,
  Users,
} from "lucide-react";
import Reveal from "@/components/ui/Reveal";
import Button from "@/components/ui/Button";
import { jsonLdString } from "@/lib/seo";

const URL = "https://ververun.club/smit";
const WEBSITE = "https://smit.website";
const TITLE = "Smit Bharat Patil | Director of Growth & Technology, Verve Run Club";
const DESCRIPTION =
  "Smit Bharat Patil is the Director of Growth & Technology at Verve Run Club, Bhubaneswar. He built the club's website, ticketing and payments, and runs its growth.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: URL },
  keywords: [
    "Smit Bharat Patil",
    "Smit Patil",
    "Verve Run Club",
    "Verve Run Club Bhubaneswar",
    "Director of Growth & Technology",
    "running club website",
    "smit.website",
    "Founder & CEO Examlytics",
    "Smit Bharat Patil Examlytics",
    "Full Stack Engineer NEXelite Media",
    "Tech Lead Kronicle DebSoc",
    "Tech Lead Kamakshi & HeForShe",
    "full stack engineer Bhubaneswar",
    "KIIT IIT Madras developer",
  ],
  authors: [{ name: "Smit Bharat Patil", url: WEBSITE }],
  openGraph: {
    type: "profile",
    url: URL,
    siteName: "Verve Run Club",
    title: TITLE,
    description: DESCRIPTION,
    firstName: "Smit",
    lastName: "Patil",
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

const built = [
  {
    icon: CreditCard,
    title: "Registrations and payments",
    body: "Run sign-up with Razorpay checkout, a webhook so tickets never depend on the browser, seat holds, and early-bird price tiers that step up on their own.",
  },
  {
    icon: QrCode,
    title: "QR tickets",
    body: "Every registration gets a real QR ticket and a confirmation email, ready for race day.",
  },
  {
    icon: ScanLine,
    title: "Race-day scanner",
    body: "An admin scanner that checks runners in from a phone camera, with instant beep and green-screen feedback.",
  },
  {
    icon: Timer,
    title: "Server-timed races",
    body: "Start and finish times come from the server, so results are fair and feed pace analytics.",
  },
  {
    icon: Trophy,
    title: "Leaderboard and profiles",
    body: "Runners are ranked by distance then pace, with streaks, stats and profile photos.",
  },
  {
    icon: Users,
    title: "Community and gallery",
    body: "A community feed with announcements and comments, plus run-wise photo albums with a lightbox.",
  },
];

const socials = [
  { label: "Instagram", href: "https://instagram.com/sbktckp" },
  { label: "LinkedIn", href: "https://linkedin.com/in/sbktckp" },
  { label: "GitHub", href: "https://github.com/sbktckp" },
  { label: "X", href: "https://x.com/sbktckp" },
];

const stack = ["Next.js", "React", "TypeScript", "Tailwind CSS", "Supabase", "PostgreSQL", "Razorpay", "Vercel"];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfilePage",
      "@id": `${URL}#page`,
      url: URL,
      name: TITLE,
      description: DESCRIPTION,
      mainEntity: { "@id": `${URL}#person` },
      isPartOf: { "@type": "WebSite", name: "Verve Run Club", url: "https://ververun.club" },
    },
    {
      "@type": "Person",
      "@id": `${URL}#person`,
      name: "Smit Bharat Patil",
      givenName: "Smit",
      familyName: "Patil",
      jobTitle: [
        "Director of Growth & Technology, Verve Run Club",
        "Founder & CEO, Examlytics",
        "Full Stack Engineer, NEXelite Media",
        "Tech Lead, Kronicle DebSoc",
        "Tech Lead, Kamakshi & HeForShe",
      ],
      description: DESCRIPTION,
      url: URL,
      image: "https://ververun.club/team/smit-portrait.webp",
      sameAs: [WEBSITE, ...socials.map((x) => x.href)],
      knowsAbout: [
        "Examlytics", "NEXelite Media", "Web development", "Technology leadership", "Next.js", "Supabase", "Growth marketing", "Community building"],
      alumniOf: [
        { "@type": "CollegeOrUniversity", name: "KIIT University" },
        { "@type": "CollegeOrUniversity", name: "IIT Madras" },
      ],
      worksFor: [
        {
          "@type": "SportsOrganization",
          name: "Verve Run Club",
          url: "https://ververun.club",
          sport: "Running",
        },
        {
          "@type": "Organization",
          name: "Examlytics",
          url: "https://examlytics.in",
          description: "AI-powered exam-prep platform for India's competitive entrance exams.",
        },
        {
          "@type": "Organization",
          name: "NEXelite Media",
          url: "https://nexelite.media",
        },
        { "@type": "Organization", name: "Kronicle DebSoc" },
        { "@type": "Organization", name: "Kamakshi & HeForShe" },
      ],
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Verve Run Club", item: "https://ververun.club" },
        { "@type": "ListItem", position: 2, name: "About", item: "https://ververun.club/about" },
        { "@type": "ListItem", position: 3, name: "Smit Bharat Patil", item: URL },
      ],
    },
  ],
};

export default function SmitPage() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-10 sm:px-8 sm:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }}
      />

      <nav aria-label="Breadcrumb" className="text-xs font-bold uppercase tracking-widest text-ink/50">
        <Link href="/about" className="hover:text-brick">
          About
        </Link>{" "}
        / <span className="text-brick">Smit</span>
      </nav>

      <Reveal className="mt-6 grid items-center gap-8 md:grid-cols-[1fr_0.8fr]">
        <div>
          <span className="inline-block rounded-full bg-brick px-3 py-1 text-[11px] font-extrabold uppercase tracking-widest text-cream">
            Director of Growth &amp; Technology
          </span>
          <h1 className="mt-4 font-display text-5xl leading-[0.92] tracking-tight text-ink sm:text-7xl">
            Smit Bharat <span className="text-brick">Patil</span>
          </h1>
          <p className="mt-5 text-lg text-ink/70">
            Full Stack Engineer and entrepreneur. I built the Verve website in
            two nights and help the community grow, from the first sign-up to
            the finish line scan.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={WEBSITE}
              rel="noopener"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-ink px-7 text-base font-semibold text-cream transition-colors hover:bg-ink-soft"
            >
              Visit smit.website <ArrowUpRight className="h-4 w-4" />
            </a>
            <Button href="/about" variant="outline-brick" size="lg">
              Meet the crew
            </Button>
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-sm rotate-2">
          <div className="absolute inset-0 translate-x-2 translate-y-2 rounded-3xl bg-brick" />
          <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border-2 border-ink">
            <Image
              src="/team/smit-portrait.webp"
              alt="Smit Bharat Patil, Director of Growth & Technology at Verve Run Club"
              fill
              priority
              sizes="(min-width: 768px) 340px, 90vw"
              className="object-cover object-top"
            />
          </div>
        </div>
      </Reveal>

      <Reveal className="mt-10 grid grid-cols-3 gap-3">
        {[
          ["2 nights", "to build the Verve site"],
          ["~₹10,000", "from turning free runs into paid events"],
          ["5+", "products shipped"],
        ].map(([n, l]) => (
          <div key={n} className="rounded-2xl bg-ink p-4 text-center text-cream">
            <p className="font-display text-2xl text-amber-300 sm:text-4xl">{n}</p>
            <p className="mt-1 text-[11px] text-cream/70 sm:text-sm">{l}</p>
          </div>
        ))}
      </Reveal>

      <Reveal delay={0.05} className="mt-14">
        <h2 className="font-display text-3xl tracking-wide text-ink">What I do</h2>
        <p className="mt-3 text-ink/70">
          As Director of Growth & Technology at Verve, I own two things: the
          product and the pipeline. On the product side that means the website,
          ticketing, payments and race-day tools every runner touches. On the
          growth side it means launching runs, pricing seats, and getting the
          word out so the community keeps showing up.
        </p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            ["Product", "Ship and maintain ververun.club end to end."],
            ["Growth", "Run launches, early-bird pricing and announcements."],
            ["Operations tech", "Tools that make race day smooth for the crew."],
          ].map(([t, b]) => (
            <li key={t} className="rounded-2xl border border-ink/10 bg-white/60 p-4">
              <p className="text-xs font-bold uppercase tracking-widest text-brick">{t}</p>
              <p className="mt-1 text-sm text-ink/70">{b}</p>
            </li>
          ))}
        </ul>
      </Reveal>

      <section className="mt-14" aria-labelledby="built">
        <Reveal>
          <h2 id="built" className="font-display text-3xl tracking-wide text-ink">
            What I&apos;ve built for Verve
          </h2>
          <p className="mt-3 text-ink/70">
            The club&apos;s whole digital home, built and shipped run by run.
          </p>
        </Reveal>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {built.map((b, i) => (
            <Reveal key={b.title} delay={(i % 2) * 0.06}>
              <div className="h-full rounded-2xl border-2 border-ink bg-cream p-5 shadow-[5px_5px_0_0_var(--color-brick)]">
                <b.icon className="h-6 w-6 text-brick" />
                <h3 className="mt-3 font-display text-xl tracking-wide text-ink">{b.title}</h3>
                <p className="mt-1.5 text-sm text-ink/70">{b.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <Reveal className="mt-14">
        <h2 className="font-display text-3xl tracking-wide text-ink">Built with</h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {stack.map((t) => (
            <li key={t} className="rounded-full border-2 border-ink px-3 py-1 text-xs font-bold uppercase tracking-wide text-ink">{t}</li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-ink/70">
          Beyond Verve, I am Founder &amp; CEO of Examlytics, an AI-powered exam-prep platform
          for India&apos;s competitive entrance exams, a Full Stack Engineer at NEXelite
          Media, and Tech Lead at Kronicle DebSoc and Kamakshi &amp; HeForShe. I study
          Computer Science at KIIT and Data Science at IIT Madras.
        </p>
      </Reveal>

      <Reveal className="mt-14">
        <h2 className="font-display text-3xl tracking-wide text-ink">Growth, not just code</h2>
        <div className="mt-4 flex gap-4 rounded-2xl bg-ink p-5 text-cream">
          <Megaphone className="mt-1 h-6 w-6 shrink-0 text-amber-300" />
          <p className="text-sm text-cream/80">
            From the mystery-drop reveals to early-bird tiers that reward the
            first runners in, I shape how each run launches: the pricing, the
            countdowns, the announcements and the link previews you see when a
            run is shared.
          </p>
        </div>
      </Reveal>

      <Reveal className="mt-14 rounded-3xl bg-brick p-8 text-center text-cream">
        <h2 className="font-display text-3xl tracking-wide sm:text-4xl">
          Want to see more of my work?
        </h2>
        <p className="mx-auto mt-2 max-w-md text-cream/80">
          My personal site has my projects, writing and how to reach me.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <a
            href={WEBSITE}
            rel="noopener"
            className="inline-flex h-12 items-center gap-2 rounded-full bg-cream px-7 text-base font-semibold text-brick transition-colors hover:bg-cream-dim"
          >
            smit.website <ArrowUpRight className="h-4 w-4" />
          </a>
          <Button href="/runs" variant="outline-cream" size="lg">
            Find a run
          </Button>
        </div>
        <ul className="mt-5 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm font-semibold">
          {socials.map((x) => (
            <li key={x.label}>
              <a href={x.href} target="_blank" rel="noopener noreferrer me" className="underline decoration-cream/40 underline-offset-4 hover:decoration-cream">
                {x.label}
              </a>
            </li>
          ))}
        </ul>
      </Reveal>
    </div>
  );
}
