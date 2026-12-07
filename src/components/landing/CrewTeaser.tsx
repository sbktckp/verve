import Kicker from "@/components/festive/Kicker";
import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/ui/Reveal";
import { team } from "@/lib/team";
import { CHRISTMAS } from "@/lib/festive";
import SantaHat from "@/components/festive/SantaHat";

export default function CrewTeaser() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-16 sm:px-8 sm:py-24">
      <Reveal>
        <Kicker>The crew</Kicker>
        <h2 className="mt-3 max-w-2xl font-display text-4xl leading-[0.95] tracking-tight text-ink sm:text-5xl md:text-6xl">
          The people behind the <span className={CHRISTMAS ? "text-xmas" : "text-brick"}>pace</span>
        </h2>
      </Reveal>
      <div className="mt-10 grid grid-cols-3 gap-5 sm:grid-cols-6">
        {team.map((m, i) => (
          <Reveal key={m.slug} delay={i * 0.05}>
            <Link
              href={m.pageHref ?? m.href}
              {...(m.pageHref ? {} : { target: "_blank", rel: "noopener noreferrer" })}
              aria-label={m.pageHref ? `${m.name}, more about ${m.name.split(" ")[0]}` : `${m.name} on Instagram`}
              className="group block text-center"
            >
              <div className="relative mx-auto w-full max-w-[110px] transition-transform duration-300 group-hover:-translate-y-1">
                <div className={`relative aspect-square w-full overflow-hidden rounded-full border-2 border-ink ${CHRISTMAS ? "shadow-[4px_4px_0_0_var(--color-xmas)]" : "shadow-[4px_4px_0_0_var(--color-brick)]"}`}>
                  <Image src={m.photo} alt={m.name} fill sizes="110px" className="object-cover" />
                </div>
                {CHRISTMAS && (
                  <SantaHat className="santa-hat pointer-events-none absolute -left-2 -top-5 h-[42%] w-[58%] origin-bottom-right -rotate-[18deg] drop-shadow-md" />
                )}
              </div>
              <p className="mt-3 text-xs font-extrabold leading-tight text-ink">{m.name.split(" ")[0]}</p>
            </Link>
          </Reveal>
        ))}
      </div>
      <Reveal delay={0.2} className="mt-8">
        <Link
          href="/about"
          className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-ink px-5 py-3 text-xs font-extrabold uppercase tracking-widest text-ink transition-transform hover:-translate-y-0.5 active:scale-95"
        >
          Meet the whole crew →
        </Link>
      </Reveal>
    </section>
  );
}
