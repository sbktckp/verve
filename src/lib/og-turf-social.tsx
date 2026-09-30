import "server-only";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { loadAnton, loadLogo } from "@/lib/og-assets";
import { PERK_MOVIE, PERK_POSTER } from "@/lib/perks";

const BRICK = "#b23226";
const BRICK_DARK = "#8f2720";
const CREAM = "#f0e4cc";
const INK = "#1a1512";
const GOLD = "#ffd84a";

async function poster() {
  const buf = await sharp(path.join(process.cwd(), "public", PERK_POSTER))
    .resize(180, 225)
    .jpeg({ quality: 80 })
    .toBuffer();
  return `data:image/jpeg;base64,${buf.toString("base64")}`;
}

async function photo(name: string) {
  const buf = await readFile(path.join(process.cwd(), "public/og", name));
  return `data:image/jpeg;base64,${buf.toString("base64")}`;
}

function Tile({
  src,
  left,
  top,
  width,
  height,
  rotate,
}: {
  src: string;
  left: number;
  top: number;
  width: number;
  height: number;
  rotate: number;
}) {
  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        width,
        height,
        display: "flex",
        padding: 8,
        background: CREAM,
        transform: `rotate(${rotate}deg)`,
        boxShadow: "0 18px 40px rgba(0,0,0,0.45)",
      }}
    >
      <img
        src={src}
        width={width - 16}
        height={height - 16}
        style={{ objectFit: "cover" }}
      />
    </div>
  );
}

// Link-preview card for Verve Turf Social 2.0, built from real photos of
// the first Turf Social. Used for /runs and the 2.0 run page.
export async function renderTurfSocialOg(): Promise<Response> {
  const [anton, logo, runners, football, cricket, pickleball, moviePoster] =
    await Promise.all([
      loadAnton(),
      loadLogo(),
      photo("runners.jpg"),
      photo("football.jpg"),
      photo("cricket.jpg"),
      photo("pickleball.jpg"),
      poster(),
    ]);
  const display = anton ? "Anton" : "sans-serif";

  const png = new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: `linear-gradient(135deg, ${BRICK} 0%, ${BRICK_DARK} 100%)`,
          overflow: "hidden",
          fontFamily: "sans-serif",
        }}
      >
        <img
          src={logo}
          width={640}
          height={640}
          style={{ position: "absolute", left: -120, top: -80, opacity: 0.07 }}
        />
        <div
          style={{
            position: "absolute",
            top: 250,
            left: -100,
            width: 1500,
            height: 150,
            background: "rgba(0,0,0,0.16)",
            transform: "rotate(-8deg)",
            display: "flex",
          }}
        />

        <Tile src={runners} left={620} top={30} width={280} height={350} rotate={-6} />
        <Tile src={football} left={905} top={10} width={280} height={350} rotate={5} />
        <Tile src={cricket} left={655} top={345} width={270} height={270} rotate={4} />
        <Tile src={pickleball} left={935} top={375} width={230} height={230} rotate={-5} />

        {/* Sticker */}
        <div
          style={{
            position: "absolute",
            left: 735,
            top: 300,
            display: "flex",
            background: GOLD,
            color: INK,
            fontFamily: display,
            fontSize: 38,
            padding: "6px 22px",
            transform: "rotate(-8deg)",
            textTransform: "uppercase",
            boxShadow: "0 10px 24px rgba(0,0,0,0.4)",
          }}
        >
          No stock. Real runners.
        </div>

        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            width: 640,
            height: "100%",
            padding: "0 0 0 64px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <img src={logo} width={44} height={44} />
            <div
              style={{
                display: "flex",
                color: CREAM,
                fontSize: 22,
                letterSpacing: 7,
                fontWeight: 700,
                textTransform: "uppercase",
              }}
            >
              Verve Run Club
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              marginTop: 22,
              color: CREAM,
              fontFamily: display,
              fontSize: 128,
              lineHeight: 0.9,
              textTransform: "uppercase",
              textShadow: "0 6px 0 rgba(0,0,0,0.25)",
            }}
          >
            <div style={{ display: "flex" }}>Verve turf</div>
            <div style={{ display: "flex" }}>
              Social&nbsp;<span style={{ color: GOLD }}>2.0</span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 16,
              alignSelf: "flex-start",
              marginTop: 24,
              background: GOLD,
              color: INK,
              padding: "12px 24px 12px 12px",
              borderRadius: 14,
              transform: "rotate(-2deg)",
              boxShadow: "0 10px 24px rgba(0,0,0,0.4)",
            }}
          >
            <img
              src={moviePoster}
              width={80}
              height={100}
              style={{ borderRadius: 6, objectFit: "cover", boxShadow: "0 6px 14px rgba(0,0,0,0.4)" }}
            />
            <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                display: "flex",
                fontSize: 22,
                fontWeight: 800,
                letterSpacing: 3,
                textTransform: "uppercase",
              }}
            >
              Free movie tickets
            </div>
            <div
              style={{
                display: "flex",
                fontFamily: display,
                fontSize: 40,
                lineHeight: 1.05,
                textTransform: "uppercase",
              }}
            >
              {PERK_MOVIE}
            </div>
            <div
              style={{
                display: "flex",
                marginTop: 4,
                fontSize: 23,
                fontWeight: 800,
              }}
            >
              First 2 to finish win 2 tickets each
            </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
            {["Football", "Pickleball", "Cricket"].map((s) => (
              <div
                key={s}
                style={{
                  display: "flex",
                  background: CREAM,
                  color: BRICK,
                  fontSize: 22,
                  fontWeight: 800,
                  padding: "8px 18px",
                  borderRadius: 999,
                  textTransform: "uppercase",
                  letterSpacing: 2,
                }}
              >
                {s}
              </div>
            ))}
          </div>

          <div
            style={{
              display: "flex",
              marginTop: 26,
              color: CREAM,
              fontSize: 26,
              fontWeight: 700,
              opacity: 0.9,
            }}
          >
            2 Oct · 3:30 – 6:30 PM · ververun.club/runs
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            width: "100%",
            height: 22,
            display: "flex",
          }}
        >
          {Array.from({ length: 30 }).map((_, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                width: 40,
                height: 22,
                background: i % 2 === 0 ? CREAM : INK,
              }}
            />
          ))}
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: anton
        ? [{ name: "Anton", data: anton, style: "normal", weight: 400 }]
        : undefined,
    }
  );

  // WhatsApp and others drop previews over a few hundred KB; the PNG from
  // ImageResponse is ~900 KB, so re-encode as JPEG.
  const jpeg = await sharp(Buffer.from(await png.arrayBuffer()))
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer();
  return new Response(new Uint8Array(jpeg), {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
