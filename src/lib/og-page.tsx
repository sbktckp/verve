/* eslint-disable @next/next/no-img-element -- satori renders plain <img> */
import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { ImageResponse } from "next/og";
import { loadAnton, loadLogo } from "@/lib/og-assets";
import { CHRISTMAS } from "@/lib/festive";

// One branded link-preview layout shared by every page that doesn't have a
// bespoke design: brick card, big two-line Anton title, optional live stats,
// optional photos on the right. Emitted as a compact JPEG so WhatsApp (which
// skips previews over ~300KB) always shows it.

const BRICK = "#b23226";
const BRICK_DARK = "#8f2720";
const CREAM = "#f0e4cc";
const INK = "#1a1512";
const AMBER = "#fcd34d";
const BULBS = ["#ff4d4d", "#f5c542", "#3fbf6e", "#4da3ff", "#ff9f40"];

export const OG_SIZE = { width: 1200, height: 630 };

export type OgStat = { value: string; label: string };

export type PageOgOptions = {
  /** small pill above the title, e.g. "Community" */
  kicker?: string;
  /** one or two lines; the second line is drawn in ink for contrast */
  title: [string] | [string, string];
  subtitle?: string;
  /** big numbers row, e.g. live runner count */
  stats?: OgStat[];
  /** path shown in the url pill, e.g. "/community" */
  path: string;
  /** public paths of up to 3 photos, fanned as prints on the right */
  photos?: string[];
  /** a single tall portrait on the right (people pages) */
  portrait?: string;
  /** Cache-Control for the response; static pages can cache for a long time */
  cacheControl?: string;
};

// Satori can't decode webp, so every photo goes through sharp to a jpeg data URL.
async function photoData(file: string, w: number, h: number, position = "attention") {
  try {
    const buf = await readFile(path.join(process.cwd(), "public", file));
    const out = await sharp(buf)
      .rotate()
      .resize(w * 2, h * 2, { fit: "cover", position })
      .jpeg({ quality: 78 })
      .toBuffer();
    return `data:image/jpeg;base64,${out.toString("base64")}`;
  } catch {
    return null;
  }
}

// Anton is condensed: uppercase glyphs average a bit under half an em.
function titleSize(lines: string[], width: number, max: number) {
  const longest = Math.max(...lines.map((l) => l.length), 1);
  return Math.max(64, Math.min(max, Math.floor(width / (0.5 * longest))));
}

const PRINT_W = 250;
const PRINT_H = 300;
const PORTRAIT_W = 330;
const PORTRAIT_H = 420;

export async function renderPageOg(opts: PageOgOptions): Promise<Response> {
  const hasPhotos = !!opts.photos?.length;
  const hasPortrait = !!opts.portrait;
  const [antonData, logoSrc, photos, portrait] = await Promise.all([
    loadAnton(),
    loadLogo(),
    Promise.all((opts.photos ?? []).slice(0, 3).map((p) => photoData(p, PRINT_W, PRINT_H))),
    opts.portrait ? photoData(opts.portrait, PORTRAIT_W, PORTRAIT_H, "north") : null,
  ]);
  const display = antonData ? "Anton" : "sans-serif";
  const leftWidth = hasPhotos || hasPortrait ? 640 : 1020;
  // Stats need vertical room, so the title steps down when they are shown.
  const size = titleSize(opts.title, leftWidth, opts.stats?.length ? 112 : 150);
  const prints = photos.filter((p): p is string => !!p);

  const png = new ImageResponse(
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
          alt=""
          src={logoSrc}
          width={560}
          height={560}
          style={{ position: "absolute", bottom: -150, left: -150, opacity: 0.07 }}
        />
        <div
          style={{
            position: "absolute",
            top: -260,
            left: -200,
            width: 900,
            height: 900,
            borderRadius: 9999,
            background:
              "radial-gradient(circle, rgba(240,228,204,0.16) 0%, rgba(240,228,204,0) 70%)",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: -110,
            right: -150,
            width: 1100,
            height: 170,
            background: BRICK_DARK,
            transform: "rotate(-6deg)",
            display: "flex",
          }}
        />

        {CHRISTMAS && (
          <svg
            width="1200"
            height="56"
            viewBox="0 0 1200 56"
            style={{ position: "absolute", top: 0, left: 0 }}
          >
            <path
              d={
                "M0 6 " +
                Array.from({ length: 12 }, (_, i) => `Q ${i * 100 + 50} 34 ${(i + 1) * 100} 6`).join(" ")
              }
              fill="none"
              stroke="#5a1a14"
              strokeWidth="3"
            />
            {Array.from({ length: 24 }, (_, i) => {
              const x = i * 50 + 25;
              const seg = (x % 100) / 100;
              const y = 6 + 4 * 28 * seg * (1 - seg) * 0.95;
              return (
                <g key={i}>
                  <rect x={x - 4} y={y - 2} width="8" height="6" rx="1.5" fill="#3a2a22" />
                  <ellipse cx={x} cy={y + 11} rx="6" ry="9" fill={BULBS[i % BULBS.length]} />
                  <ellipse cx={x - 2} cy={y + 7} rx="1.8" ry="2.6" fill="#ffffff" opacity="0.55" />
                </g>
              );
            })}
          </svg>
        )}

        {/* left: brand, title, subtitle, stats, url */}
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            width: leftWidth + 140,
            height: 604,
            padding: "40px 0 0 80px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <img alt="" src={logoSrc} width={44} height={44} />
            <div
              style={{
                display: "flex",
                color: CREAM,
                fontSize: 22,
                fontWeight: 700,
                letterSpacing: 6,
                textTransform: "uppercase",
                opacity: 0.9,
              }}
            >
              Verve Run Club
            </div>
            {opts.kicker && (
              <div
                style={{
                  display: "flex",
                  marginLeft: 6,
                  padding: "6px 14px",
                  borderRadius: 9999,
                  background: INK,
                  color: AMBER,
                  fontSize: 17,
                  fontWeight: 800,
                  letterSpacing: 2,
                  textTransform: "uppercase",
                }}
              >
                {opts.kicker}
              </div>
            )}
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              marginTop: 18,
              fontFamily: display,
              fontSize: size,
              lineHeight: 0.92,
              letterSpacing: -1,
              textTransform: "uppercase",
              color: CREAM,
              textShadow: "0 8px 24px rgba(0,0,0,0.3)",
            }}
          >
            <span style={{ display: "flex" }}>{opts.title[0]}</span>
            {opts.title[1] && (
              <span style={{ display: "flex", color: INK, textShadow: "none" }}>{opts.title[1]}</span>
            )}
          </div>

          {opts.subtitle && (
            <div
              style={{
                display: "flex",
                marginTop: 18,
                maxWidth: leftWidth,
                color: CREAM,
                fontSize: 26,
                fontWeight: 600,
                lineHeight: 1.3,
                opacity: 0.9,
              }}
            >
              {opts.subtitle}
            </div>
          )}

          {opts.stats && opts.stats.length > 0 && (
            <div style={{ display: "flex", gap: 14, marginTop: 24 }}>
              {opts.stats.map((s) => (
                <div
                  key={s.label}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    padding: "12px 22px 14px",
                    borderRadius: 18,
                    background: INK,
                    boxShadow: "0 8px 20px rgba(0,0,0,0.3)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      fontFamily: display,
                      fontSize: 58,
                      lineHeight: 1,
                      color: CREAM,
                    }}
                  >
                    {s.value}
                  </div>
                  <div
                    style={{
                      display: "flex",
                      marginTop: 6,
                      fontSize: 15,
                      fontWeight: 800,
                      letterSpacing: 2,
                      color: AMBER,
                      textTransform: "uppercase",
                    }}
                  >
                    {s.label}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div style={{ display: "flex", marginTop: 26 }}>
            <div
              style={{
                display: "flex",
                padding: "9px 20px",
                borderRadius: 9999,
                border: `3px solid ${CREAM}`,
                color: CREAM,
                fontSize: 20,
                fontWeight: 700,
                letterSpacing: 2,
                textTransform: "lowercase",
                opacity: 0.85,
              }}
            >
              {`ververun.club${opts.path === "/" ? "" : opts.path}`}
            </div>
          </div>
        </div>

        {/* right: fanned prints */}
        {prints.length > 0 && (
          <div
            style={{
              position: "absolute",
              right: 30,
              top: 0,
              width: 480,
              height: 604,
              display: "flex",
            }}
          >
            {prints.map((src, i) => {
              const n = prints.length;
              const offset = i - (n - 1) / 2;
              // explicit left/top per card: satori mis-sizes absolute children
              // of a centring flex box, so each print is placed by hand
              return (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    left: 240 - (PRINT_W + 20) / 2 + offset * 105,
                    top: 302 - (PRINT_H + 44) / 2 + Math.abs(offset) * 22,
                    display: "flex",
                    width: PRINT_W + 20,
                    height: PRINT_H + 44,
                    padding: "10px 10px 34px",
                    background: "#faf4e6",
                    borderRadius: 4,
                    boxShadow: "0 18px 40px rgba(0,0,0,0.45)",
                    transform: `rotate(${offset * 9}deg)`,
                  }}
                >
                  <img alt="" src={src} width={PRINT_W} height={PRINT_H} style={{ width: PRINT_W, height: PRINT_H, flexShrink: 0, objectFit: "cover" }} />
                </div>
              );
            })}
          </div>
        )}

        {/* right: single portrait */}
        {portrait && (
          <div
            style={{
              position: "absolute",
              right: 80,
              top: 80,
              display: "flex",
              borderRadius: 26,
              border: `5px solid ${INK}`,
              boxShadow: `10px 10px 0 ${INK}`,
              overflow: "hidden",
              transform: "rotate(3deg)",
            }}
          >
            <img alt="" src={portrait} width={PORTRAIT_W} height={PORTRAIT_H} style={{ width: PORTRAIT_W, height: PORTRAIT_H, flexShrink: 0, objectFit: "cover" }} />
          </div>
        )}

        {/* checkered finish line */}
        <div style={{ position: "absolute", bottom: 0, left: 0, width: "100%", height: 26, display: "flex" }}>
          {Array.from({ length: 30 }).map((_, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                width: 40,
                height: 26,
                background: i % 2 === 0 ? CREAM : BRICK_DARK,
              }}
            />
          ))}
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: antonData
        ? [{ name: "Anton", data: antonData, style: "normal", weight: 400 }]
        : undefined,
    }
  );

  const jpeg = await sharp(Buffer.from(await png.arrayBuffer()))
    .jpeg({ quality: 74, mozjpeg: true, progressive: true })
    .toBuffer();
  return new Response(new Uint8Array(jpeg), {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": opts.cacheControl ?? "public, max-age=86400, s-maxage=86400",
    },
  });
}
