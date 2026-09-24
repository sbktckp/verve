import Reveal from "@/components/ui/Reveal";

const faqs = [
  { q: "Do I need to be fast?", a: "No. Every pace and every background is welcome. That is the whole point of the pack." },
  { q: "How do I join a run?", a: "Sign in, open Runs and lock in a spot on the run you want. That's it." },
  { q: "Where do you run?", a: "Around Bhubaneswar, East India. Each run page lists the exact venue and time." },
  { q: "Is it only running?", a: "Runs are the core, but we also host football, cricket and pickleball socials." },
];

export default function Faq() {
  return (
    <section className="mx-auto max-w-3xl px-6 py-16 sm:px-8 sm:py-24">
      <Reveal>
        <span className="text-xs font-bold uppercase tracking-widest text-brick">Questions</span>
        <h2 className="mt-3 font-display text-4xl leading-[0.95] tracking-tight text-ink sm:text-5xl">
          Quick answers
        </h2>
      </Reveal>
      <div className="mt-8 space-y-3">
        {faqs.map((f) => (
          <details
            key={f.q}
            className="group rounded-2xl border-2 border-ink bg-cream shadow-[4px_4px_0_0_var(--color-ink)]"
          >
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-display text-lg tracking-wide text-ink [&::-webkit-details-marker]:hidden">
              {f.q}
              <span
                aria-hidden
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brick text-lg text-cream transition-transform group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <p className="px-5 pb-5 text-sm text-ink/70">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
