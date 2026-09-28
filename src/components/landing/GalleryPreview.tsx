import Image from "next/image";
import { ArrowRight } from "lucide-react";
import Reveal from "@/components/ui/Reveal";
import Button from "@/components/ui/Button";
import { ALBUMS, photoById } from "@/lib/gallery";

// Slight alternating tilt so the strip reads like scattered prints, not a grid.
const TILT = ["-rotate-2", "rotate-1", "-rotate-1", "rotate-2", "-rotate-2", "rotate-1"];

export default function GalleryPreview() {
  const album = ALBUMS[0];
  if (!album) return null;

  const featured = album.photos.filter((p) => p.featured).slice(0, 6);
  const frames = (featured.length >= 4 ? featured : album.photos.slice(0, 6)).map(
    (p) => photoById(album, p.id)
  );

  return (
    <section className="overflow-hidden bg-ink py-16 text-cream sm:py-24">
      <div className="mx-auto max-w-6xl px-6 sm:px-8">
        <Reveal>
          <span className="text-xs font-bold uppercase tracking-widest text-brick-light">
            What we do · From the pack
          </span>
          <h2 className="mt-3 font-display text-4xl leading-[0.95] tracking-tight text-cream sm:text-5xl">
            Running is the start. The pack does the rest.
          </h2>
          <p className="mt-4 max-w-xl text-base text-cream/70 sm:text-lg">
            Receipts, not just vibes. One pack, zero cap.
            {album.title && ` From ${album.title}.`}
          </p>
          <ul className="mt-5 flex flex-wrap gap-2">
            {["Runs", "Relays", "Kabaddi", "Volleyball", "Football", "Cricket", "Pickleball"].map((a) => (
              <li
                key={a}
                className="rounded-full border-2 border-cream/40 px-4 py-1.5 text-xs font-extrabold uppercase tracking-widest text-cream"
              >
                {a}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>

      {/* Horizontal scroll on phones (snap-to-print), grid on larger screens */}
      <Reveal delay={0.1} className="mt-10 sm:mt-14">
        <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-4 sm:mx-auto sm:max-w-6xl sm:grid sm:grid-cols-3 sm:gap-6 sm:overflow-visible sm:px-8 sm:pb-0 md:grid-cols-6">
          {frames.map((p, i) => (
            <div
              key={p.id}
              className={`group relative w-[62vw] shrink-0 snap-center sm:w-auto ${TILT[i % TILT.length]} transition-transform duration-300 hover:rotate-0 hover:-translate-y-1`}
            >
              <div className="rounded-[3px] bg-[#faf4e6] p-1.5 pb-5 shadow-[0_14px_30px_-10px_rgb(0_0_0/0.6)]">
                <div className="relative aspect-[4/5] overflow-hidden">
                  <Image
                    src={p.src}
                    alt={p.label}
                    fill
                    sizes="(min-width: 768px) 16vw, (min-width: 640px) 30vw, 62vw"
                    placeholder="blur"
                    blurDataURL={p.blur}
                    className="object-cover"
                    style={{ objectPosition: p.focus }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </Reveal>

      <Reveal delay={0.2} className="mt-10 flex justify-center px-6 sm:mt-14">
        <Button href="/gallery" variant="outline-cream" size="lg">
          See the whole gallery <ArrowRight className="h-4 w-4" />
        </Button>
      </Reveal>
    </section>
  );
}
