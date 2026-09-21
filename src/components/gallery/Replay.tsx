"use client";

import Image from "next/image";
import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { clsx } from "clsx";
import type { GalleryPhoto } from "@/lib/gallery";

const SPROCKETS = {
  backgroundImage:
    "repeating-linear-gradient(90deg, rgb(240 228 204 / 0.85) 0 9px, transparent 9px 22px)",
};

// >1 means the film moves faster than the scroll, so 15 frames don't need
// 15 screens of scrolling.
const SPEED = 1.3;

export default function Replay({
  photos,
  onOpen,
}: {
  photos: GalleryPhoto[];
  onOpen: (index: number) => void;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Record<string, HTMLElement | null>>({});
  const frameRefs = useRef<(HTMLElement | null)[]>([]);
  const [travel, setTravel] = useState(0);
  const [active, setActive] = useState(0);

  // chapters in the order they first appear
  const chapters = photos.reduce<string[]>(
    (acc, p) => (acc.includes(p.chapter) ? acc : [...acc, p.chapter]),
    []
  );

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

  // The active frame is whichever one sits under the middle of the screen.
  useMotionValueEvent(x, "change", (latest) => {
    const centre = -latest + window.innerWidth / 2;
    let idx = 0;
    frameRefs.current.forEach((el, i) => {
      // a chapter's title card counts as the start of its first frame
      const isFirst = photos.findIndex((q) => q.chapter === photos[i].chapter) === i;
      const start = isFirst
        ? (cardRefs.current[photos[i].chapter]?.offsetLeft ?? el?.offsetLeft ?? 0)
        : (el?.offsetLeft ?? 0);
      if (start <= centre) idx = i;
    });
    setActive((prev) => (prev === idx ? prev : idx));
  });

  const activeChapter = photos[active]?.chapter ?? chapters[0];

  // keep the active chip visible in the horizontally scrollable row
  const chipRow = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = chipRow.current;
    const chip = row?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (row && chip)
      row.scrollTo({ left: chip.offsetLeft - 20, behavior: "smooth" });
  }, [activeChapter]);

  const jumpTo = (chapter: string) => {
    const section = sectionRef.current;
    const card = cardRefs.current[chapter];
    if (!section || !card || travel === 0) return;
    const fraction = Math.min(1, Math.max(0, card.offsetLeft / travel));
    const scrollable = section.offsetHeight - (window.innerHeight - 64);
    window.scrollTo({
      top: section.offsetTop + fraction * scrollable,
      behavior: "smooth",
    });
  };

  return (
    <section
      ref={sectionRef}
      aria-label="Replay: scroll to run the film"
      className="relative bg-ink text-cream"
      style={{ height: `calc(100svh - 4rem + ${travel / SPEED}px)` }}
    >
      <div className="sticky top-16 flex h-[calc(100svh-4rem)] flex-col overflow-hidden pb-16 md:pb-0">
        <div className="grain-overlay" />

        <motion.div
          aria-hidden
          style={{ x: ghostX }}
          className="text-outline pointer-events-none absolute left-[4vw] top-1/2 -translate-y-1/2 whitespace-nowrap font-display text-[42vh] leading-none opacity-20"
        >
          REPLAY · REPLAY · REPLAY · REPLAY
        </motion.div>

        <div className="relative z-10 px-5 pt-5 sm:px-8 sm:pt-6">
          <div className="flex items-end justify-between gap-4">
            <div className="min-w-0">
              <span className="text-[11px] font-bold uppercase tracking-widest text-brick-light">
                Replay · keep scrolling
              </span>
              <h2
                key={activeChapter}
                className="tab-in mt-1 truncate font-display text-4xl uppercase leading-none tracking-tight sm:text-6xl"
              >
                {activeChapter}
              </h2>
            </div>
            <p className="shrink-0 font-display text-2xl tabular-nums sm:text-4xl">
              {String(active + 1).padStart(2, "0")}
              <span className="text-cream/35">
                {" "}
                / {String(photos.length).padStart(2, "0")}
              </span>
            </p>
          </div>

          <div
            ref={chipRow}
            role="tablist"
            aria-label="Jump to chapter"
            className="no-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:px-0"
          >
            {chapters.map((c) => (
              <button
                key={c}
                role="tab"
                aria-selected={c === activeChapter}
                onClick={() => jumpTo(c)}
                className={clsx(
                  "min-h-10 shrink-0 rounded-full px-4 text-[11px] font-bold uppercase tracking-wide transition-colors active:scale-95",
                  c === activeChapter
                    ? "bg-brick text-cream"
                    : "bg-cream/10 text-cream/70 hover:bg-cream/20"
                )}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex min-h-0 flex-1 items-center">
          <motion.div
            ref={rowRef}
            style={{ x }}
            className="flex w-max items-center gap-5 px-[7vw] sm:gap-10"
          >
            {photos.map((p, i) => {
              const first =
                photos.findIndex((q) => q.chapter === p.chapter) === i;
              const count = photos.filter((q) => q.chapter === p.chapter).length;
              return (
                <Fragment key={p.id}>
                  {first && (
                    <div
                      ref={(el) => {
                        cardRefs.current[p.chapter] = el;
                      }}
                      className="flex shrink-0 flex-col justify-center pr-2 sm:pr-6"
                    >
                      <span className="text-[11px] font-bold uppercase tracking-widest text-brick-light">
                        Chapter{" "}
                        {String(chapters.indexOf(p.chapter) + 1).padStart(2, "0")}
                      </span>
                      <span className="mt-1 font-display text-6xl uppercase leading-[0.9] tracking-tight sm:text-8xl">
                        {p.chapter}
                      </span>
                      <span className="mt-2 text-xs font-bold uppercase tracking-widest text-cream/50">
                        {count} {count === 1 ? "frame" : "frames"}
                      </span>
                    </div>
                  )}
                  <button
                    type="button"
                    ref={(el) => {
                      frameRefs.current[i] = el;
                    }}
                    onClick={() => onOpen(i)}
                    aria-label={`Open ${p.label}`}
                    className={clsx(
                      "group shrink-0 bg-[#0f0c0a] px-2.5 transition-transform duration-500 ease-out hover:-translate-y-2 hover:rotate-0 sm:px-3",
                      i % 2
                        ? "mt-[2vh] rotate-[1.2deg]"
                        : "-mt-[2vh] -rotate-[1.2deg]"
                    )}
                  >
                    <div className="h-2.5 w-full" style={SPROCKETS} />
                    <div
                      className="relative my-2 overflow-hidden"
                      style={{
                        height: "clamp(230px, 46vh, 520px)",
                        aspectRatio: p.width / p.height,
                      }}
                    >
                      <Image
                        src={p.src}
                        alt={p.label}
                        fill
                        sizes="(min-width: 640px) 45vw, 80vw"
                        draggable={false}
                        placeholder="blur"
                        blurDataURL={p.blur}
                        className="object-cover grayscale-[35%] transition duration-500 group-hover:scale-105 group-hover:grayscale-0"
                      />
                    </div>
                    <div className="h-2.5 w-full" style={SPROCKETS} />
                    <div className="flex items-center justify-between gap-3 py-2 font-display text-xs uppercase tracking-widest text-cream/70">
                      <span className="truncate">{p.label}</span>
                      <span className="shrink-0 text-brick-light">
                        {String(i + 1).padStart(2, "0")}A
                      </span>
                    </div>
                  </button>
                </Fragment>
              );
            })}
            <div className="flex h-[46vh] shrink-0 items-center pr-[12vw] font-display text-5xl uppercase leading-[0.9] text-cream/90 sm:text-7xl">
              Full
              <br />
              time.
            </div>
          </motion.div>
        </div>

        <div className="relative z-10 mx-5 mb-4 h-1 overflow-hidden rounded-full bg-cream/15 sm:mx-8 sm:mb-5">
          <motion.div
            style={{ scaleX: bar }}
            className="h-full origin-left bg-brick"
          />
        </div>
      </div>
    </section>
  );
}
