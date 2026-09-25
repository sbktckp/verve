import type { MetadataRoute } from "next";
import { ALBUMS } from "@/lib/gallery";
import { SITE_URL } from "@/lib/seo";
import { getRuns } from "@/lib/supabase/queries";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Runs live in the database; if it is unreachable, still serve the static
  // pages rather than failing the whole sitemap.
  const runs = await getRuns().catch(() => []);

  return [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/runs`, changeFrequency: "daily", priority: 0.9 },
    ...runs.map((r) => ({
      url: `${SITE_URL}/runs/${r.id}`,
      lastModified: new Date(r.date),
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
    { url: `${SITE_URL}/about`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/smit`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/community`, changeFrequency: "daily", priority: 0.6 },
    ...["privacy", "terms", "cookies", "refunds"].map((p) => ({
      url: `${SITE_URL}/${p}`,
      changeFrequency: "yearly" as const,
      priority: 0.3,
    })),
    { url: `${SITE_URL}/gallery`, changeFrequency: "weekly", priority: 0.6 },
    ...ALBUMS.map((a) => ({
      url: `${SITE_URL}/gallery/${a.slug}`,
      ...(a.date ? { lastModified: new Date(a.date) } : {}),
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  ];
}
