"use client";

import Image from "next/image";
import { useLayoutEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { clsx } from "clsx";
import type { GalleryPhoto } from "@/lib/gallery";
import Lightbox from "./Lightbox";

const SPROCKETS = {
  backgroundImage:
    "repeating-linear-gradient(90deg, rgb(240 228 204 / 0.85) 0 9px, transparent 9px 22px)",
};

export default function Replay({ photos }: { photos: GalleryPhoto[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const [travel, setTravel] = useState(0);
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState<number | null>(null);

  useLayoutEffect(() => {
    const measure = () => {
      const row = rowRef.current;
      if (!row) return;
      setTravel(Math.max(0, row.scrollWidth - window.innerWidth));
    };
    measure();
    window.addEventListener("resize", measure);
    const ro = new ResizeObserver(measure);
    if (rowRef.current) ro.observe(rowRef.current);
    return () => {
      window.removeEventListener("resize", measure);
      ro.disconnect();
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const smooth = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 28,
    mass: 0.3,
  });
  const x = useTransform(smooth, [0, 1], [0, -travel]);
  const ghostX = useTransform(smooth, [0, 1], [0, -travel * 0.35]);
  const bar = useTransform(smooth, [0, 1], [0, 1]);

  useMotionValueEvent(scrollYProgress, "change", (v) =>
    setActive(Math.min(photos.length - 1, Math.max(0, Math.floor(v * photos.length))))
  );

  return (
    <section
      ref={sectionRef}
      aria-label="Replay: scroll to run the film"
      className="relative bg-ink text-cream"
      style={{ height: `calc(100svh - 4rem + ${travel}px)` }}
    >
      <div className="sticky top-16 flex h-[calc(100svh-4rem)] flex-col overflow-hidden pb-16 md:pb-0">
        <div className="grain-overlay" />

        <motion.div
          aria-hidden
          style={{ x: ghostX }}
          className="text-outline pointer-events-none absolute left-[4vw] top-1/2 -translate-y-1/2 whitespace-nowrap font-display text-[42vh] leading-none opacity-25"
        >
          REPLAY · REPLAY · REPLAY
        </motion.div>

        <div className="relative z-10 flex items-baseline justify-between px-5 pt-6 sm:px-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-brick-light">
              Replay
            </span>
            <h2 className="mt-1 font-display text-3xl uppercase leading-none tracking-tight sm:text-5xl">
              Scroll to run the film
            </h2>
          </div>
          <p className="font-display text-2xl tabular-nums sm:text-4xl">
            {String(active + 1).padStart(2, "0")}
            <span className="text-cream/35"> / {String(photos.length).padStart(2, "0")}</span>
          </p>
        </div>

        <div className="relative z-10 flex min-h-0 flex-1 items-center">
          <motion.div
            ref={rowRef}
            style={{ x }}
            className="flex w-max items-center gap-6 px-[8vw] sm:gap-10"
          >
            {photos.map((p, i) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setOpen(i)}
                aria-label={`Open ${p.label}`}
                className={clsx(
                  "group shrink-0 bg-[#0f0c0a] px-3 transition-transform duration-500 ease-out hover:-translate-y-2 hover:rotate-0",
                  i % 2 ? "mt-[3vh] rotate-[1.2deg]" : "-mt-[3vh] -rotate-[1.2deg]"
                )}
              >
                <div className="h-2.5 w-full" style={SPROCKETS} />
                <div
                  className="relative my-2 overflow-hidden"
                  style={{
                    height: "clamp(220px, 46vh, 520px)",
                    aspectRatio: p.width / p.height,
                  }}
                >
                  <Image
                    src={p.src}
                    alt={p.label}
                    fill
                    sizes="(min-width: 640px) 45vw, 80vw"
                    draggable={false}
                    className="object-cover grayscale-[35%] transition duration-500 group-hover:scale-105 group-hover:grayscale-0"
                  />
                </div>
                <div className="h-2.5 w-full" style={SPROCKETS} />
                <div className="flex items-center justify-between py-2 font-display text-xs uppercase tracking-widest text-cream/70">
                  <span>{p.label}</span>
                  <span className="text-brick-light">
                    {String(i + 1).padStart(2, "0")}A
                  </span>
                </div>
              </button>
            ))}
            <div className="flex h-[46vh] shrink-0 items-center pr-[12vw] font-display text-5xl uppercase leading-[0.9] text-cream/90 sm:text-7xl">
              Full
              <br />
              time.
            </div>
          </motion.div>
        </div>

        <div className="relative z-10 mx-5 mb-5 h-1 overflow-hidden rounded-full bg-cream/15 sm:mx-8">
          <motion.div
            style={{ scaleX: bar }}
            className="h-full origin-left bg-brick"
          />
        </div>
      </div>

      <Lightbox photos={photos} index={open} onChange={setOpen} />
    </section>
  );
}
