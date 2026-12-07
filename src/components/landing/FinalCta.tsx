import Reveal from "@/components/ui/Reveal";
import Button from "@/components/ui/Button";
import Snowflake from "@/components/festive/Snowflake";
import { CHRISTMAS } from "@/lib/festive";

export default function FinalCta() {
  return (
    <section className="px-6 pb-16 sm:px-8 sm:pb-24">
      <Reveal className="relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] border-2 border-ink bg-brick p-8 text-center text-cream shadow-[8px_8px_0_0_var(--color-ink)] sm:p-14">
        {CHRISTMAS && (
          <>
            <span className="snowcap" />
            <Snowflake
              spin
              className="pointer-events-none absolute -left-8 -top-8 h-32 w-32 text-cream/10"
            />
            <Snowflake
              spin
              className="pointer-events-none absolute -bottom-10 -right-6 h-40 w-40 text-cream/10"
            />
          </>
        )}
        <h2
          className={`relative font-display text-4xl leading-[0.95] tracking-tight sm:text-6xl ${CHRISTMAS ? "text-shimmer" : ""}`}
        >
          {CHRISTMAS ? "Run it back into the new year." : "Your pace. Our pack."}
        </h2>
        <p className="relative mx-auto mt-4 max-w-md text-sm text-cream/85 sm:text-base">
          {CHRISTMAS
            ? "Merry Christmas from the pack. Lace up, lock in a run and come through."
            : "Lace up, lock in a run and come through."}
        </p>
        <div className="relative mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button href="/runs" variant="cream" size="lg">
            Lock in a run
          </Button>
          <Button href="/about" variant="outline-cream" size="lg">
            Meet the crew
          </Button>
        </div>
      </Reveal>
    </section>
  );
}
