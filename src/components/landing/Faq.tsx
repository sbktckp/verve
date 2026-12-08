import Kicker from "@/components/festive/Kicker";
import { clsx } from "clsx";
import Reveal from "@/components/ui/Reveal";
import { CHRISTMAS } from "@/lib/festive";

const festiveFaqs = [
  {
    q: "What's the festive duo run?",
    a: "A quick 5K on Sunday 13 December, 8:30 AM at Campus 25, with Chaska and Vāyun. One ticket covers you and your plus-one: duo wristbands, free tiramisu, free Red Bull, post-run games and prizes. Both of you need a Verve account.",
  },
];

const faqs = [
  { q: "Do I need to be fast?", a: "No. Every pace and every background is welcome. That is the whole point of the pack." },
  { q: "How do I join a run?", a: "Sign in, open Runs and lock in a spot on the run you want. That's it." },
  { q: "Where do you run?", a: "Around Bhubaneswar, East India. Each run page lists the exact venue and time." },
  { q: "Is it only running?", a: "Runs are the core, but we also host football, cricket and pickleball socials." },
];

export default function Faq() {
  const list = CHRISTMAS ? [...festiveFaqs, ...faqs] : faqs;
  return (
    <section className="mx-auto max-w-3xl px-6 py-16 sm:px-8 sm:py-24">
      <Reveal>
        <Kicker>Questions</Kicker>
        <h2 className="mt-3 font-display text-4xl leading-[0.95] tracking-tight text-ink sm:text-5xl">
          Quick answers
        </h2>
      </Reveal>
      <div className="mt-8 space-y-3">
        {list.map((f, i) => (
          <details
            key={f.q}
            className={clsx(
              "group rounded-2xl border-2 border-ink bg-cream",
              CHRISTMAS
                ? i % 2
                  ? "shadow-[4px_4px_0_0_var(--color-pine)]"
                  : "shadow-[4px_4px_0_0_var(--color-xmas)]"
                : "shadow-[4px_4px_0_0_var(--color-ink)]"
            )}
          >
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-display text-lg tracking-wide text-ink [&::-webkit-details-marker]:hidden">
              {f.q}
              {CHRISTMAS ? (
                // a bauble that spins open
                <span aria-hidden className="relative flex shrink-0 flex-col items-center">
                  <span className="h-1.5 w-2.5 rounded-sm bg-[#b5a37a]" />
                  <span
                    className={clsx(
                      "flex h-8 w-8 items-center justify-center rounded-full text-lg text-cream shadow-[inset_-3px_-4px_6px_rgb(0_0_0/0.25)] transition-transform duration-300 group-open:rotate-45",
                      i % 2 ? "bg-pine" : "bg-xmas"
                    )}
                  >
                    +
                  </span>
                </span>
              ) : (
                <span
                  aria-hidden
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brick text-lg text-cream transition-transform group-open:rotate-45"
                >
                  +
                </span>
              )}
            </summary>
            <p className="px-5 pb-5 text-sm text-ink/70">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
