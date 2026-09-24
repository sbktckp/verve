import type { MetadataRoute } from "next";

const BASE = "https://ververun.club";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: BASE, lastModified: now, priority: 1 },
    { url: `${BASE}/runs`, lastModified: now, priority: 0.9 },
    { url: `${BASE}/about`, lastModified: now, priority: 0.7 },
    { url: `${BASE}/smit`, lastModified: now, priority: 0.7 },
    { url: `${BASE}/community`, lastModified: now, priority: 0.6 },
    { url: `${BASE}/gallery`, lastModified: now, priority: 0.6 },
  ];
}
