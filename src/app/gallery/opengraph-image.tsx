import { renderPageOg, OG_SIZE } from "@/lib/og-page";
import { ALBUMS, photoById } from "@/lib/gallery";

export const alt = "Verve Run Club photo gallery";
export const size = OG_SIZE;
export const contentType = "image/jpeg";

export default function Image() {
  return renderPageOg({ kicker: "Gallery", title: ["Run Photo", "Gallery"], subtitle: "Every start line, finish line and face from Verve runs and socials.", path: "/gallery", photos: ALBUMS.map((a) => photoById(a, a.cover[0]).src).concat(["/highlights/field-day.webp"]).slice(0, 3) });
}
