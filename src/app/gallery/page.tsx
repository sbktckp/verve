import Kicker from "@/components/festive/Kicker";
import HiddenGift from "@/components/festive/HiddenGift";
import type { Metadata } from "next";
import Reveal from "@/components/ui/Reveal";
import AlbumCard from "@/components/gallery/AlbumCard";
import { pageMetadata } from "@/lib/seo";
import { ALBUMS } from "@/lib/gallery";

export const metadata: Metadata = pageMetadata({
  image: null,
  path: "/gallery",
  title: "Run Photo Gallery",
  description:
    "Every Verve Run Club run, framed. Browse photo albums from our Bhubaneswar runs and turf socials, and find yourself in the pack.",
});

export default function GalleryIndexPage() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-10 sm:px-8 sm:py-16">
      <Reveal>
        <Kicker>
          Gallery
        </Kicker>
        <h1 className="mt-2 font-display text-[19vw] uppercase leading-[0.85] tracking-tight text-ink sm:text-9xl">
          Every run,
          <br />
          <span
            className="block"
            style={{
              WebkitTextStroke: "2px var(--color-ink)",
              color: "transparent",
            }}
          >
            framed.
          </span>
        </h1>
        <p className="mt-5 max-w-md text-base text-ink/70 sm:text-lg">
          One roll per run, zero cap. Pick one, then drag the prints around,
          or scroll the film.
        </p>
      </Reveal>

      <div className="mt-10 grid gap-5 sm:mt-14 sm:grid-cols-2">
        {ALBUMS.map((a, i) => (
          <Reveal key={a.slug} delay={i * 0.08}>
            <AlbumCard album={a} />
          </Reveal>
        ))}

        <Reveal delay={ALBUMS.length * 0.08}>
          <div className="relative flex h-full min-h-72 flex-col items-center justify-center rounded-3xl border-2 border-dashed border-ink/25 p-8 text-center">
            <HiddenGift id="gallery" className="absolute bottom-4 right-4" />
            <span className="relative flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brick/60" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-brick" />
            </span>
            <p className="mt-4 font-display text-2xl uppercase tracking-tight text-ink">
              Next roll loading
            </p>
            <p className="mt-1 max-w-56 text-sm text-ink/60">
              Photos from every new run land here. Show up and get in frame.
            </p>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
