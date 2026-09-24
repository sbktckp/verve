import Reveal from "@/components/ui/Reveal";
import Button from "@/components/ui/Button";

const steps = [
  { n: "01", title: "Pick a run", body: "Browse the upcoming runs and find the one that fits your week." },
  { n: "02", title: "Lock it in", body: "Sign in and grab your spot. It takes less than a minute." },
  { n: "03", title: "Show up and run", body: "Every pace, every background. The pack has your back." },
];

export default function HowItWorks() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-16 sm:px-8 sm:py-24">
      <Reveal>
        <span className="text-xs font-bold uppercase tracking-widest text-brick">How it works</span>
        <h2 className="mt-3 font-display text-4xl leading-[0.95] tracking-tight text-ink sm:text-5xl md:text-6xl">
          From couch to <span className="text-brick">pack</span> in 3 steps
        </h2>
      </Reveal>
      <ol className="mt-10 grid gap-5 md:grid-cols-3">
        {steps.map((s, i) => (
          <li key={s.n}>
            <Reveal delay={i * 0.08} className="h-full">
              <div className="relative h-full overflow-hidden rounded-3xl border-2 border-ink bg-cream p-6 shadow-[6px_6px_0_0_var(--color-ink)]">
                <span aria-hidden className="absolute -right-2 -top-4 font-display text-8xl leading-none text-brick/15">
                  {s.n}
                </span>
                <span className="relative inline-flex h-10 w-10 items-center justify-center rounded-full bg-brick font-display text-lg text-cream">
                  {i + 1}
                </span>
                <h3 className="relative mt-4 font-display text-2xl tracking-wide text-ink">{s.title}</h3>
                <p className="relative mt-2 text-sm text-ink/70">{s.body}</p>
              </div>
            </Reveal>
          </li>
        ))}
      </ol>
      <Reveal delay={0.2} className="mt-8">
        <Button href="/runs" variant="brick" size="lg">
          Find my run
        </Button>
      </Reveal>
    </section>
  );
}
