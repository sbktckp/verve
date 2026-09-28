"use client";

import { useCallback, useEffect, useState } from "react";
import type { Album } from "@/lib/gallery";
import PitchBoard from "./PitchBoard";
import Replay from "./Replay";
import Lightbox from "./Lightbox";

// One lightbox shared by both views. The open photo is mirrored in the URL
// hash (#photo-3) so a specific frame can be shared or reloaded.
export default function AlbumExperience({ album }: { album: Album }) {
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    const fromHash = () => {
      const m = window.location.hash.match(/^#photo-(\d+)$/);
      const n = m ? Number(m[1]) - 1 : null;
      setOpen(n !== null && n >= 0 && n < album.photos.length ? n : null);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [album.photos.length]);

  const change = useCallback((next: number | null) => {
    setOpen(next);
    const url =
      window.location.pathname +
      window.location.search +
      (next === null ? "" : `#photo-${next + 1}`);
    window.history.replaceState(null, "", url);
  }, []);

  // The board only ever holds the featured frames; taps map back to the full album.
  const featured = album.photos.filter((p) => p.featured);
  const openFeatured = (i: number) =>
    change(album.photos.findIndex((p) => p.id === featured[i].id));

  return (
    <>
      <section
        id="pitch"
        className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12 sm:px-8 sm:py-20"
      >
        <h2 className="mb-6 font-display text-4xl uppercase leading-[0.95] tracking-tight text-ink sm:mb-8 sm:text-6xl">
          {album.board === "pitch" ? "The pitch" : album.board === "track" ? "The track" : "The table"}
        </h2>
        <p className="-mt-3 mb-6 max-w-md text-sm text-ink/60 sm:-mt-4 sm:mb-8">
          {album.board === "track"
            ? "3, 5, 7 km, or just \"verve verve\" screamed at full volume. Every frame is in the film below."
            : "The highlights, no filler. Every frame is in the film below."}
        </p>
        <PitchBoard photos={featured} board={album.board} onOpen={openFeatured} />
      </section>

      <Replay photos={album.photos} onOpen={change} />

      <Lightbox photos={album.photos} index={open} onChange={change} />
    </>
  );
}
