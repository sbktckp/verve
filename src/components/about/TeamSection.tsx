"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useScroll } from "framer-motion";
import { ArrowUpRight, RotateCw } from "lucide-react";
import { team, departments, type CrewMember, type TeamMember } from "@/lib/team";

function Instagram({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
    </svg>
  );
}

const tilts = [-2.5, 2, -1.5, 2.5, -2, 1.5];

function Card({ m, i }: { m: TeamMember; i: number }) {
  const [flipped, setFlipped] = useState(false);
  const isMouse = useRef(false);
  const linkClass =
    "inline-flex items-center gap-2 rounded-full bg-cream px-4 py-2 text-xs font-bold uppercase tracking-wide text-brick transition-transform hover:scale-105 active:scale-95";

  return (
    <motion.div
      initial={{ opacity: 0, y: 40, rotate: tilts[i] * 2 }}
      whileInView={{ opacity: 1, y: 0, rotate: tilts[i] }}
      whileHover={{ rotate: 0, scale: 1.03 }}
      viewport={{ once: true, margin: "-8% 0px" }}
      transition={{ duration: 0.6, delay: (i % 3) * 0.08, ease: [0.16, 1, 0.3, 1] }}
      className="group [perspective:1200px]"
    >
      <div
        role="button"
        tabIndex={0}
        aria-pressed={flipped}
        aria-label={`${m.name}, ${m.role}. Flip card`}
        onPointerDown={(e) => {
          isMouse.current = e.pointerType === "mouse";
        }}
        onPointerEnter={(e) => e.pointerType === "mouse" && setFlipped(true)}
        onPointerLeave={(e) => e.pointerType === "mouse" && setFlipped(false)}
        onClick={() => {
          // Mouse users flip by hovering; taps (touch/pen) toggle.
          if (!isMouse.current) setFlipped((f) => !f);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setFlipped((f) => !f);
          }
        }}
        className={`relative aspect-[4/5] w-full cursor-pointer rounded-3xl outline-none transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] [transform-style:preserve-3d] focus-visible:ring-4 focus-visible:ring-brick/50 ${
          flipped ? "[transform:rotateY(180deg)]" : ""
        }`}
      >
        {/* Front */}
        <div className="absolute inset-0 overflow-hidden rounded-3xl border-2 border-ink bg-ink shadow-[6px_6px_0_0_var(--color-brick)] [backface-visibility:hidden] [-webkit-backface-visibility:hidden]">
          <Image
            src={m.photo}
            alt={`${m.name}, ${m.role} at Verve Run Club`}
            fill
            sizes="(min-width: 768px) 30vw, 46vw"
            className="object-cover object-[50%_15%] saturate-110 transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/95 via-ink/25 via-[38%] to-transparent to-[65%]" />
          <div className="grain-overlay" />
          <div className="pointer-events-none absolute -inset-y-4 -left-1/2 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-1000 group-hover:translate-x-[420%]" />
          <span className="absolute left-3 top-3 rounded-full bg-brick px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-widest text-cream">
            {String(i + 1).padStart(2, "0")}
          </span>
          <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-cream/90 text-brick">
            <RotateCw className="h-4 w-4" />
          </span>
          <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4">
            <h3 className="font-display text-[clamp(1rem,4.6vw,1.4rem)] leading-[1.05] tracking-wide text-cream md:text-2xl">
              {m.name}
            </h3>
            <p className="mt-1 text-[10px] font-bold uppercase leading-tight tracking-wider text-amber-300 sm:text-xs">
              {m.role}
            </p>
          </div>
        </div>

        {/* Back */}
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 overflow-hidden rounded-3xl border-2 border-ink bg-brick p-4 text-center text-cream shadow-[6px_6px_0_0_var(--color-ink)] [backface-visibility:hidden] [-webkit-backface-visibility:hidden] [transform:rotateY(180deg)]">
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-amber-300/30 blur-2xl" />
          <div className="absolute -bottom-12 -left-10 h-44 w-44 rounded-full bg-brick-dark blur-xl" />
          <div className="relative h-20 w-20 overflow-hidden rounded-full border-4 border-cream sm:h-24 sm:w-24">
            <Image src={m.photo} alt="" fill sizes="96px" className="object-cover" />
          </div>
          <div className="relative">
            <h3 className="font-display text-xl leading-none tracking-wide sm:text-2xl">
              {m.name}
            </h3>
            <p className="mt-1 text-[11px] font-bold uppercase tracking-widest text-amber-300">
              {m.role}
            </p>
          </div>
          <p className="relative rounded-full bg-ink/25 px-3 py-1 text-xs font-semibold tracking-wide text-cream">{m.handle}</p>
          <div className="absolute inset-x-0 bottom-0 flex h-3">
            {Array.from({ length: 16 }).map((_, k) => (
              <span key={k} className={`h-3 flex-1 ${k % 2 ? "bg-cream" : "bg-ink"}`} />
            ))}
          </div>
          <div className="relative" onClick={(e) => e.stopPropagation()}>
            <a href={m.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
              <Instagram className="h-4 w-4" />
              Instagram
            </a>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function CrewCard({ m }: { m: CrewMember }) {
  const [flipped, setFlipped] = useState(false);
  const isMouse = useRef(false);
  return (
    <div className="[perspective:1000px]">
      <div
        role="button"
        tabIndex={0}
        aria-pressed={flipped}
        aria-label={`${m.name}, ${m.role}. Flip card`}
        onPointerDown={(e) => {
          isMouse.current = e.pointerType === "mouse";
        }}
        onPointerEnter={(e) => e.pointerType === "mouse" && setFlipped(true)}
        onPointerLeave={(e) => e.pointerType === "mouse" && setFlipped(false)}
        onClick={() => {
          if (!isMouse.current) setFlipped((f) => !f);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setFlipped((f) => !f);
          }
        }}
        className={`relative h-44 w-full cursor-pointer rounded-2xl outline-none transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] [transform-style:preserve-3d] focus-visible:ring-4 focus-visible:ring-brick/50 ${
          flipped ? "[transform:rotateY(180deg)]" : ""
        }`}
      >
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-2xl border-2 border-ink bg-cream p-3 text-center shadow-[4px_4px_0_0_var(--color-ink)] [backface-visibility:hidden] [-webkit-backface-visibility:hidden]">
          {m.photo ? (
            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border-2 border-ink">
              <Image src={m.photo} alt={m.name} fill sizes="56px" className="object-cover" />
            </div>
          ) : (
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-dashed border-ink/30 bg-ink/5 font-display text-xl text-ink/30">
              {m.name[0]}
            </div>
          )}
          <h4 className="font-display text-lg leading-tight tracking-wide text-ink">{m.name}</h4>
          <p className="text-[10px] font-extrabold uppercase tracking-widest text-brick">{m.role}</p>
          <p className="text-xs leading-snug text-ink/70">{m.duties}</p>
          <RotateCw className="absolute right-2 top-2 h-3.5 w-3.5 text-ink/40" />
        </div>
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-ink bg-brick p-3 text-center text-cream shadow-[4px_4px_0_0_var(--color-ink)] [backface-visibility:hidden] [-webkit-backface-visibility:hidden] [transform:rotateY(180deg)]">
          <h4 className="font-display text-lg leading-tight tracking-wide">{m.name}</h4>
          {m.instagram ? (
            <a
              href={`https://www.instagram.com/${m.instagram}/`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-cream px-3 py-2 text-[11px] font-bold tracking-wide text-brick transition-transform hover:scale-105 active:scale-95"
            >
              <Instagram className="h-4 w-4 shrink-0" />
              <span className="truncate">@{m.instagram}</span>
            </a>
          ) : (
            <p className="rounded-full bg-ink/25 px-3 py-1 text-xs font-semibold tracking-wide">Instagram coming soon</p>
          )}
        </div>
      </div>
    </div>
  );
}

function Lead({ slug }: { slug: string }) {
  const i = team.findIndex((m) => m.slug === slug);
  return (
    <div className="mx-auto w-full max-w-[210px] sm:mx-0">
      <Card m={team[i]} i={i} />
    </div>
  );
}

function Group({ lead, crew, tags }: { lead: string; crew: CrewMember[]; tags?: string[] }) {
  const leader = team.find((m) => m.slug === lead);
  const pageHref = leader?.pageHref;
  const leadName = leader?.name.split(" ")[0];
  return (
    <div className={`grid gap-5 sm:grid-cols-[210px_1fr] ${crew.length === 0 ? "items-center" : "items-start"}`}>
      <Lead slug={lead} />
      {crew.length === 0 && tags && (
        <div className="grid content-start gap-3">
          {pageHref && (
            <Link
              href={pageHref}
              className="inline-flex w-fit items-center gap-2 rounded-full border-2 border-ink bg-brick px-4 py-2 text-xs font-extrabold uppercase tracking-wide text-cream shadow-[3px_3px_0_0_var(--color-ink)] transition-transform hover:-translate-y-0.5 active:scale-95"
            >
              <ArrowUpRight className="h-4 w-4" />
              More about {leadName}
            </Link>
          )}
        <ul className="grid content-start gap-3">
          {tags.map((x, n) => (
            <li key={x} className="flex items-center gap-3 rounded-2xl border-2 border-ink bg-cream p-3 shadow-[4px_4px_0_0_var(--color-ink)]">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brick font-display text-sm text-cream">{n + 1}</span>
              <span className="text-sm font-extrabold uppercase tracking-wide text-ink">{x}</span>
            </li>
          ))}
        </ul>
        </div>
      )}
      {crew.length > 0 && (
        <div className="grid content-start gap-3 min-[1000px]:grid-cols-2">
          {crew.map((m) => (
            <CrewCard key={m.name} m={m} />
          ))}
        </div>
      )}
    </div>
  );
}

const accents: Record<string, { chip: string; marker: string; box: string }> = {
  growth: {
    chip: "bg-brick text-cream",
    marker: "bg-brick text-cream",
    box: "bg-brick/10 shadow-[8px_8px_0_0_var(--color-brick)]",
  },
  marketing: {
    chip: "bg-amber-300 text-ink",
    marker: "bg-amber-300 text-ink",
    box: "bg-amber-300/15 shadow-[8px_8px_0_0_var(--color-ink)]",
  },
  operations: {
    chip: "bg-ink text-cream",
    marker: "bg-ink text-cream",
    box: "bg-ink/[0.05] shadow-[8px_8px_0_0_var(--color-ink)]",
  },
  sales: {
    chip: "bg-emerald-600 text-cream",
    marker: "bg-emerald-600 text-cream",
    box: "bg-emerald-600/10 shadow-[8px_8px_0_0_var(--color-ink)]",
  },
};

function headcount(d: (typeof departments)[number]) {
  return 1 + d.crew.length + (d.subTeam ? 1 + d.subTeam.crew.length : 0);
}

export default function TeamSection() {
  const words = ["MEET THE CREW", "RUN TOGETHER", "NO CAP", "FLIP THE CARDS"];
  const trackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start 70%", "end 60%"],
  });
  const total = 1 + departments.reduce((n, d) => n + headcount(d), 0);

  return (
    <div className="mt-8">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <h3 className="font-display text-4xl leading-[0.9] tracking-tight text-ink sm:text-6xl">
          THE <span className="text-brick">CREW</span>
          <span className="ml-2 inline-block -rotate-6 rounded-md bg-ink px-2 py-0.5 align-middle text-sm tracking-widest text-amber-300 sm:text-base">
            EST. 2025
          </span>
        </h3>
        <div className="flex gap-2 text-[11px] font-bold uppercase tracking-widest">
          <span className="rounded-full border-2 border-ink px-3 py-1">{total} humans</span>
          <span className="rounded-full bg-brick px-3 py-1 text-cream">1 mission</span>
        </div>
      </div>
      <div className="-mx-6 overflow-hidden border-y-2 border-ink bg-brick py-2 sm:-mx-8">
        <div className="flex w-max animate-marquee gap-8 whitespace-nowrap font-display text-lg tracking-widest text-cream">
          {[...words, ...words, ...words, ...words].map((w, i) => (
            <span key={i} className="flex items-center gap-8">
              {w} <span className="text-amber-300">✦</span>
            </span>
          ))}
        </div>
      </div>

      <p className="mx-auto mt-6 max-w-md text-center text-sm font-semibold text-ink/70">
        Every run needs a route. Ours has one founder, four departments and a crew
        for every kilometre.
      </p>
      <p className="mt-2 text-center text-xs font-bold uppercase tracking-widest text-ink/50">
        Hover or tap any card to flip it
      </p>

      {/* Start line: the founder */}
      <div className="mt-6">
        <p className="mb-3 text-center text-[11px] font-extrabold uppercase tracking-widest text-brick">
          ★ Start line · Founder
        </p>
        <Lead slug="aditi" />
      </div>

      {/* Jump chips */}
      <nav aria-label="Departments" className="mt-8 flex flex-wrap justify-center gap-2">
        {departments.map((d, k) => (
          <a
            key={d.key}
            href={`#dept-${d.key}`}
            className={`rounded-full border-2 border-ink px-3 py-1 text-[11px] font-extrabold uppercase tracking-widest transition-transform hover:-translate-y-0.5 ${accents[d.key].chip}`}
          >
            KM {String(k + 1).padStart(2, "0")} · {d.name}
          </a>
        ))}
      </nav>

      {/* The route */}
      <div ref={trackRef} className="relative mt-8 md:pl-16">
        <div aria-hidden className="absolute bottom-0 left-5 top-0 hidden w-1 rounded-full bg-[repeating-linear-gradient(to_bottom,var(--color-ink)_0_10px,transparent_10px_20px)] opacity-25 md:block" />
        <motion.div
          aria-hidden
          style={{ scaleY: scrollYProgress }}
          className="absolute bottom-0 left-5 top-0 hidden w-1 origin-top rounded-full bg-brick md:block"
        />
        <div className="space-y-12">
          {departments.map((d, k) => {
            const a = accents[d.key];
            const head = team.find((m) => m.slug === d.lead);
            return (
              <section key={d.key} id={`dept-${d.key}`} className="relative scroll-mt-24">
                <div
                  aria-hidden
                  className={`absolute -left-16 top-4 hidden h-11 w-11 items-center justify-center rounded-full border-2 border-ink font-display text-sm tracking-wide md:flex ${a.marker}`}
                >
                  {String(k + 1).padStart(2, "0")}
                </div>
                <div className={`relative overflow-hidden rounded-3xl border-2 border-ink p-4 sm:p-6 ${a.box}`}>
                  <span
                    aria-hidden
                    className="pointer-events-none absolute -right-2 -top-6 font-display text-[9rem] leading-none text-ink/[0.06]"
                  >
                    {String(k + 1).padStart(2, "0")}
                  </span>
                  <header className="relative mb-5">
                    <p className="text-[10px] font-extrabold uppercase tracking-widest text-ink/50">
                      Kilometre {String(k + 1).padStart(2, "0")} · {headcount(d)} {headcount(d) === 1 ? "runner" : "runners"}
                    </p>
                    <h4 className={`mt-1 inline-block -rotate-1 rounded-md px-3 py-1 font-display text-3xl tracking-wide ${a.chip}`}>
                      {d.name}
                    </h4>
                    <p className="mt-2 text-sm font-semibold text-ink/70">{d.tagline}</p>
                    
                  </header>
                  <div className="relative">
                    <p className="mb-3 text-[10px] font-extrabold uppercase tracking-widest text-ink/50">
                      Head: {head?.name}
                      {d.crew.length > 0 && " · Team below"}
                    </p>
                    <Group lead={d.lead} crew={d.crew} tags={d.tags} />
                    {d.subTeam && (
                      <div className="mt-6 rounded-2xl border-2 border-dashed border-ink/40 bg-cream/60 p-3 sm:p-4">
                        <p className="mb-1 font-display text-xl tracking-wide text-ink">
                          {d.subTeam.name} <span className="text-brick">team</span>
                        </p>
                        <p className="mb-4 text-[10px] font-extrabold uppercase tracking-widest text-ink/50">
                          Head: {team.find((m) => m.slug === d.subTeam!.lead)?.name} · Team below
                        </p>
                        <Group lead={d.subTeam.lead} crew={d.subTeam.crew} />
                      </div>
                    )}
                  </div>
                </div>
              </section>
            );
          })}
        </div>
        <p className="mt-10 text-center font-display text-2xl tracking-wide text-ink">
          FINISH LINE: <span className="text-brick">YOU</span> 🏁
        </p>
        <p className="mt-1 text-center text-xs font-bold uppercase tracking-widest text-ink/50">
          Come run with us
        </p>
      </div>
    </div>
  );
}
