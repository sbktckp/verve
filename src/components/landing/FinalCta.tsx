import Reveal from "@/components/ui/Reveal";
import Button from "@/components/ui/Button";
import Snowflake from "@/components/festive/Snowflake";
import { CHRISTMAS } from "@/lib/festive";

export default function FinalCta() {
  return (
    <section className="px-6 pb-16 sm:px-8 sm:pb-24">
      <Reveal className={`relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] border-2 border-ink ${CHRISTMAS ? "bg-xmas" : "bg-brick"} p-8 text-center text-cream shadow-[8px_8px_0_0_var(--color-ink)] sm:p-14`}>
        {CHRISTMAS && (
          <>
            <span className="snowcap" />
            {/* baubles hanging from the top edge */}
            {[
              { left: "8%", len: 34, c: "#e0b14a" },
              { left: "16%", len: 58, c: "#fffaf0" },
              { left: "84%", len: 46, c: "#1f5c3a" },
              { left: "92%", len: 26, c: "#e0b14a" },
            ].map((b, i) => (
              <span
                key={i}
                aria-hidden
                className="xmas-sway pointer-events-none absolute top-0 hidden flex-col items-center sm:flex"
                style={{ left: b.left, animationDelay: `${i * 0.7}s` }}
              >
                <span className="w-px bg-cream/50" style={{ height: b.len }} />
                <span className="h-1.5 w-2 rounded-sm bg-[#b5a37a]" />
                <span
                  className="h-7 w-7 rounded-full shadow-[inset_-4px_-5px_8px_rgb(0_0_0/0.3)]"
                  style={{ background: b.c }}
                />
              </span>
            ))}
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
