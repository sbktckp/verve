import "server-only";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import path from "node:path";
import { loadAnton, loadLogo } from "@/lib/og-assets";

const BRICK = "#b23226";
const BRICK_DARK = "#8f2720";
const CREAM = "#f0e4cc";
const INK = "#1a1512";
const GOLD = "#ffd84a";

async function tile(name: string, width: number, height: number) {
  const buf = await sharp(
    path.join(process.cwd(), "public/albums/verve-field-day", name)
  )
    .resize(width, height, { fit: "cover" })
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer();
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

// Link-preview card for the Verve Field Day gallery, built from real photos
// of the run. Used for /gallery/verve-field-day.
export async function renderFieldDayOg(): Promise<Response> {
  const [anton, logo, jump, sprint, night, relay] = await Promise.all([
    loadAnton(),
    loadLogo(),
    tile("02.webp", 280, 350),
    tile("09.webp", 300, 200),
    tile("12.webp", 270, 190),
    tile("08.webp", 230, 300),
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
            top: 260,
            left: -100,
            width: 1500,
            height: 150,
            background: "rgba(0,0,0,0.16)",
            transform: "rotate(-8deg)",
            display: "flex",
          }}
        />

        <Tile src={jump} left={615} top={20} width={270} height={340} rotate={-6} />
        <Tile src={sprint} left={900} top={45} width={290} height={195} rotate={5} />
        <Tile src={night} left={905} top={260} width={265} height={185} rotate={-5} />
        <Tile src={relay} left={650} top={330} width={225} height={290} rotate={4} />

        {/* Sticker */}
        <div
          style={{
            position: "absolute",
            left: 700,
            top: 275,
            display: "flex",
            background: GOLD,
            color: INK,
            fontFamily: display,
            fontSize: 34,
            padding: "6px 20px",
            transform: "rotate(-8deg)",
            textTransform: "uppercase",
            boxShadow: "0 10px 24px rgba(0,0,0,0.4)",
          }}
        >
          PBs. Then pure chaos.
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
              fontSize: 108,
              lineHeight: 0.9,
              textTransform: "uppercase",
              textShadow: "0 6px 0 rgba(0,0,0,0.25)",
            }}
          >
            <div style={{ display: "flex" }}>Verve</div>
            <div style={{ display: "flex" }}>
              Field&nbsp;<span style={{ color: GOLD }}>Day</span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              marginTop: 24,
              color: CREAM,
              fontSize: 30,
              fontWeight: 800,
              textTransform: "uppercase",
              letterSpacing: 1,
            }}
          >
            Track first. Then the floodlights.
          </div>

          <div style={{ display: "flex", gap: 10, marginTop: 20, flexWrap: "wrap" }}>
            {["3-7 KM", "Relay", "Kabaddi", "Volleyball"].map((s) => (
              <div
                key={s}
                style={{
                  display: "flex",
                  background: CREAM,
                  color: BRICK,
                  fontSize: 20,
                  fontWeight: 800,
                  padding: "8px 16px",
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
            28 Sept · Under the lights · ververun.club/gallery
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
