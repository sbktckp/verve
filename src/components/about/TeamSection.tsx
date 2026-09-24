"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowUpRight, RotateCw } from "lucide-react";
import { team, type TeamMember } from "@/lib/team";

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
  const Icon = m.internal ? ArrowUpRight : Instagram;
  const linkClass =
    "inline-flex items-center gap-2 rounded-full bg-cream px-4 py-2 text-xs font-bold uppercase tracking-wide text-brick transition-transform hover:scale-105 active:scale-95";
  const inner = (
    <>
      <Icon className="h-4 w-4" />
      {m.internal ? "My page" : "Instagram"}
    </>
  );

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
        onPointerEnter={(e) => e.pointerType === "mouse" && setFlipped(true)}
        onPointerLeave={(e) => e.pointerType === "mouse" && setFlipped(false)}
        onClick={(e) => {
          // Mouse users flip by hovering; taps (touch/pen) toggle.
          if ((e.nativeEvent as PointerEvent).pointerType !== "mouse") setFlipped((f) => !f);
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
        <div className="absolute inset-0 overflow-hidden rounded-3xl border-2 border-ink bg-ink shadow-[6px_6px_0_0_var(--color-brick)] [backface-visibility:hidden]">
          <Image
            src={m.photo}
            alt={`${m.name}, ${m.role} at Verve Run Club`}
            fill
            sizes="(min-width: 768px) 30vw, 46vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/10 to-transparent" />
          <span className="absolute left-3 top-3 rounded-full bg-brick px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-widest text-cream">
            {String(i + 1).padStart(2, "0")}
          </span>
          <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-cream/90 text-brick">
            <RotateCw className="h-4 w-4" />
          </span>
          <div className="absolute inset-x-0 bottom-0 p-4">
            <h3 className="font-display text-2xl leading-none tracking-wide text-cream sm:text-3xl">
              {m.name}
            </h3>
            <p className="mt-1.5 text-[11px] font-bold uppercase tracking-widest text-amber-300 sm:text-xs">
              {m.role}
            </p>
          </div>
        </div>

        {/* Back */}
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 overflow-hidden rounded-3xl border-2 border-ink bg-brick p-4 text-center text-cream shadow-[6px_6px_0_0_var(--color-ink)] [backface-visibility:hidden] [transform:rotateY(180deg)]">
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
          <p className="relative text-xs text-cream/80">{m.handle}</p>
          <div className="relative" onClick={(e) => e.stopPropagation()}>
            {m.internal ? (
              <Link href={m.href} className={linkClass}>
                {inner}
              </Link>
            ) : (
              <a
                href={m.href}
                target="_blank"
                rel="noopener noreferrer"
                className={linkClass}
              >
                {inner}
              </a>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function TeamSection() {
  const words = ["MEET THE CREW", "RUN TOGETHER", "NO CAP", "FLIP THE CARDS"];
  return (
    <div className="mt-8">
      <div className="-mx-6 overflow-hidden border-y-2 border-ink bg-brick py-2 sm:-mx-8">
        <div className="flex w-max animate-marquee gap-8 whitespace-nowrap font-display text-lg tracking-widest text-cream">
          {[...words, ...words, ...words, ...words].map((w, i) => (
            <span key={i} className="flex items-center gap-8">
              {w} <span className="text-amber-300">✦</span>
            </span>
          ))}
        </div>
      </div>
      <p className="mt-6 text-center text-xs font-bold uppercase tracking-widest text-ink/50">
        Hover or tap a card to flip it
      </p>
      <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 md:gap-x-6 md:gap-y-10 lg:-mx-16">
        {team.map((m, i) => (
          <Card key={m.slug} m={m} i={i} />
        ))}
      </div>
    </div>
  );
}
