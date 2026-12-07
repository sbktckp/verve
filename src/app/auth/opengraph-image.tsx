import { renderPageOg, OG_SIZE } from "@/lib/og-page";

export const alt = "Sign in to Verve Run Club";
export const size = OG_SIZE;
export const contentType = "image/jpeg";

export default function Image() {
  return renderPageOg({ kicker: "Sign in", title: ["Join", "the Pack"], subtitle: "Sign in or create your Verve account to register for runs and track your km.", path: "/auth", photos: ["/highlights/mental-health-run.webp", "/highlights/verve-x-yfc.webp"] });
}
