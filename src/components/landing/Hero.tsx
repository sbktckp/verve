"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import Button from "@/components/ui/Button";
import GrainOverlay from "@/components/ui/GrainOverlay";
import Sunburst from "@/components/ui/Sunburst";
import RunnerGroup from "./RunnerGroup";
import { useAuth } from "@/lib/store";
import { ALBUMS, photoById } from "@/lib/gallery";
import { CHRISTMAS } from "@/lib/festive";
import Snowflake from "@/components/festive/Snowflake";
import ChristmasCountdown from "@/components/festive/ChristmasCountdown";

const LINE_ONE = ["VERVE", "FOR", "ALL,"];
const LINE_TWO = ["ALL", "OF", "VERVE"];

// Each word rises out of a clipped box, so the headline reads as a
// staggered "cut-in" instead of one block fading up.
function Word({
  children,
  delay,
  className,
}: {
  children: string;
  delay: number;
  className?: string;
}) {
  return (
    <span className="inline-block overflow-hidden pb-[0.06em]">
      <motion.span
        initial={{ y: "110%", rotate: 4 }}
        animate={{ y: "0%", rotate: 0 }}
        transition={{ duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] }}
        className={`inline-block ${className ?? ""}`}
      >
        {children}
      </motion.span>
    </span>
  );
}

export default function Hero() {
  const { user, ready } = useAuth();
  const heroPhoto = photoById(ALBUMS[0], "02");
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  // Content eases up and fades as the hero scrolls out — a cheap but
  // effective parallax that makes the section feel alive, not static.
  const contentY = useTransform(scrollYProgress, [0, 1], [0, -80]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const sunburstRotate = useTransform(scrollYProgress, [0, 1], [0, 45]);

  return (
    <section
      ref={sectionRef}
      className="relative isolate flex min-h-[calc(100svh-5rem)] flex-col overflow-hidden bg-brick text-cream md:min-h-[100svh]"
    >
      <GrainOverlay />

      {/* faint oversized sunburst, upper-right — spins on its own and also
          tracks scroll so it feels tied to the page, not just decorative */}
      <motion.div
        style={{ rotate: sunburstRotate }}
        className="pointer-events-none absolute -right-24 -top-24 h-80 w-80"
      >
        <Sunburst spin spikes={16} className="h-full w-full text-cream opacity-[0.08]" />
      </motion.div>

      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col px-6 pt-10 sm:px-8"
      >
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex w-fit items-center gap-2 self-start rounded-full border border-cream/30 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-cream/80"
        >
          <motion.span
            animate={{ rotate: 360 }}
            transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
            className="inline-flex"
          >
            {CHRISTMAS ? (
              <Snowflake className="h-3.5 w-3.5" />
            ) : (
              <Sunburst className="h-3.5 w-3.5" spikes={10} />
            )}
          </motion.span>
          {CHRISTMAS ? (
            <ChristmasCountdown />
          ) : (
            <>East India&apos;s Premier Running Club (no cap)</>
          )}
        </motion.div>

        <div className="mt-6 flex flex-1 flex-col gap-10 sm:mt-8 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
          <div className="flex flex-col items-start text-left">
            <h1
            aria-label="Verve for all, all of Verve"
            className="group font-display text-[min(10vw,7.5rem)] leading-[0.88] tracking-tight"
          >
            <span className="flex flex-wrap gap-x-[0.25em]" aria-hidden>
              {LINE_ONE.map((w, i) => (
                <Word key={w} delay={0.05 + i * 0.09}>
                  {w}
                </Word>
              ))}
            </span>
            <span
              className="mt-[0.04em] flex flex-wrap items-center gap-x-[0.25em]"
              aria-hidden
            >
              {LINE_TWO.map((w, i) => (
                <Word
                  key={w + i}
                  delay={0.35 + i * 0.09}
                  className="text-outline transition-colors duration-500 group-hover:text-cream"
                >
                  {w}
                </Word>
              ))}
              <motion.span
                initial={{ opacity: 0, scale: 0.4 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.7 }}
                className="inline-flex h-[0.7em] w-[0.7em] text-cream"
              >
                <Sunburst spin spikes={14} className="h-full w-full" />
              </motion.span>
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.75 }}
            className="mt-8 max-w-md text-balance text-base text-cream/85 sm:text-lg"
          >
            Verve Run Club unites hundreds of runners across structured
            training sessions, race-day events, and a community that&apos;s
            actually built different. Every pace, every background, one pack, let&apos;s gooo.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.85 }}
            className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row"
          >
            {ready && user ? (
              <Button href="/runs" variant="cream" size="lg">
                Join a Run
              </Button>
            ) : (
              <Button href="/auth" variant="cream" size="lg">
                Sign In
              </Button>
            )}
          </motion.div>
        </div>

          {heroPhoto && (
            <motion.div
              initial={{ opacity: 0, y: 20, rotate: 8 }}
              animate={{ opacity: 1, y: 0, rotate: -4 }}
              transition={{ duration: 0.7, delay: 0.95, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ rotate: 0, scale: 1.03 }}
              className="w-[52%] max-w-[13rem] self-center sm:w-48 lg:w-[16rem] lg:max-w-none lg:shrink-0 xl:w-[18rem]"
            >
              <div className="rounded-[4px] bg-[#faf4e6] p-2 pb-7 shadow-[0_24px_50px_-16px_rgb(0_0_0/0.55)] lg:p-3 lg:pb-9">
                <div className="relative aspect-[2/3] overflow-hidden">
                  <Image
                    src={heroPhoto.src}
                    alt={heroPhoto.label}
                    fill
                    sizes="(min-width: 1024px) 300px, (min-width: 640px) 192px, 52vw"
                    placeholder="blur"
                    blurDataURL={heroPhoto.blur}
                    className="object-cover"
                    style={{ objectPosition: "50% 50%" }}
                  />
                </div>
                <p className="mt-2.5 text-center font-display text-sm uppercase tracking-wide text-ink/70 lg:text-base">
                  {heroPhoto.label}
                </p>
              </div>
            </motion.div>
          )}
        </div>

        <RunnerGroup className="relative mt-10 h-40 w-full sm:h-56 md:h-64" />
      </motion.div>

      {/* endless ticker repeating the tagline */}
      <div
        aria-hidden
        className="relative z-10 overflow-hidden border-y border-cream/20 bg-ink/10 py-2.5"
      >
        <motion.div
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
          className="flex w-max whitespace-nowrap"
        >
          {[0, 1].map((k) => (
            <div key={k} className="flex shrink-0 items-center">
              {Array.from({ length: 6 }).map((_, i) => (
                <span
                  key={i}
                  className="flex items-center font-display text-lg tracking-widest text-cream/90 sm:text-xl"
                >
                  {CHRISTMAS ? "MERRY RUNMAS" : "VERVE FOR ALL"}
                  {CHRISTMAS ? (
                    <Snowflake className="mx-5 h-4 w-4 text-cream/60" />
                  ) : (
                    <Sunburst spikes={8} className="mx-5 h-4 w-4 text-cream/60" />
                  )}
                  <span className="text-outline">
                    {CHRISTMAS ? "JINGLE ALL THE WAY" : "ALL OF VERVE"}
                  </span>
                  {CHRISTMAS ? (
                    <Snowflake className="mx-5 h-4 w-4 text-cream/60" />
                  ) : (
                    <Sunburst spikes={8} className="mx-5 h-4 w-4 text-cream/60" />
                  )}
                </span>
              ))}
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
