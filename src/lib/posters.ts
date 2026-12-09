// A run's `image` is either a theme key ("sunrise") or a poster: a file in
// /public ("/events/x.jpg") or an uploaded image (full https URL).
export function isPoster(image: string | null | undefined): boolean {
  return !!image && (image.startsWith("/") || image.startsWith("https://"));
}
