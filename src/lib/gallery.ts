import turfSocial from "./albums/verve-turf-social.json";
import fieldDay from "./albums/verve-field-day.json";

export type GalleryPhoto = {
  id: string;
  src: string;
  width: number;
  height: number;
  label: string;
  /** CSS object-position used when the photo is cropped into a print */
  focus: string;
  /** tiny inline placeholder shown while the photo loads */
  blur: string;
  /** section of the day this frame belongs to (photos are stored in chapter order) */
  chapter: string;
  /** shown on the draggable board; keep this to ~9 so it never feels crowded */
  featured: boolean;
};

export type Album = {
  slug: string;
  /** other URLs that should redirect here */
  aliases?: string[];
  title: string;
  tagline: string;
  /** ISO date of the run, shown when known */
  date?: string;
  /** "pitch" boards get turf markings and a football line-up; "road" is plain asphalt; "track" gets running lanes */
  board: "pitch" | "road" | "track";
  /** photo ids used for the cover fan and hero prints (first = main cover) */
  cover: [string, string, string];
  photos: GalleryPhoto[];
};

type RawPhoto = Omit<GalleryPhoto, "src">;

const load = (slug: string, raw: RawPhoto[]): GalleryPhoto[] =>
  raw.map((p) => ({ ...p, src: `/albums/${slug}/${p.id}.webp` }));

// ── Albums, newest run first. To add a run:
//   1. node scripts/gallery-import.mjs <slug> <folder-of-photos>
//   2. fill in the labels in src/lib/albums/<slug>.json
//   3. add an entry below.
export const ALBUMS: Album[] = [
  {
    slug: "verve-field-day",
    title: "Verve Field Day",
    tagline:
      "3, 5 or 7 km on the track, a 4x100m relay, then volleyball and kabaddi under the floodlights. Except every raider yelled \"Verve verve\" instead of \"kabaddi kabaddi.\" No cap, the refs were confused too.",
    date: "2026-09-28",
    board: "track",
    cover: ["02", "11", "09"],
    photos: load("verve-field-day", fieldDay),
  },
  {
    slug: "verve-turf-social",
    aliases: ["verve-turn-social"],
    title: "Verve Turf Social",
    tagline:
      "A 3 km run, then football, cricket and pickleball. The day the pack took over. Don't scroll past it politely. Grab it.",
    date: "2026-09-19",
    board: "pitch",
    cover: ["01", "08", "03"],
    photos: load("verve-turf-social", turfSocial),
  },
];

export function findAlbum(slug: string) {
  return ALBUMS.find((a) => a.slug === slug || a.aliases?.includes(slug));
}

export const photoById = (album: Album, id: string) =>
  album.photos.find((p) => p.id === id) ?? album.photos[0];
