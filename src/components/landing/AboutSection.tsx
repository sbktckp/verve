import Kicker from "@/components/festive/Kicker";
import HiddenGift from "@/components/festive/HiddenGift";
import Reveal from "@/components/ui/Reveal";
import SunDivider from "@/components/ui/SunDivider";
import CountUp from "@/components/ui/CountUp";
import { CHRISTMAS } from "@/lib/festive";

const stats = [
  { value: "900+", label: "Active runners" },
  { value: "4", label: "Runs / month" },
  { value: "20+", label: "Events hosted" },
];

export default function AboutSection() {
  return (
    <section className="relative mx-auto max-w-6xl px-6 py-16 sm:px-8 sm:py-24">
      <HiddenGift id="home" className="absolute bottom-24 right-6 sm:bottom-32 sm:right-10" />
      <Reveal>
        <Kicker>
          About Verve
        </Kicker>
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
        {stats.map((s, i) =>
          CHRISTMAS ? (
            // festive: each stat hangs like a gift tag on a red string
            <div key={s.label} className="flex flex-col items-center sm:items-start">
              <span aria-hidden className="ml-0 h-6 w-0.5 bg-xmas sm:ml-8" />
              <div
                className={`xmas-sway relative w-full max-w-[13rem] rounded-2xl rounded-tl-[2.2rem] border-2 border-ink bg-cream px-4 pb-4 pt-7 text-center shadow-[4px_4px_0_0_var(--color-xmas)] sm:text-left`}
                style={{ animationDelay: `${i * 0.6}s`, animationDuration: `${3.6 + i * 0.5}s` }}
              >
                <span aria-hidden className="absolute left-1/2 top-2.5 h-3 w-3 -translate-x-1/2 rounded-full border-2 border-ink bg-cream-dim sm:left-8" />
                <CountUp
                  value={s.value}
                  className="font-display text-4xl text-xmas sm:text-5xl"
                />
                <p className="mt-1 text-[11px] font-bold uppercase tracking-wide text-ink/60 sm:text-sm">
                  {s.label}
                </p>
              </div>
            </div>
          ) : (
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
          )
        )}
      </Reveal>

      {!CHRISTMAS && <SunDivider className="mt-16 text-ink sm:mt-20" />}
    </section>
  );
}
