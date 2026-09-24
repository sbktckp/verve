import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { ImageResponse } from "next/og";
import { loadAnton, loadLogo } from "@/lib/og-assets";
import { team } from "@/lib/team";

export const alt = "The Verve Run Club crew";
export const size = { width: 1200, height: 630 };
export const contentType = "image/jpeg";

const BRICK = "#b23226";
const BRICK_DARK = "#8f2720";
const CREAM = "#f0e4cc";
const INK = "#1a1512";
const AMBER = "#fcd34d";

const CARD_W = 240;
const CARD_H = 262;

// Satori can't decode webp, so crop each portrait to the card ratio (biased
// to the salient region so faces stay in frame) and pass it as a jpeg.
async function portrait(file: string) {
  const buf = await readFile(path.join(process.cwd(), "public", file));
  const out = await sharp(buf)
    .resize(CARD_W * 2, CARD_H * 2, { fit: "cover", position: "north" })
    .jpeg({ quality: 80 })
    .toBuffer();
  return `data:image/jpeg;base64,${out.toString("base64")}`;
}

const tilts = [-2, 1.5, -1, 1.5, -1.5, 2];

export default async function Image() {
  const [antonData, logoSrc, photos] = await Promise.all([
    loadAnton(),
    loadLogo(),
    Promise.all(team.map((m) => portrait(m.photo))),
  ]);

  const png = new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          position: "relative",
          background: BRICK,
          overflow: "hidden",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -260,
            left: -200,
            width: 900,
            height: 900,
            borderRadius: 9999,
            background:
              "radial-gradient(circle, rgba(240,228,204,0.18) 0%, rgba(240,228,204,0) 70%)",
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

        <div
          style={{
            display: "flex",
            alignItems: "center",
            width: "100%",
            height: 604,
            padding: "0 50px",
          }}
        >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            width: 340,
            paddingRight: 20,
          }}
        >
          <img src={logoSrc} width={64} height={64} />
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              marginTop: 22,
              fontFamily: antonData ? "Anton" : "sans-serif",
              fontSize: 112,
              color: CREAM,
              textTransform: "uppercase",
              lineHeight: 0.92,
              transform: "rotate(-3deg)",
              textShadow: "0 6px 18px rgba(0,0,0,0.3)",
            }}
          >
            <span style={{ display: "flex" }}>Meet</span>
            <span style={{ display: "flex" }}>the</span>
            <span style={{ display: "flex", color: INK }}>crew</span>
          </div>
          <div
            style={{
              display: "flex",
              alignSelf: "flex-start",
              marginTop: 26,
              background: INK,
              color: AMBER,
              fontSize: 18,
              fontWeight: 700,
              letterSpacing: 3,
              padding: "9px 18px",
              borderRadius: 9999,
              textTransform: "uppercase",
            }}
          >
            Verve Run Club · Est. 2025
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            rowGap: 22,
            width: 3 * CARD_W + 2 * 18,
          }}
        >
          {team.map((m, i) => (
            <div
              key={m.slug}
              style={{
                display: "flex",
                position: "relative",
                width: CARD_W,
                height: CARD_H,
                borderRadius: 22,
                border: `4px solid ${INK}`,
                boxShadow: `7px 7px 0 ${INK}`,
                overflow: "hidden",
                transform: `rotate(${tilts[i]}deg)`,
                background: INK,
              }}
            >
              <img
                src={photos[i]}
                width={CARD_W - 8}
                height={CARD_H - 8}
                style={{ objectFit: "cover" }}
              />
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  bottom: 0,
                  height: 110,
                  display: "flex",
                  background:
                    "linear-gradient(to top, rgba(26,21,18,0.96), rgba(26,21,18,0))",
                }}
              />
              {i === 0 && (
                <div
                  style={{
                    position: "absolute",
                    top: 8,
                    left: 8,
                    display: "flex",
                    background: AMBER,
                    color: INK,
                    fontSize: 13,
                    fontWeight: 800,
                    letterSpacing: 2,
                    padding: "3px 9px",
                    borderRadius: 9999,
                  }}
                >
                  FOUNDER
                </div>
              )}
              <div
                style={{
                  position: "absolute",
                  left: 10,
                  right: 10,
                  bottom: 10,
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    fontFamily: antonData ? "Anton" : "sans-serif",
                    fontSize: 25,
                    lineHeight: 1,
                    color: CREAM,
                    textTransform: "uppercase",
                    letterSpacing: 0.5,
                  }}
                >
                  {m.name.split(" ")[0]}
                </div>
                <div
                  style={{
                    display: "flex",
                    marginTop: 5,
                    fontSize: 11,
                    fontWeight: 800,
                    letterSpacing: 1.5,
                    color: AMBER,
                    textTransform: "uppercase",
                    lineHeight: 1.2,
                  }}
                >
                  {m.role === "Director of Growth & Technology"
                    ? "Growth & Tech"
                    : m.role}
                </div>
              </div>
            </div>
          ))}
        </div>
        </div>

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
              }}
            />
          ))}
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

  // WhatsApp skips previews above ~300KB, and ImageResponse only emits PNG,
  // so re-encode to a compact progressive JPEG.
  const jpeg = await sharp(Buffer.from(await png.arrayBuffer()))
    .jpeg({ quality: 72, mozjpeg: true, progressive: true })
    .toBuffer();
  return new Response(new Uint8Array(jpeg), {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
