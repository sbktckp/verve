// A run's `image` is either a theme key ("sunrise") or a poster: a file in
// /public ("/events/x.jpg") or an uploaded image (full https URL).
export function isPoster(image: string | null | undefined): boolean {
  return !!image && (image.startsWith("/") || image.startsWith("https://"));
}

// Posters designed with the title in the art, at 1200x630. These are shown whole,
// never cropped to a strip or darkened behind a second title.
const TITLED_POSTERS = [
  "/events/2027-with-verve.jpg",
  "/events/run-for-their-run.jpg",
  "/events/republic-run.jpg",
];

export function isTitledPoster(image: string): boolean {
  return TITLED_POSTERS.includes(image);
}
