import Kicker from "@/components/festive/Kicker";
import { clsx } from "clsx";
import Reveal from "@/components/ui/Reveal";
import Button from "@/components/ui/Button";
import { CHRISTMAS } from "@/lib/festive";

const steps = [
  { n: "01", title: "Pick a run", body: "Browse the upcoming runs and find the one that fits your week." },
  { n: "02", title: "Lock it in", body: "Sign in and grab your spot. It takes less than a minute." },
  { n: "03", title: "Show up and run", body: "Every pace, every background. The pack has your back." },
];

export default function HowItWorks() {
  return (
    // Festive season: a full-bleed Christmas-red band, each step a wrapped present
    <section className={clsx(CHRISTMAS && "relative bg-xmas text-cream")}>
      {CHRISTMAS && (
        <>
          <div aria-hidden className="candy-cane absolute inset-x-0 top-0 h-2.5" />
          <div aria-hidden className="candy-cane absolute inset-x-0 bottom-0 h-2.5" />
          <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
            {Array.from({ length: 14 }).map((_, i) => (
              <span
                key={i}
                className="twinkle absolute text-gold/70"
                style={{
                  left: `${(i * 37) % 100}%`,
                  top: `${10 + ((i * 53) % 80)}%`,
                  fontSize: `${8 + (i % 3) * 4}px`,
                  animationDelay: `${(i % 5) * 0.5}s`,
                }}
              >
                ✦
              </span>
            ))}
          </div>
        </>
      )}
      <div className="relative mx-auto max-w-6xl px-6 py-16 sm:px-8 sm:py-24">
        <Reveal>
          <Kicker onDark={CHRISTMAS}>How it works</Kicker>
          <h2
            className={clsx(
              "mt-3 font-display text-4xl leading-[0.95] tracking-tight sm:text-5xl md:text-6xl",
              CHRISTMAS ? "text-cream" : "text-ink"
            )}
          >
            From couch to{" "}
            <span className={CHRISTMAS ? "text-gold" : "text-brick"}>pack</span> in 3 steps
          </h2>
        </Reveal>
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.n}>
              <Reveal delay={i * 0.08} className="h-full">
                <div
                  className={clsx(
                    "group relative h-full overflow-hidden rounded-3xl border-2 border-ink bg-cream p-6 text-ink shadow-[6px_6px_0_0_var(--color-ink)] transition-transform duration-300",
                    CHRISTMAS && "hover:-translate-y-1 hover:rotate-[-0.6deg]"
                  )}
                >
                  {CHRISTMAS && (
                    <>
                      {/* ribbon down the side + a bow, like a wrapped present */}
                      <span aria-hidden className="absolute inset-y-0 right-10 w-4 bg-gradient-to-r from-[#c9952f] via-[#f3d27a] to-[#c9952f] opacity-90" />
                      <span aria-hidden className="absolute -top-1 right-[1.6rem] text-3xl transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110">
                        🎀
                      </span>
                    </>
                  )}
                  {!CHRISTMAS && (
                    <span aria-hidden className="absolute -right-2 -top-4 font-display text-8xl leading-none text-brick/15">
                      {s.n}
                    </span>
                  )}
                  <span
                    className={clsx(
                      "relative inline-flex h-10 w-10 items-center justify-center rounded-full font-display text-lg text-cream",
                      CHRISTMAS ? "bg-xmas" : "bg-brick"
                    )}
                  >
                    {i + 1}
                  </span>
                  <h3 className="relative mt-4 pr-12 font-display text-2xl tracking-wide text-ink">{s.title}</h3>
                  <p className="relative mt-2 pr-12 text-sm text-ink/70">{s.body}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
        <Reveal delay={0.2} className="mt-8">
          <Button href="/runs" variant={CHRISTMAS ? "cream" : "brick"} size="lg">
            Find my run
          </Button>
        </Reveal>
      </div>
    </section>
  );
}
