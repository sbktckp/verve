import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";

export const alt = "Verve Run Club";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const BRICK = "#b23226";
const BRICK_DARK = "#8f2720";
const CREAM = "#f0e4cc";
const INK = "#1a1512";

async function loadAnton() {
  const css = await fetch(
    "https://fonts.googleapis.com/css2?family=Anton&display=swap"
  ).then((r) => r.text());
  const url = css.match(/src: url\(([^)]+)\)/)?.[1];
  if (!url) return null;
  return fetch(url).then((r) => r.arrayBuffer());
}

async function loadLogo() {
  const buf = await readFile(
    path.join(process.cwd(), "public/brand/logo-cream.png")
  );
  return `data:image/png;base64,${buf.toString("base64")}`;
}

export default async function Image() {
  const [antonData, logoSrc] = await Promise.all([loadAnton(), loadLogo()]);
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
        {/* Giant faint logo watermark */}
        <img
          src={logoSrc}
          width={620}
          height={620}
          style={{
            position: "absolute",
            top: -60,
            right: -40,
            opacity: 0.1,
          }}
        />

        {/* Radial glow behind wordmark */}
        <div
          style={{
            position: "absolute",
            top: -260,
            left: -260,
            width: 900,
            height: 900,
            borderRadius: 9999,
            background:
              "radial-gradient(circle, rgba(240,228,204,0.16) 0%, rgba(240,228,204,0) 70%)",
            display: "flex",
          }}
        />

        {/* Diagonal speed stripes */}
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

        {/* Ring mark, top right */}
        <div
          style={{
            position: "absolute",
            top: -180,
            right: -180,
            width: 480,
            height: 480,
            borderRadius: 9999,
            border: `28px solid ${CREAM}`,
            opacity: 0.25,
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: -80,
            right: -80,
            width: 280,
            height: 280,
            borderRadius: 9999,
            border: `18px solid ${CREAM}`,
            opacity: 0.2,
            display: "flex",
          }}
        />

        {/* Checkered finish-line strip across the bottom */}
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            width: "100%",
            height: 26,
            display: "flex",
          }}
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

        {/* Track lane lines above the finish strip */}
        <div
          style={{
            position: "absolute",
            bottom: 60,
            left: 0,
            width: "100%",
            display: "flex",
            flexDirection: "column",
            gap: 14,
          }}
        >
          <div style={{ display: "flex", height: 6, width: "100%", background: CREAM, opacity: 0.25 }} />
          <div style={{ display: "flex", height: 6, width: "100%", background: CREAM, opacity: 0.18 }} />
        </div>

        {/* Main content */}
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
              marginBottom: 28,
            }}
          >
            <img
              src={logoSrc}
              width={56}
              height={56}
              style={{
                filter: "drop-shadow(0 6px 14px rgba(0,0,0,0.35))",
              }}
            />
            <div
              style={{
                display: "flex",
                color: CREAM,
                fontSize: 26,
                letterSpacing: 8,
                fontWeight: 700,
                textTransform: "uppercase",
                opacity: 0.9,
              }}
            >
              Run Club Collective
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              color: CREAM,
              fontSize: 156,
              fontFamily: antonData ? "Anton" : "sans-serif",
              lineHeight: 0.92,
              letterSpacing: -2,
              textTransform: "uppercase",
              transform: "rotate(-3deg)",
              transformOrigin: "left center",
              textShadow: "0 8px 24px rgba(0,0,0,0.3)",
            }}
          >
            <span style={{ display: "flex" }}>VERVE</span>
            <span style={{ display: "flex", color: INK }}>RUN CLUB</span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              marginTop: 36,
              gap: 24,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                background: INK,
                color: CREAM,
                fontSize: 26,
                fontWeight: 700,
                padding: "14px 28px",
                borderRadius: 9999,
                textTransform: "uppercase",
                letterSpacing: 2,
                boxShadow: "0 6px 18px rgba(0,0,0,0.35)",
              }}
            >
              ververun.club
            </div>
            <div
              style={{
                display: "flex",
                color: CREAM,
                fontSize: 26,
                fontWeight: 600,
                opacity: 0.85,
              }}
            >
              East India&apos;s Leading Running Community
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
