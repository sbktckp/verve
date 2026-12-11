// A run's `image` is either a theme key ("sunrise") or a poster: a file in
// /public ("/events/x.jpg") or an uploaded image (full https URL).
export function isPoster(image: string | null | undefined): boolean {
  return !!image && (image.startsWith("/") || image.startsWith("https://"));
}

// Posters with the title set in the art. The run page's banner prints its own
// title on top, so it uses the text-free "-bg" version of these.
const TITLED_POSTERS = [
  "/events/2027-with-verve.jpg",
  "/events/run-for-their-run.jpg",
  "/events/republic-run.jpg",
];

export function bannerArt(image: string): string {
  return TITLED_POSTERS.includes(image) ? image.replace(/\.jpg$/, "-bg.jpg") : image;
}
