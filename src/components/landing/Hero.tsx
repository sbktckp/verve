"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import Button from "@/components/ui/Button";
import GrainOverlay from "@/components/ui/GrainOverlay";
import Sunburst from "@/components/ui/Sunburst";
import RunnerGroup from "./RunnerGroup";
import { useAuth } from "@/lib/store";

export default function Hero() {
  const { user, ready } = useAuth();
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
          className="inline-flex w-fit items-center gap-2 self-center rounded-full border border-cream/30 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-cream/80 sm:self-start"
        >
          <motion.span
            animate={{ rotate: 360 }}
            transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
            className="inline-flex"
          >
            <Sunburst className="h-3.5 w-3.5" spikes={10} />
          </motion.span>
          East India&apos;s Premier Running Club
        </motion.div>

        <div className="mt-6 flex flex-1 flex-col items-center text-center sm:mt-8 sm:items-start sm:text-left">
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.05 }}
            className="font-display text-[12vw] leading-[0.85] tracking-tight sm:text-6xl md:text-7xl lg:text-[6.5rem]"
          >
            VERVE FOR ALL,
            <br />
            <span className="text-outline">ALL OF VERVE</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="mt-6 max-w-md text-balance text-base text-cream/85 sm:text-lg"
          >
            Verve Run Club unites hundreds of runners across structured
            training sessions, race-day events, and a community built on
            discipline and belonging. Every pace, every background, one pack.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25 }}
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

        <RunnerGroup className="relative mt-10 h-40 w-full sm:h-56 md:h-64" />
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.6 }}
        className="relative z-10 flex justify-center pb-6"
      >
        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          className="h-8 w-5 rounded-full border-2 border-cream/50 p-1"
        >
          <div className="h-1.5 w-1.5 rounded-full bg-cream/70" />
        </motion.div>
      </motion.div>
    </section>
  );
}
