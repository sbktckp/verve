import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/ui/Reveal";
import { team } from "@/lib/team";

export default function CrewTeaser() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-16 sm:px-8 sm:py-24">
      <Reveal>
        <span className="text-xs font-bold uppercase tracking-widest text-brick">The crew</span>
        <h2 className="mt-3 max-w-2xl font-display text-4xl leading-[0.95] tracking-tight text-ink sm:text-5xl md:text-6xl">
          The people behind the <span className="text-brick">pace</span>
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
              <div className="relative mx-auto aspect-square w-full max-w-[110px] overflow-hidden rounded-full border-2 border-ink shadow-[4px_4px_0_0_var(--color-brick)] transition-transform duration-300 group-hover:-translate-y-1">
                <Image src={m.photo} alt={m.name} fill sizes="110px" className="object-cover" />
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
