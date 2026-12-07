import Kicker from "@/components/festive/Kicker";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import Reveal from "@/components/ui/Reveal";
import Button from "@/components/ui/Button";
import { ALBUMS, photoById } from "@/lib/gallery";
import { CHRISTMAS } from "@/lib/festive";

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
          <Kicker onDark>
            What we do · From the pack
          </Kicker>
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
      <Reveal delay={0.1} className="relative mt-10 sm:mt-14">
        {CHRISTMAS && (
          // a fairy-light string the prints are pegged to
          <svg aria-hidden viewBox="0 0 100 6" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 -top-3 hidden h-6 w-full sm:block">
            <path d="M0 1 Q 25 6 50 2 Q 75 6 100 1" fill="none" stroke="#e0b14a" strokeOpacity="0.6" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
            {Array.from({ length: 22 }).map((_, i) => {
              const x = 2 + i * 4.55;
              const s = (x % 50) / 50;
              return <circle key={i} cx={x} cy={1.4 + 4 * s * (1 - s) * 3.2} r="0.7" fill={["#ff4d4d", "#f5c542", "#3fbf6e", "#4da3ff"][i % 4]} className="twinkle" style={{ animationDelay: `${(i % 6) * 0.4}s` }} />;
            })}
          </svg>
        )}
        <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-4 sm:mx-auto sm:max-w-6xl sm:grid sm:grid-cols-3 sm:gap-6 sm:overflow-visible sm:px-8 sm:pb-0 md:grid-cols-6">
          {frames.map((p, i) => (
            <div
              key={p.id}
              className={`group relative w-[62vw] shrink-0 snap-center sm:w-auto ${TILT[i % TILT.length]} transition-transform duration-300 hover:rotate-0 hover:-translate-y-1`}
            >
              {CHRISTMAS && (
                <span aria-hidden className="absolute -top-3 left-1/2 z-10 h-6 w-2.5 -translate-x-1/2 rounded-[3px] bg-gradient-to-b from-[#d9b07c] to-[#a97c4c] shadow-sm" />
              )}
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
