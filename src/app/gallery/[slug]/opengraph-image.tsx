import { renderFieldDayOg } from "@/lib/og-field-day";
import { renderPageOg } from "@/lib/og-page";
import { findAlbum, photoById } from "@/lib/gallery";

export const alt = "Verve Run Club photo album";
export const size = { width: 1200, height: 630 };
export const contentType = "image/jpeg";

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (slug === "verve-field-day") return renderFieldDayOg();

  const album = findAlbum(slug);
  if (!album) return new Response(null, { status: 404 });

  // Every other album: its three cover photos fanned next to the title.
  const words = album.title.split(" ");
  const half = Math.ceil(words.length / 2);
  return renderPageOg({
    kicker: `Album · ${album.photos.length} photos`,
    title: words.length > 1
      ? [words.slice(0, half).join(" "), words.slice(half).join(" ")]
      : [album.title],
    subtitle: album.tagline,
    path: `/gallery/${album.slug}`,
    photos: album.cover.map((id) => photoById(album, id).src),
  });
}
