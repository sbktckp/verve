"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  type MotionValue,
} from "framer-motion";
import type { GalleryPhoto } from "@/lib/gallery";
import { Grid3x3, Shuffle, Users } from "lucide-react";
import { clsx } from "clsx";

type Mode = "scatter" | "lineup" | "sheet";
type Slot = { x: number; y: number; r: number };

const PAD = 6; // print border
const CAPTION = 24; // polaroid chin

// [line from own goal (0 = keeper), lateral position 0..1] — a 1-3-3-2
const FORMATION: [number, number][] = [
  [0, 0.5],
  [1, 0.2],
  [1, 0.5],
  [1, 0.8],
  [2, 0.2],
  [2, 0.5],
  [2, 0.8],
  [3, 0.32],
  [3, 0.68],
];

function RoadLines({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className={className}>
      {[33, 66].map((y) => (
        <line key={y} x1="0" x2="100" y1={y} y2={y} stroke="#f0e4cc" strokeOpacity="0.35" strokeWidth="0.5" strokeDasharray="4 3" vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  );
}

function TrackLines({ className }: { className?: string }) {
  // A stadium oval: nested rounded rects read as a running track's lanes.
  // Drawn on a 160 x 100 grid like PitchLines, so it shares the portrait rotate trick.
  const insets = [4, 12, 20, 28, 36];
  const body = (
    <g fill="none" stroke="#f7ede0" strokeOpacity="0.5" strokeWidth="0.5">
      {insets.map((inset) => (
        <rect
          key={inset}
          x={inset}
          y={inset}
          width={160 - inset * 2}
          height={100 - inset * 2}
          rx={(100 - inset * 2) / 2}
        />
      ))}
      <line x1="80" y1="4" x2="80" y2="96" strokeDasharray="2 2" />
    </g>
  );
  return (
    <>
      <svg aria-hidden viewBox="0 0 160 100" preserveAspectRatio="none" className={clsx("hidden sm:block", className)}>
        {body}
      </svg>
      <svg aria-hidden viewBox="0 0 100 180" preserveAspectRatio="none" className={clsx("sm:hidden", className)}>
        <g transform="translate(100 0) rotate(90) scale(1.125 1)">{body}</g>
      </svg>
    </>
  );
}

const rnd = (i: number, seed: number) => {
  const s = Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453;
  return s - Math.floor(s);
};

const printAspect = (p: GalleryPhoto) =>
  Math.min(1.5, Math.max(0.8, p.width / p.height));

function computeLayout(
  mode: Mode,
  seed: number,
  W: number,
  H: number,
  portrait: boolean,
  w: number,
  heights: number[]
): Slot[] {
  return heights.map((h, i) => {
    if (mode === "scatter") {
      return {
        x: rnd(i, seed) * (W - w),
        y: rnd(i + 40, seed) * (H - h),
        r: (rnd(i + 80, seed) - 0.5) * 26,
      };
    }
    if (mode === "lineup") {
      const [line, lat] = FORMATION[i] ?? [1, 0.5];
      const depth = 0.13 + line * 0.245;
      const cx = (portrait ? lat : depth) * W;
      const cy = (portrait ? 1 - depth : lat) * H;
      return {
        x: cx - w / 2,
        y: cy - h / 2,
        r: (rnd(i + 120, seed) - 0.5) * 5,
      };
    }
    // contact sheet: 3 columns, as many rows as needed
    const rows = Math.ceil(heights.length / 3);
    const col = i % 3;
    const row = Math.floor(i / 3);
    return {
      x: ((col + 0.5) / 3) * W - w / 2,
      y: ((row + 0.5) / rows) * H - h / 2,
      r: 0,
    };
  });
}

function PitchLines({ className }: { className?: string }) {
  // Drawn landscape on a 160 × 100 grid; the portrait board rotates the group.
  const lines = (
    <g fill="none" stroke="#f0e4cc" strokeOpacity="0.55" strokeWidth="0.5">
      <rect x="4" y="4" width="152" height="92" />
      <line x1="80" y1="4" x2="80" y2="96" />
      <circle cx="80" cy="50" r="12" />
      <circle cx="80" cy="50" r="0.9" fill="#f0e4cc" />
      <rect x="4" y="27" width="20" height="46" />
      <rect x="4" y="39" width="8" height="22" />
      <rect x="136" y="27" width="20" height="46" />
      <rect x="148" y="39" width="8" height="22" />
      <path d="M24 42 A 9 9 0 0 1 24 58" />
      <path d="M136 42 A 9 9 0 0 0 136 58" />
    </g>
  );
  return (
    <>
      <svg
        aria-hidden
        viewBox="0 0 160 100"
        preserveAspectRatio="none"
        className={clsx("hidden sm:block", className)}
      >
        {lines}
      </svg>
      <svg
        aria-hidden
        viewBox="0 0 100 180"
        preserveAspectRatio="none"
        className={clsx("sm:hidden", className)}
      >
        <g transform="translate(100 0) rotate(90) scale(1.125 1)">{lines}</g>
      </svg>
    </>
  );
}

function Print({
  photo,
  index,
  w,
  h,
  slot,
  pile,
  dealt,
  z,
  boundsRef,
  onFront,
  onOpen,
}: {
  photo: GalleryPhoto;
  index: number;
  w: number;
  h: number;
  slot: Slot;
  pile: Slot;
  dealt: boolean;
  z: number;
  boundsRef: React.RefObject<HTMLDivElement | null>;
  onFront: () => void;
  onOpen: () => void;
}) {
  const x = useMotionValue(pile.x);
  const y = useMotionValue(pile.y);
  const r = useMotionValue(pile.r);
  const down = useRef<{ x: number; y: number; t: number } | null>(null);

  useEffect(() => {
    if (!dealt) {
      x.set(pile.x);
      y.set(pile.y);
      r.set(pile.r);
      return;
    }
    const opts = {
      type: "spring" as const,
      stiffness: 120,
      damping: 17,
      delay: index * 0.045,
    };
    const runs = [
      animate(x as MotionValue<number>, slot.x, opts),
      animate(y as MotionValue<number>, slot.y, opts),
      animate(r as MotionValue<number>, slot.r, opts),
    ];
    return () => runs.forEach((a) => a.stop());
  }, [dealt, slot.x, slot.y, slot.r, pile.x, pile.y, pile.r, index, x, y, r]);

  return (
    <motion.figure
      drag
      dragConstraints={boundsRef}
      dragElastic={0.12}
      dragMomentum
      dragTransition={{ power: 0.18, timeConstant: 260 }}
      tabIndex={0}
      aria-label={`Open ${photo.label}`}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen();
        }
      }}
      onPointerDown={(e) => {
        down.current = { x: e.clientX, y: e.clientY, t: performance.now() };
        onFront();
      }}
      // A quick, nearly stationary press is a tap (opens the photo).
      // Anything that travelled or lingered was a drag and never opens it.
      onPointerUp={(e) => {
        const d = down.current;
        down.current = null;
        if (
          d &&
          Math.hypot(e.clientX - d.x, e.clientY - d.y) < 8 &&
          performance.now() - d.t < 450
        )
          onOpen();
      }}
      onPointerCancel={() => (down.current = null)}
      whileHover={{ scale: 1.05 }}
      whileDrag={{ scale: 1.1, cursor: "grabbing" }}
      style={{ x, y, rotate: r, zIndex: z, width: w, height: h }}
      className="absolute left-0 top-0 cursor-grab touch-none select-none rounded-[3px] bg-[#faf4e6] shadow-[0_10px_24px_-8px_rgb(0_0_0/0.55)]"
    >
      <div
        className="relative overflow-hidden bg-ink/10"
        style={{ margin: PAD, marginBottom: 0, height: h - PAD - CAPTION }}
      >
        <Image
          src={photo.src}
          alt={photo.label}
          fill
          sizes="(min-width: 640px) 200px, 34vw"
          draggable={false}
          placeholder="blur"
          blurDataURL={photo.blur}
          className="object-cover"
          style={{ objectPosition: photo.focus }}
        />
      </div>
      <figcaption
        className="flex items-center justify-between px-2 font-display uppercase tracking-wide text-ink/80"
        style={{ height: CAPTION, fontSize: w < 120 ? 8 : 10 }}
      >
        <span className="truncate">{photo.label}</span>
        <span className="text-brick">{String(index + 1).padStart(2, "0")}</span>
      </figcaption>
    </motion.figure>
  );
}

const ALL_MODES: { id: Mode; label: string; icon: typeof Shuffle }[] = [
  { id: "scatter", label: "Scatter", icon: Shuffle },
  { id: "lineup", label: "Line-up", icon: Users },
  { id: "sheet", label: "Sheet", icon: Grid3x3 },
];

export default function PitchBoard({
  photos,
  board,
  onOpen,
}: {
  photos: GalleryPhoto[];
  board: "pitch" | "road" | "track";
  onOpen: (index: number) => void;
}) {
  const MODES = ALL_MODES.filter(
    (m) => m.id !== "lineup" || (board === "pitch" && photos.length === FORMATION.length)
  );
  const boardRef = useRef<HTMLDivElement>(null);
  const inView = useInView(boardRef, { once: true, margin: "-15% 0px" });
  const [size, setSize] = useState<{ W: number; H: number; portrait: boolean } | null>(null);
  const [mode, setMode] = useState<Mode>("scatter");
  const [seed, setSeed] = useState(1);
  const [zs, setZs] = useState(() => photos.map((_, i) => i + 1));
  const zTop = useRef(photos.length + 1);

  useLayoutEffect(() => {
    const el = boardRef.current;
    if (!el) return;
    const measure = () => {
      const { width, height } = el.getBoundingClientRect();
      setSize({
        W: Math.round(width),
        H: Math.round(height),
        // must match the sm: (640px viewport) breakpoint that swaps the board aspect
        portrait: window.innerWidth < 640,
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const portrait = !!size && size.portrait;
  const w = size ? Math.round(size.W * (portrait ? 0.3 : 0.165)) : 0;
  const heights = photos.map((p) =>
    Math.round(PAD + (w - PAD * 2) / printAspect(p) + CAPTION)
  );

  const slots =
    size && w
      ? computeLayout(mode, seed, size.W, size.H, portrait, w, heights)
      : [];
  const pile: Slot[] = size
    ? photos.map((_, i) => ({
        x: size.W / 2 - w / 2 + (rnd(i, 9) - 0.5) * 16,
        y: size.H / 2 - heights[i] / 2 + (rnd(i + 3, 9) - 0.5) * 16,
        r: (rnd(i + 60, 9) - 0.5) * 18,
      }))
    : [];

  const bringToFront = (i: number) =>
    setZs((prev) => {
      const next = [...prev];
      next[i] = ++zTop.current;
      return next;
    });

  const pick = (m: Mode) => {
    if (m === "scatter") setSeed((s) => s + 1); // re-tossing always reshuffles
    setMode(m);
  };

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <p className="max-w-sm text-sm text-ink/70">
          <span className="font-bold text-ink">Drag the prints. Toss them.</span>{" "}
          Tap one to blow it up.{" "}
          {board === "pitch"
            ? "Or call the coach and set them up."
            : board === "track"
              ? "Or line them up like a starting blocks."
              : "Or lay them out in a neat sheet."}
        </p>
        <div
          role="tablist"
          aria-label="Arrange photos"
          className="flex w-full gap-1 rounded-full bg-ink p-1 sm:w-auto"
        >
          {MODES.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              role="tab"
              aria-selected={mode === id}
              onClick={() => pick(id)}
              className={clsx(
                "relative flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full px-3 text-[11px] font-bold uppercase tracking-wide transition-colors sm:flex-none sm:px-5 sm:text-xs",
                mode === id ? "text-cream" : "text-cream/55 hover:text-cream"
              )}
            >
              {mode === id && (
                <motion.span
                  layoutId="pitch-mode"
                  className="absolute inset-0 rounded-full bg-brick"
                  transition={{ type: "spring", stiffness: 500, damping: 36 }}
                />
              )}
              <Icon className="relative h-4 w-4" />
              <span className="relative">{label}</span>
            </button>
          ))}
        </div>
      </div>

      <div
        ref={boardRef}
        className="relative mt-5 aspect-[5/9] w-full overflow-hidden rounded-3xl border-4 border-ink sm:aspect-[16/10]"
        style={
          board === "pitch"
            ? {
                backgroundColor: "#25552f",
                backgroundImage:
                  "repeating-linear-gradient(90deg, rgb(255 255 255 / 0.05) 0 12.5%, transparent 12.5% 25%)",
              }
            : board === "track"
              ? { backgroundColor: "#a8391f" }
              : { backgroundColor: "#2b2622" }
        }
      >
        <div className="grain-overlay" />
        {board === "pitch" ? (
          <PitchLines className="pointer-events-none absolute inset-0 h-full w-full" />
        ) : board === "track" ? (
          <TrackLines className="pointer-events-none absolute inset-0 h-full w-full" />
        ) : (
          <RoadLines className="pointer-events-none absolute inset-0 h-full w-full" />
        )}

        <motion.p
          aria-hidden
          animate={{ opacity: mode === "lineup" ? 1 : 0, y: mode === "lineup" ? 0 : 8 }}
          className="pointer-events-none absolute left-1/2 top-3 z-[9999] -translate-x-1/2 rounded-full bg-ink/70 px-3 py-1 font-display text-[11px] uppercase tracking-widest text-cream"
        >
          Starting nine · 1-3-3-2
        </motion.p>

        {size &&
          photos.map((p, i) => (
            <Print
              key={p.id}
              photo={p}
              index={i}
              w={w}
              h={heights[i]}
              slot={slots[i]}
              pile={pile[i]}
              dealt={inView}
              z={zs[i]}
              boundsRef={boardRef}
              onFront={() => bringToFront(i)}
              onOpen={() => {
                bringToFront(i);
                onOpen(i);
              }}
            />
          ))}

        {!inView && (
          <p className="pointer-events-none absolute inset-x-0 bottom-4 text-center font-display text-sm uppercase tracking-widest text-cream/70">
            {board === "track" ? "On your marks…" : "Kick-off…"}
          </p>
        )}
      </div>

    </div>
  );
}
