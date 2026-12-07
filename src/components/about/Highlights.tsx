import Image from "next/image";

const HIGHLIGHTS = [
  { src: "/highlights/nss-first-run.webp", caption: "Verve × NSS, first run" },
  { src: "/highlights/mental-health-run.webp", caption: "Mental health run" },
  { src: "/highlights/field-day.webp", caption: "Verve field day" },
  { src: "/highlights/verve-x-yfc.webp", caption: "Verve × YFC" },
  { src: "/highlights/mental-health-run-2.webp", caption: "Mental health run, warm-up" },
  { src: "/highlights/where-it-started.webp", caption: "Where it started" },
];

// Alternating tilt so the grid reads like prints pinned to a board.
const TILT = ["-rotate-2", "rotate-1", "-rotate-1", "rotate-2", "rotate-1", "-rotate-2"];

/** Polaroid-style grid of club moments for the About page. */
export default function Highlights() {
  return (
    <div className="mt-5 grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-6">
      {HIGHLIGHTS.map((h, i) => (
        <figure
          key={h.src}
          className={`${TILT[i % TILT.length]} relative rounded-[3px] bg-[#faf4e6] p-1.5 pb-2 shadow-[0_12px_26px_-12px_rgb(0_0_0/0.45)] ring-1 ring-ink/5 transition-transform duration-300 hover:z-10 hover:-translate-y-1 hover:rotate-0 hover:scale-[1.03]`}
        >
          <div className="relative aspect-[4/3] overflow-hidden">
            <Image
              src={h.src}
              alt={h.caption}
              fill
              sizes="(min-width: 640px) 240px, 45vw"
              className="object-cover"
            />
          </div>
          <figcaption className="mt-1.5 px-0.5 text-center text-[11px] font-bold leading-tight text-ink/75 sm:text-xs">
            {h.caption}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
