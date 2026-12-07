import { renderPageOg, type OgStat } from "@/lib/og-page";
import { getCommunityStats } from "@/lib/supabase/queries";

// Live link preview for /community. Not a file-based opengraph-image: the
// page links here with ?v=<runners>-<km>, so every time the numbers change
// the preview URL changes too and WhatsApp/X/LinkedIn fetch a fresh image
// instead of reusing a cached one.
export async function GET() {
  const { runners, km } = await getCommunityStats();
  const stats: OgStat[] = [];
  if (runners) stats.push({ value: runners.toLocaleString("en-IN"), label: "Registered runners" });
  if (km) stats.push({ value: Math.round(km).toLocaleString("en-IN"), label: "Km run together" });

  return renderPageOg({
    kicker: "Community",
    title: ["The Fam", "Runs Together"],
    subtitle: "Leaderboard, announcements and every km the pack has logged.",
    stats,
    path: "/community",
    photos: ["/highlights/nss-first-run.webp"],
    // Short shared cache: the ?v= key already changes with the numbers.
    cacheControl: "public, max-age=300, s-maxage=300, stale-while-revalidate=600",
  });
}
