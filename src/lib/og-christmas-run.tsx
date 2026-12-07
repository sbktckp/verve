import { ImageResponse } from "next/og";
import { loadAnton, loadLogo } from "@/lib/og-assets";

const PINE = "#1f5c3a";
const PINE_DARK = "#163f29";
const GOLD = "#e0b14a";
const CREAM = "#f0e4cc";
const RED = "#c8102e";

// Link preview for the Christmas run (name not out yet). Never mentions the hidden ₹249 tier.
export async function renderChristmasRunOg() {
  const [antonData, logoSrc] = await Promise.all([loadAnton(), loadLogo()]);
  const fontFamily = antonData ? "Anton" : "sans-serif";
  const baubles: [number, number, string, number][] = [
    [90, 70, GOLD, 46],
    [250, 120, RED, 58],
    [930, 90, CREAM, 40],
    [1080, 140, GOLD, 52],
  ];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: `linear-gradient(160deg, #2b7a4b 0%, ${PINE} 45%, ${PINE_DARK} 100%)`,
          overflow: "hidden",
          fontFamily: "sans-serif",
        }}
      >
        {baubles.map(([x, len, color, size]) => (
          <div
            key={x}
            style={{
              position: "absolute",
              left: x,
              top: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <div style={{ display: "flex", width: 2, height: len, background: "rgba(240,228,204,0.5)" }} />
            <div
              style={{
                display: "flex",
                width: size,
                height: size,
                borderRadius: 9999,
                background: `radial-gradient(circle at 32% 30%, #ffffffaa, ${color} 45%)`,
                boxShadow: "0 10px 24px rgba(0,0,0,0.35)",
              }}
            />
          </div>
        ))}

        {/* snowbank */}
        <div
          style={{
            position: "absolute",
            left: -60,
            right: -60,
            bottom: -120,
            height: 200,
            borderRadius: "50%",
            background: "#fffaf0",
            display: "flex",
          }}
        />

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
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <img src={logoSrc} width={44} height={44} alt="" />
            <div
              style={{
                display: "flex",
                color: CREAM,
                fontSize: 22,
                letterSpacing: 6,
                fontWeight: 700,
                textTransform: "uppercase",
              }}
            >
              Verve Run Club · Festive special
            </div>
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 16,
              color: CREAM,
              fontFamily,
              fontSize: 150,
              lineHeight: 0.9,
              textTransform: "uppercase",
              textShadow: "0 8px 24px rgba(0,0,0,0.35)",
            }}
          >
            Coming Soon
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 26 }}>
            <div
              style={{
                display: "flex",
                background: GOLD,
                color: PINE_DARK,
                fontSize: 32,
                fontWeight: 800,
                padding: "12px 28px",
                borderRadius: 9999,
              }}
            >
              ₹199 for two
            </div>
            <div style={{ display: "flex", color: CREAM, fontSize: 26, fontWeight: 700 }}>
              Only 80 spots · early bird won&apos;t last
            </div>
          </div>
          <div style={{ display: "flex", marginTop: 18, color: CREAM, fontSize: 24, opacity: 0.85 }}>
            🎀 Wristband · 🏃 The run · 🍰 Tiramisu · 🎉 Fun
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: antonData
        ? [{ name: "Anton", data: antonData, style: "normal", weight: 400 }]
        : undefined,
    }
  );
}
