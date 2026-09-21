"use client";

import Image from "next/image";
import { useCallback, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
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
  const open = index !== null;
  const step = useCallback(
    (d: number) =>
      onChange(index === null ? null : (index + d + photos.length) % photos.length),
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

  const photo = index === null ? null : photos[index];

  return (
    <AnimatePresence>
      {photo && (
        <motion.div
          key="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={photo.label}
          className="fixed inset-0 z-[70] flex flex-col bg-ink/95 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={() => onChange(null)}
        >
          <div className="flex items-center justify-between px-5 py-4 text-cream">
            <p className="font-display text-lg tracking-wide">
              {String((index ?? 0) + 1).padStart(2, "0")}
              <span className="text-cream/40"> / {String(photos.length).padStart(2, "0")}</span>
            </p>
            <button
              type="button"
              aria-label="Close"
              onClick={() => onChange(null)}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-cream/10 transition hover:bg-cream/20 active:scale-90"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 sm:px-16">
            <motion.div
              key={photo.id}
              drag="x"
              dragSnapToOrigin
              dragElastic={0.5}
              onDragEnd={(_, info) => {
                if (info.offset.x < -80) step(1);
                else if (info.offset.x > 80) step(-1);
              }}
              initial={{ opacity: 0, scale: 0.94, rotate: -1.5 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 26 }}
              className="relative max-h-full max-w-full"
              style={{ aspectRatio: photo.width / photo.height, height: "100%" }}
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={photo.src}
                alt={photo.label}
                fill
                sizes="100vw"
                priority
                draggable={false}
                className="rounded-md object-contain"
              />
            </motion.div>

            <button
              type="button"
              aria-label="Previous photo"
              onClick={(e) => {
                e.stopPropagation();
                step(-1);
              }}
              className="absolute left-2 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-cream/10 text-cream transition hover:bg-cream/25 active:scale-90 sm:left-4 sm:flex"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button
              type="button"
              aria-label="Next photo"
              onClick={(e) => {
                e.stopPropagation();
                step(1);
              }}
              className="absolute right-2 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-cream/10 text-cream transition hover:bg-cream/25 active:scale-90 sm:right-4 sm:flex"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </div>

          <p className="px-5 pb-6 pt-4 text-center text-xs font-bold uppercase tracking-widest text-cream/60">
            {photo.label}
            <span className="ml-3 text-cream/30">swipe or use arrow keys</span>
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
