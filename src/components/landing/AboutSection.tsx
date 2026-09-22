import Reveal from "@/components/ui/Reveal";
import SunDivider from "@/components/ui/SunDivider";
import CountUp from "@/components/ui/CountUp";

const stats = [
  { value: "900+", label: "Active runners" },
  { value: "4", label: "Runs / month" },
  { value: "20+", label: "Events hosted" },
];

export default function AboutSection() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-16 sm:px-8 sm:py-24">
      <Reveal>
        <span className="text-xs font-bold uppercase tracking-widest text-brick">
          About Verve
        </span>
        <h2 className="mt-3 max-w-2xl font-display text-4xl leading-[0.95] tracking-tight text-ink sm:text-5xl md:text-6xl">
          More than a running club. It&apos;s a whole movement.
        </h2>
        <p className="mt-5 max-w-xl text-base text-ink/70 sm:text-lg">
          What began as a small group chasing sunrise miles has grown into
          one of East India&apos;s most active running communities, lowkey
          unmatched. Nine hundred runners strong, spanning every pace and
          background, brought together by a shared standard: show up, put in
          the work, and hype each other up the whole way. That&apos;s just how we do it.
        </p>
      </Reveal>

      <Reveal delay={0.1} className="mt-12 grid grid-cols-3 gap-4 sm:mt-16 sm:gap-8">
        {stats.map((s) => (
          <div
            key={s.label}
            className="text-center transition-transform duration-300 hover:-translate-y-1 sm:text-left"
          >
            <CountUp
              value={s.value}
              className="font-display text-4xl text-brick sm:text-5xl"
            />
            <p className="mt-1 text-xs font-medium uppercase tracking-wide text-ink/60 sm:text-sm">
              {s.label}
            </p>
          </div>
        ))}
      </Reveal>

      <SunDivider className="mt-16 text-ink sm:mt-20" />
    </section>
  );
}
