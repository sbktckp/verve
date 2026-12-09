import { readFile } from "node:fs/promises";
import path from "node:path";
import { ticketsLeft } from "@/lib/spots";
import { renderPageOg, type OgStat } from "@/lib/og-page";
import { formatRunDate } from "@/lib/format";
import { getRun } from "@/lib/supabase/queries";
import { renderTurfSocialOg } from "@/lib/og-turf-social";
import { renderChristmasRunOg } from "@/lib/og-christmas-run";
import { CHRISTMAS_RUN_ID } from "@/lib/christmasRun";

export const alt = "Verve Run Club";
export const size = { width: 1200, height: 630 };
// No static contentType export: a run with a real poster (run.image
// starting with "/") is served as-is below (usually JPEG), while the
// generated fallback is a JPEG from renderPageOg. Each response's own
// Content-Type header is authoritative either way.

export default async function Image({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (id === "verve-turf-social-2") return renderTurfSocialOg();
  if (id === CHRISTMAS_RUN_ID) return renderChristmasRunOg(await getRun(id));
  // The poster is 2:1, so it gets a pre-cropped 1200x630 copy for previews.
  if (id === "mental-health-awareness-run") {
    const file = await readFile(
      path.join(process.cwd(), "public/og/mental-health-awareness-run.jpg")
    );
    return new Response(new Uint8Array(file), {
      headers: { "Content-Type": "image/jpeg" },
    });
  }
  const run = await getRun(id);

  // A real poster beats anything satori could draw, so serve it byte for
  // byte, skipping font/logo loading entirely for the common case.
  if (run?.image.startsWith("https://")) {
    const res = await fetch(run.image).catch(() => null);
    if (res?.ok) {
      return new Response(await res.arrayBuffer(), {
        headers: {
          "Content-Type": res.headers.get("content-type") ?? "image/jpeg",
          "Cache-Control": "public, max-age=300",
        },
      });
    }
  }
  if (run?.image.startsWith("/")) {
    const file = await readFile(path.join(process.cwd(), "public", run.image));
    const ext = path.extname(run.image).toLowerCase();
    const contentType = ext === ".png" ? "image/png" : "image/jpeg";
    return new Response(new Uint8Array(file), {
      headers: { "Content-Type": contentType },
    });
  }

  if (!run) {
    return renderPageOg({
      kicker: "Runs",
      title: ["Verve", "Run Club"],
      subtitle: "Find a run, lock in.",
      path: "/runs",
    });
  }

  // Factual card for every other run: what it is, when, how far, how much,
  // and whether you can still get in. Spots change, so cache briefly.
  const words = run.title.split(" ");
  const half = Math.ceil(words.length / 2);
  const opensAt = run.registrationOpensAt ? new Date(run.registrationOpensAt).getTime() : null;
  const spotsLeft = ticketsLeft(run);
  const status = run.registrationClosed
    ? "Run complete"
    : opensAt && Date.now() < opensAt
      ? "Registrations open soon"
      : !run.uncapped && spotsLeft <= 0
        ? "Sold out"
        : "Registrations open";
  const tba = (s: string) => s.toLowerCase().includes("announced soon") || s.toLowerCase() === "tba";

  const stats: OgStat[] = [
    { value: run.dateTba ? "TBA" : formatRunDate(run.date), label: "Date" },
    { value: run.distanceKm > 0 ? `${run.distanceKm} km` : "TBA", label: "Distance" },
    { value: run.feeInr === 0 ? "Free" : `₹${run.feeInr}`, label: run.pairOnly ? "Entry for two" : "Entry" },
  ];
  if (!run.registrationClosed && !run.uncapped && spotsLeft > 0) {
    stats.push({ value: String(spotsLeft), label: run.pairOnly ? "Duo tickets left" : "Spots left" });
  }

  return renderPageOg({
    kicker: status,
    title: words.length > 1
      ? [words.slice(0, half).join(" "), words.slice(half).join(" ")]
      : [run.title],
    subtitle: [
      tba(run.location) ? "Location under wraps" : run.location,
      tba(run.time) ? null : run.time,
    ]
      .filter(Boolean)
      .join(" · "),
    stats,
    path: `/runs/${run.id}`,
    cacheControl: "public, max-age=600, s-maxage=600, stale-while-revalidate=1800",
  });
}