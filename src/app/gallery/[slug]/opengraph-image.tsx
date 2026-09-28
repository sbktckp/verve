import { renderFieldDayOg } from "@/lib/og-field-day";

export const alt = "Verve Field Day: track, relay, kabaddi and volleyball under the lights";
export const size = { width: 1200, height: 630 };
export const contentType = "image/jpeg";

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (slug === "verve-field-day") return renderFieldDayOg();
  return new Response(null, { status: 404 });
}
