"use client";

import { useState } from "react";
import Image from "next/image";
import { Expand } from "lucide-react";
import Lightbox from "@/components/gallery/Lightbox";
import type { GalleryPhoto } from "@/lib/gallery";

// Grid shows a 4:3 crop (/highlights/<id>.webp); tapping opens the
// uncropped original (/highlights/full/<id>.webp) in the gallery lightbox.
const HIGHLIGHTS: { id: string; label: string; width: number; height: number; blur: string }[] = [
  {
    id: "nss-first-run",
    label: "Verve × NSS, first run",
    width: 1600,
    height: 1066,
    blur: "data:image/webp;base64,UklGRlAAAABXRUJQVlA4IEQAAADwAQCdASoMAAgAA4BaJZQCdAEQ+lrNZAAA/mqzgZ6wgTrWquT9v3GlN1+RaOdD0NTZ0yf4HGcY3oAUcxG9iJ9rIUAAAA==",
  },
  {
    id: "mental-health-run",
    label: "Mental health run",
    width: 1440,
    height: 1920,
    blur: "data:image/webp;base64,UklGRkwAAABXRUJQVlA4IEAAAACwAQCdASoJAAwAA4BaJbACdAEOy9UAAP7x/gB/7KtbNe4HtuQbNnPXpnzH0OdwFym2XSnMuriNuEl+ts7JesAA",
  },
  {
    id: "field-day",
    label: "Verve field day",
    width: 1440,
    height: 1920,
    blur: "data:image/webp;base64,UklGRlQAAABXRUJQVlA4IEgAAACwAQCdASoJAAwAA4BaJYgCdAEOtWQAAP7zyVLYxHLr3i/L0fFRFg60wWsCwm3tceZuumtSsi6b4hzBGTxeYsYi1ZCJmyBoAAA=",
  },
  {
    id: "verve-x-yfc",
    label: "Verve × YFC",
    width: 1277,
    height: 966,
    blur: "data:image/webp;base64,UklGRkQAAABXRUJQVlA4IDgAAADwAQCdASoMAAkAA4BaJZQCdAD0WpKoUgAA/uaWZmxqgQ4iQ6VO/M9fqmQyWVt7jr2ylLXUuvEAAA==",
  },
  {
    id: "mental-health-run-2",
    label: "Mental health run, warm-up",
    width: 1440,
    height: 1920,
    blur: "data:image/webp;base64,UklGRkoAAABXRUJQVlA4ID4AAACwAQCdASoJAAwAA4BaJbAAAuYxMrNIAP7v02pnaB4u3z/y/RdvOgVP+LvE63HsOOxR/76iwpBCFRSXfTFwAA==",
  },
  {
    id: "where-it-started",
    label: "Where it started",
    width: 960,
    height: 1280,
    blur: "data:image/webp;base64,UklGRk4AAABXRUJQVlA4IEIAAADQAQCdASoJAAwAA4BaJbACdAELTpf1oAD+7aRH5FHUjUWwjS0MAJCraa91NFDXEB3NKOq7n0HZkacRTci009PAAAA=",
  },
];

const PHOTOS: GalleryPhoto[] = HIGHLIGHTS.map((h) => ({
  ...h,
  src: `/highlights/full/${h.id}.webp`,
  focus: "50% 50%",
  chapter: "Highlights",
  featured: true,
}));

// Alternating tilt so the grid reads like prints pinned to a board.
const TILT = ["-rotate-2", "rotate-1", "-rotate-1", "rotate-2", "rotate-1", "-rotate-2"];

/** Polaroid-style grid of club moments for the About page; tap to enlarge. */
export default function Highlights() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <>
      <div className="mt-5 grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-6">
        {HIGHLIGHTS.map((h, i) => (
          <button
            key={h.id}
            type="button"
            onClick={() => setOpen(i)}
            aria-label={`Enlarge photo: ${h.label}`}
            className={`${TILT[i % TILT.length]} group relative cursor-zoom-in rounded-[3px] bg-[#faf4e6] p-1.5 pb-2 text-left shadow-[0_12px_26px_-12px_rgb(0_0_0/0.45)] ring-1 ring-ink/5 transition-transform duration-300 hover:z-10 hover:-translate-y-1 hover:rotate-0 hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-brick active:scale-[0.98]`}
          >
            <div className="relative aspect-[4/3] overflow-hidden">
              <Image
                src={`/highlights/${h.id}.webp`}
                alt={h.label}
                fill
                sizes="(min-width: 640px) 240px, 45vw"
                placeholder="blur"
                blurDataURL={h.blur}
                className="object-cover"
              />
              <span className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-ink/55 text-cream opacity-80 backdrop-blur-sm transition-opacity group-hover:opacity-100 sm:opacity-0">
                <Expand className="h-3.5 w-3.5" />
              </span>
            </div>
            <span className="mt-1.5 block px-0.5 text-center text-[11px] font-bold leading-tight text-ink/75 sm:text-xs">
              {h.label}
            </span>
          </button>
        ))}
      </div>
      <Lightbox photos={PHOTOS} index={open} onChange={setOpen} />
    </>
  );
}
