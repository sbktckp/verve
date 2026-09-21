import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Album } from "@/lib/gallery";
import { photoById } from "@/lib/gallery";
import { formatRunDate } from "@/lib/format";

// Three prints stacked like a fresh roll; on hover they fan out.
const FAN = [
  "rotate-[-6deg] group-hover:-translate-x-[38%] group-hover:-rotate-[14deg]",
  "rotate-[5deg] group-hover:translate-x-[38%] group-hover:rotate-[14deg]",
  "rotate-[-1deg] group-hover:-translate-y-[6%] group-hover:scale-105",
];

export default function AlbumCard({ album }: { album: Album }) {
  const prints = [album.cover[1], album.cover[2], album.cover[0]].map((id) =>
    photoById(album, id)
  );
  return (
    <Link
      href={`/gallery/${album.slug}`}
      className="group relative block overflow-hidden rounded-3xl bg-ink text-cream transition-transform duration-300 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brick"
    >
      <div className="grain-overlay" />
      <div className="relative flex h-72 items-center justify-center sm:h-80">
        {prints.map((p, i) => (
          <div
            key={p.id}
            className={`absolute w-36 rounded-[3px] bg-[#faf4e6] p-1.5 pb-6 shadow-[0_14px_30px_-10px_rgb(0_0_0/0.7)] transition-transform duration-500 ease-out sm:w-44 ${FAN[i]}`}
            style={{ zIndex: i }}
          >
            <div className="relative aspect-[4/5] overflow-hidden">
              <Image
                src={p.src}
                alt=""
                fill
                sizes="180px"
                placeholder="blur"
                blurDataURL={p.blur}
                className="object-cover"
                style={{ objectPosition: p.focus }}
              />
            </div>
          </div>
        ))}
      </div>
      <div className="relative flex items-end justify-between gap-4 border-t border-cream/10 p-5 sm:p-6">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-brick-light">
            {album.photos.length} frames
            {album.date && ` · ${formatRunDate(album.date)}`}
          </p>
          <h3 className="mt-1 font-display text-3xl uppercase leading-none tracking-tight sm:text-4xl">
            {album.title}
          </h3>
        </div>
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brick transition-transform duration-300 group-hover:rotate-45">
          <ArrowUpRight className="h-5 w-5" />
        </span>
      </div>
    </Link>
  );
}
