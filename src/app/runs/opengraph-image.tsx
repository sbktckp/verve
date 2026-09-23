import { renderTurfSocialOg } from "@/lib/og-turf-social";

export const alt = "Verve Turf Social 2.0: run first, then football, pickleball and cricket";
export const size = { width: 1200, height: 630 };
export const contentType = "image/jpeg";

export default async function Image() {
  return renderTurfSocialOg();
}
