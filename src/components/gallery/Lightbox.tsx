"use client";

import Image from "next/image";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Download, X } from "lucide-react";
import { clsx } from "clsx";
import type { GalleryPhoto } from "@/lib/gallery";

export default function Lightbox({
  photos,
  index,
  onChange,
}: {
  photos: GalleryPhoto[];
  /** null = closed */
  index: number | null;
  onChange: (next: number | null) => void;
}) {
  // Portal to <body>: the page-transition wrapper creates a stacking context
  // that would otherwise trap this overlay underneath the site navigation.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const open = index !== null;
  const [dir, setDir] = useState(1);
  const step = useCallback(
    (d: number) => {
      if (index === null) return;
      setDir(d);
      onChange((index + d + photos.length) % photos.length);
    },
    [index, onChange, photos.length]
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onChange(null);
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onChange, step]);

  // Warm the neighbours so next/prev feels instant.
  useEffect(() => {
    if (index === null) return;
    [1, -1].forEach((d) => {
      const n = photos[(index + d + photos.length) % photos.length];
      const img = new window.Image();
      img.src = `/_next/image?url=${encodeURIComponent(n.src)}&w=1920&q=75`;
    });
  }, [index, photos]);

  const photo = index === null ? null : photos[index];
  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {photo && (
        <motion.div
          key="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={photo.label}
          className="fixed inset-0 z-[100] flex flex-col bg-ink/95 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={() => onChange(null)}
        >
          <div className="flex items-center justify-between px-4 py-3 text-cream sm:px-6">
            <p className="font-display text-lg tracking-wide">
              {String((index ?? 0) + 1).padStart(2, "0")}
              <span className="text-cream/40">
                {" "}
                / {String(photos.length).padStart(2, "0")}
              </span>
            </p>
            <div className="flex items-center gap-2">
              <a
                href={photo.src}
                download
                aria-label="Save photo"
                onClick={(e) => e.stopPropagation()}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-cream/10 transition hover:bg-cream/20 active:scale-90"
              >
                <Download className="h-5 w-5" />
              </a>
              <button
                type="button"
                aria-label="Close"
                onClick={() => onChange(null)}
                className="flex h-11 items-center justify-center gap-1.5 rounded-full bg-brick px-4 text-xs font-bold uppercase tracking-wide text-cream transition hover:bg-brick-light active:scale-95"
              >
                <X className="h-5 w-5" /> Close
              </button>
            </div>
          </div>

          <div className="relative flex min-h-0 flex-1 items-center justify-center px-3 sm:px-20">
            <motion.div
              key={photo.id}
              drag="x"
              dragSnapToOrigin
              dragElastic={0.6}
              dragDirectionLock
              onDragEnd={(_, info) => {
                if (info.offset.x < -70 || info.velocity.x < -500) step(1);
                else if (info.offset.x > 70 || info.velocity.x > 500) step(-1);
              }}
              // a tap (not a swipe) anywhere, photo included, closes
              onTap={() => onChange(null)}
              initial={{ opacity: 0, x: 40 * dir, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="relative max-h-full max-w-full cursor-zoom-out"
              style={{ aspectRatio: photo.width / photo.height, height: "100%" }}
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={photo.src}
                alt={photo.label}
                fill
                sizes="100vw"
                priority
                placeholder="blur"
                blurDataURL={photo.blur}
                draggable={false}
                className="rounded-md object-contain"
              />
            </motion.div>

            {[
              { d: -1, Icon: ChevronLeft, side: "left-2 sm:left-5", label: "Previous photo" },
              { d: 1, Icon: ChevronRight, side: "right-2 sm:right-5", label: "Next photo" },
            ].map(({ d, Icon, side, label }) => (
              <button
                key={d}
                type="button"
                aria-label={label}
                onClick={(e) => {
                  e.stopPropagation();
                  step(d);
                }}
                className={clsx(
                  "absolute top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-cream/10 text-cream transition hover:bg-cream/25 active:scale-90 sm:flex",
                  side
                )}
              >
                <Icon className="h-6 w-6" />
              </button>
            ))}
          </div>

          <div
            className="px-4 pb-4 pt-3"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="mb-3 text-center text-xs font-bold uppercase tracking-widest text-cream/70">
              {photo.label}
              <span className="ml-3 hidden text-cream/30 sm:inline">
                tap to close · swipe or ← → to browse
              </span>
            </p>
            <div className="no-scrollbar mx-auto flex max-w-full justify-start gap-2 overflow-x-auto sm:justify-center">
              {photos.map((p, i) => (
                <button
                  key={p.id}
                  type="button"
                  ref={(el) => {
                    if (el && i === index)
                      el.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
                  }}
                  aria-label={`Show ${p.label}`}
                  onClick={() => {
                    setDir(i > (index ?? 0) ? 1 : -1);
                    onChange(i);
                  }}
                  className={clsx(
                    "relative h-12 w-12 shrink-0 overflow-hidden rounded-md transition sm:h-14 sm:w-14",
                    i === index
                      ? "ring-2 ring-brick-light"
                      : "opacity-50 hover:opacity-100"
                  )}
                >
                  <Image
                    src={p.src}
                    alt=""
                    fill
                    sizes="56px"
                    className="object-cover"
                    style={{ objectPosition: p.focus }}
                  />
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
