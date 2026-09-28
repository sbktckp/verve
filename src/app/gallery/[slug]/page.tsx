import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Reveal from "@/components/ui/Reveal";
import Button from "@/components/ui/Button";
import AlbumExperience from "@/components/gallery/AlbumExperience";
import { ALBUMS, findAlbum, photoById, type Album } from "@/lib/gallery";
import { SITE_NAME, SITE_URL, jsonLdString, pageMetadata } from "@/lib/seo";
import { formatRunDate } from "@/lib/format";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return ALBUMS.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const album = findAlbum((await params).slug);
  if (!album) return {};
  // Field Day gets a built collage via opengraph-image.tsx; other albums use
  // their cover photo directly. Pass image: null so pageMetadata doesn't
  // shadow the route's own opengraph-image file with the site default.
  const isFieldDay = album.slug === "verve-field-day";
  const meta = pageMetadata({
    path: `/gallery/${album.slug}`,
    title: `${album.title} Photos | Verve Run Club Gallery`,
    description: album.tagline,
    absoluteTitle: true,
    image: isFieldDay ? null : "/opengraph-image",
  });
  if (isFieldDay) return meta;
  const cover = photoById(album, album.cover[0]);
  const image = { url: cover.src, width: cover.width, height: cover.height, alt: `${album.title} by Verve Run Club` };
  return {
    ...meta,
    openGraph: { ...meta.openGraph, images: [image] },
    twitter: { ...meta.twitter, images: [image.url] },
  };
}

function albumJsonLd(album: Album) {
  const url = `${SITE_URL}/gallery/${album.slug}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ImageGallery",
        "@id": `${url}#gallery`,
        name: `${album.title} photos`,
        description: album.tagline,
        url,
        ...(album.date ? { dateCreated: album.date } : {}),
        publisher: { "@type": "SportsOrganization", name: SITE_NAME, url: SITE_URL },
        image: album.photos.slice(0, 12).map((p) => ({
          "@type": "ImageObject",
          contentUrl: `${SITE_URL}${p.src}`,
          name: p.label,
          width: p.width,
          height: p.height,
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: SITE_NAME, item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Gallery", item: `${SITE_URL}/gallery` },
          { "@type": "ListItem", position: 3, name: album.title, item: url },
        ],
      },
    ],
  };
}

const ticker = (t: string) => `${t.toUpperCase()} ✦ ALL PACES ✦ ALL PLAYERS ✦ `;

export default async function AlbumPage({ params }: Params) {
  const { slug } = await params;
  const album = findAlbum(slug);
  if (!album) notFound();
  if (album.slug !== slug) permanentRedirect(`/gallery/${album.slug}`);

  const words = album.title.split(" ");
  const longest = Math.max(...words.map((w) => w.length));
  const fontVars = {
    "--fs-m": `${Math.min(26, 156 / longest)}vw`,
    "--fs-d": `${Math.min(15, 90 / longest)}rem`,
  } as CSSProperties;
  const size = "text-[length:var(--fs-m)] sm:text-[length:var(--fs-d)]";

  const fillPhoto = photoById(album, album.cover[0]);
  const pa = photoById(album, album.cover[1]);
  const pb = photoById(album, album.cover[2]);

  const idx = ALBUMS.findIndex((a) => a.slug === album.slug);
  const next = ALBUMS.length > 1 ? ALBUMS[(idx + 1) % ALBUMS.length] : null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(albumJsonLd(album)) }}
      />
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-6xl px-6 pb-10 pt-8 sm:px-8 sm:pb-16 sm:pt-12">
          <Reveal>
            <Link
              href="/gallery"
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-brick"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> All runs
              {album.date && (
                <span className="ml-2 text-ink/50">
                  · {formatRunDate(album.date)}
                </span>
              )}
            </Link>
          </Reveal>

          <h1
            className="mt-3 select-none font-display uppercase leading-[0.82] tracking-tight"
            style={fontVars}
          >
            {words.map((w, i) => {
              const mode = i % 3; // ink · photo fill · outline
              if (mode === 1) {
                return (
                  <span
                    key={i}
                    className={`-my-[0.16em] block bg-cover bg-clip-text py-[0.2em] text-transparent ${size}`}
                    style={{
                      backgroundImage: `linear-gradient(rgb(178 50 38 / 0.5), rgb(178 50 38 / 0.5)), url(${fillPhoto.src})`,
                      backgroundPosition: "50% 62%",
                      WebkitTextStroke: "3px var(--color-ink)",
                    }}
                  >
                    {w}
                  </span>
                );
              }
              return (
                <span
                  key={i}
                  className={`block ${size} ${mode === 0 ? "text-ink" : ""}`}
                  style={
                    mode === 2
                      ? {
                          WebkitTextStroke: "2px var(--color-ink)",
                          color: "transparent",
                        }
                      : undefined
                  }
                >
                  {w}
                </span>
              );
            })}
          </h1>

          <div
            aria-hidden
            className="pointer-events-none absolute right-[6%] top-24 hidden h-[26rem] w-[24rem] lg:block"
          >
            <div className="absolute right-0 top-0 w-60 rotate-[7deg] rounded-[3px] bg-[#faf4e6] p-2 pb-8 shadow-[0_18px_40px_-14px_rgb(0_0_0/0.6)]">
              <div className="relative aspect-[4/5] overflow-hidden">
                <Image
                  src={pa.src}
                  alt=""
                  fill
                  sizes="240px"
                  priority
                  placeholder="blur"
                  blurDataURL={pa.blur}
                  className="object-cover"
                  style={{ objectPosition: pa.focus }}
                />
              </div>
            </div>
            <div className="absolute bottom-0 left-0 w-64 -rotate-[6deg] rounded-[3px] bg-[#faf4e6] p-2 pb-8 shadow-[0_18px_40px_-14px_rgb(0_0_0/0.6)]">
              <div className="relative aspect-[4/3] overflow-hidden">
                <Image
                  src={pb.src}
                  alt=""
                  fill
                  sizes="256px"
                  placeholder="blur"
                  blurDataURL={pb.blur}
                  className="object-cover"
                  style={{ objectPosition: pb.focus }}
                />
              </div>
            </div>
          </div>

          <Reveal delay={0.15}>
            <p className="mt-6 max-w-md text-base text-ink/70 sm:text-lg">
              {album.tagline}
            </p>
            <p className="mt-4 text-xs font-bold uppercase tracking-widest text-ink/45">
              {album.photos.length} frames
            </p>
          </Reveal>
        </div>

        <div className="overflow-hidden bg-brick py-3 text-cream">
          <div className="flex w-max animate-marquee whitespace-nowrap font-display text-xl uppercase tracking-widest sm:text-2xl">
            {[0, 1, 2, 3].map((n) => (
              <span key={n} aria-hidden={n > 0} className="px-2">
                {ticker(album.title).repeat(2)}
              </span>
            ))}
          </div>
        </div>
      </section>

      <AlbumExperience album={album} />

      <section className="mx-auto max-w-6xl px-6 py-16 text-center sm:px-8 sm:py-24">
        <Reveal>
          <h2 className="font-display text-4xl uppercase leading-[0.95] tracking-tight text-ink sm:text-6xl">
            Be in the next one
          </h2>
          <p className="mx-auto mt-4 max-w-md text-ink/70">
            Every frame here started with someone showing up. Your turn, no cap.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button href="/runs" variant="brick" size="lg">
              Join a Run <ArrowRight className="h-4 w-4" />
            </Button>
            <Button
              href={next ? `/gallery/${next.slug}` : "/gallery"}
              variant="outline-brick"
              size="lg"
            >
              {next ? `Next roll: ${next.title}` : "All runs"}
            </Button>
          </div>
        </Reveal>
      </section>
    </>
  );
}
