import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { loadAnton, loadLogo } from "@/lib/og-assets";
import { getRun } from "@/lib/supabase/queries";
import { renderTurfSocialOg } from "@/lib/og-turf-social";
import { renderChristmasRunOg } from "@/lib/og-christmas-run";
import { CHRISTMAS_RUN_ID } from "@/lib/christmasRun";

export const alt = "Verve Run Club";
export const size = { width: 1200, height: 630 };
// No static contentType export: a run with a real poster (run.image
// starting with "/") is served as-is below (usually JPEG), while the
// generated fallback is always PNG from ImageResponse. Each response's own
// Content-Type header is authoritative either way.

const BRICK = "#b23226";
const BRICK_DARK = "#8f2720";
const CREAM = "#f0e4cc";
const INK = "#1a1512";

// A blacked-out "redacted" bar standing in for a detail we're not
// revealing yet, e.g. location/time on a mystery-drop run.
function RedactedBar({ width }: { width: number }) {
  return (
    <div
      style={{
        display: "flex",
        width,
        height: 22,
        background: INK,
        borderRadius: 4,
        transform: "skewX(-6deg)",
      }}
    />
  );
}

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
  if (run?.image.startsWith("/")) {
    const file = await readFile(path.join(process.cwd(), "public", run.image));
    const ext = path.extname(run.image).toLowerCase();
    const contentType = ext === ".png" ? "image/png" : "image/jpeg";
    return new Response(new Uint8Array(file), {
      headers: { "Content-Type": contentType },
    });
  }

  const [antonData, logoSrc] = await Promise.all([loadAnton(), loadLogo()]);
  const fontFamily = antonData ? "Anton" : "sans-serif";

  if (!run) {
    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: BRICK,
            color: CREAM,
            fontFamily,
            fontSize: 72,
            textTransform: "uppercase",
          }}
        >
          Verve Run Club
        </div>
      ),
      {
        ...size,
        fonts: antonData
          ? [{ name: "Anton", data: antonData, style: "normal", weight: 400 }]
          : undefined,
      }
    );
  }

  // A run counts as a "mystery drop" while its location is still TBA, so
  // the poster can lean into the tease instead of showing half-empty info.
  const isMystery = run.location.toLowerCase().includes("announced soon");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: BRICK,
          overflow: "hidden",
          fontFamily: "sans-serif",
        }}
      >
        <img
          src={logoSrc}
          width={620}
          height={620}
          style={{ position: "absolute", top: -60, right: -40, opacity: 0.1 }}
        />

        <div
          style={{
            position: "absolute",
            top: -80,
            left: -120,
            width: 900,
            height: 120,
            background: BRICK_DARK,
            transform: "rotate(-8deg)",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: -100,
            right: -150,
            width: 1000,
            height: 160,
            background: BRICK_DARK,
            transform: "rotate(-8deg)",
            display: "flex",
          }}
        />

        {/* Rotated "classified" stamp, top right: the whole reason this
            reads as sus instead of just another event poster. */}
        <div
          style={{
            position: "absolute",
            top: 56,
            right: 40,
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "10px 22px",
            border: `4px solid ${CREAM}`,
            borderRadius: 10,
            color: CREAM,
            fontSize: 26,
            fontWeight: 800,
            letterSpacing: 4,
            textTransform: "uppercase",
            transform: "rotate(10deg)",
            opacity: 0.9,
          }}
        >
          {isMystery ? "Classified 👀" : "Confirmed 🔥"}
        </div>

        {/* Checkered finish-line strip */}
        <div
          style={{ position: "absolute", bottom: 0, left: 0, width: "100%", height: 26, display: "flex" }}
        >
          {Array.from({ length: 30 }).map((_, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                width: 40,
                height: 26,
                background: i % 2 === 0 ? CREAM : BRICK_DARK,
                opacity: 0.9,
              }}
            />
          ))}
        </div>

        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            width: "100%",
            height: "100%",
            padding: "0 90px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 16,
              marginBottom: 20,
            }}
          >
            <img
              src={logoSrc}
              width={48}
              height={48}
              style={{ filter: "drop-shadow(0 6px 14px rgba(0,0,0,0.35))" }}
            />
            <div
              style={{
                display: "flex",
                color: CREAM,
                fontSize: 24,
                letterSpacing: 6,
                fontWeight: 700,
                textTransform: "uppercase",
                opacity: 0.9,
              }}
            >
              Verve Run Club
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              color: CREAM,
              fontSize: isMystery ? 132 : 108,
              fontFamily,
              lineHeight: 0.92,
              letterSpacing: -2,
              textTransform: "uppercase",
              transform: "rotate(-3deg)",
              transformOrigin: "left center",
              textShadow: "0 8px 24px rgba(0,0,0,0.3)",
            }}
          >
            <span style={{ display: "flex" }}>
              {isMystery ? "SOMETHING'S" : run.title.split(" ").slice(0, 2).join(" ")}
            </span>
            <span style={{ display: "flex", color: INK }}>
              {isMystery ? "COOKING" : run.title.split(" ").slice(2).join(" ") || "IS LIVE"}
            </span>
          </div>

          {isMystery ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 26 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <span style={{ display: "flex", color: CREAM, fontSize: 24, opacity: 0.6 }}>📍</span>
                <RedactedBar width={340} />
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <span style={{ display: "flex", color: CREAM, fontSize: 24, opacity: 0.6 }}>🕐</span>
                <RedactedBar width={220} />
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 20 }}>
              {run.distanceKm > 0 && (
                <>
                  <span style={{ display: "flex", color: CREAM, fontSize: 26, opacity: 0.85 }}>
                    {run.distanceKm} km
                  </span>
                  <span style={{ display: "flex", color: CREAM, fontSize: 26, opacity: 0.5 }}>·</span>
                </>
              )}
              <span style={{ display: "flex", color: CREAM, fontSize: 26, opacity: 0.85 }}>
                {run.location}
              </span>
            </div>
          )}

          <div style={{ display: "flex", alignItems: "center", marginTop: 34, gap: 18 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                background: INK,
                color: CREAM,
                fontSize: 30,
                fontWeight: 800,
                padding: "14px 30px",
                borderRadius: 9999,
                letterSpacing: 1,
                boxShadow: "0 6px 18px rgba(0,0,0,0.35)",
              }}
            >
              {run.feeInr === 0 ? "Free" : `₹${run.feeInr} early bird`}
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                color: CREAM,
                fontSize: 24,
                fontWeight: 700,
                opacity: 0.9,
              }}
            >
              price is about to hike, sus fr 📈
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              marginTop: 22,
              gap: 24,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                background: "transparent",
                border: `3px solid ${CREAM}`,
                color: CREAM,
                fontSize: 22,
                fontWeight: 700,
                padding: "10px 22px",
                borderRadius: 9999,
                textTransform: "uppercase",
                letterSpacing: 2,
                opacity: 0.85,
              }}
            >
              ververun.club
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: antonData
        ? [{ name: "Anton", data: antonData, style: "normal", weight: 400 }]
        : undefined,
    }
  );
}
