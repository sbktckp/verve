import { ImageResponse } from "next/og";
import { loadAnton, loadLogo } from "@/lib/og-assets";
import { ticketsLeft, ticketsTotal } from "@/lib/spots";
import type { Run } from "@/lib/types";
import { formatRunDate } from "@/lib/format";

const PINE = "#1f5c3a";
const PINE_DARK = "#123322";
const GOLD = "#e0b14a";
const CREAM = "#f0e4cc";
const SNOW = "#fffaf0";
const RED = "#c8102e";
const INK = "#1a1512";
const BULBS = ["#ff4d4d", "#f5c542", "#3fbf6e", "#4da3ff", "#ff9f40"];

// Deterministic "random" so every render of the card looks the same.
function seeded(i: number) {
  const x = Math.sin(i * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

// Link preview for the festive duo run. Never shows the hidden price tier,
// a placeholder date (date_tba), or any name for the run.
export async function renderChristmasRunOg(run: Run | null) {
  const [antonData, logoSrc] = await Promise.all([loadAnton(), loadLogo()]);
  const display = antonData ? "Anton" : "sans-serif";

  const opensAt = run?.registrationOpensAt ? new Date(run.registrationOpensAt) : null;
  const notOpen = !!opensAt && Date.now() < opensAt.getTime();
  const fee = run?.feeInr ?? 199;
  // duo tickets, not runners: one ticket = two runners
  const left = run ? ticketsLeft(run) : 40;
  const total = run ? ticketsTotal(run) : 40;
  const status = notOpen
    ? "Registrations open tonight · 12 AM"
    : run?.earlyBird
      ? "Early bird is live"
      : "Registrations are open";

  const flakes = Array.from({ length: 34 }, (_, i) => ({
    x: Math.round(seeded(i) * 1200),
    y: Math.round(40 + seeded(i + 100) * 470),
    r: 2 + Math.round(seeded(i + 200) * 4),
    o: 0.25 + seeded(i + 300) * 0.5,
  }));

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          overflow: "hidden",
          background: `linear-gradient(155deg, #2e8452 0%, ${PINE} 40%, ${PINE_DARK} 100%)`,
          fontFamily: display,
        }}
      >
        {/* warm glow behind the ticket */}
        <div
          style={{
            position: "absolute",
            right: -120,
            top: 40,
            width: 620,
            height: 620,
            borderRadius: 9999,
            background: "radial-gradient(circle, rgba(224,177,74,0.35), rgba(224,177,74,0) 65%)",
            display: "flex",
          }}
        />

        {/* falling snow */}
        {flakes.map((f, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: f.x,
              top: f.y,
              width: f.r * 2,
              height: f.r * 2,
              borderRadius: 9999,
              background: SNOW,
              opacity: f.o,
              display: "flex",
            }}
          />
        ))}

        {/* string lights along the top */}
        <svg
          width="1200"
          height="60"
          viewBox="0 0 1200 60"
          style={{ position: "absolute", top: 0, left: 0 }}
        >
          <path
            d={
              "M0 8 " +
              Array.from({ length: 12 }, (_, i) => `Q ${i * 100 + 50} 40 ${(i + 1) * 100} 8`).join(" ")
            }
            fill="none"
            stroke="#0c2416"
            strokeWidth="3"
          />
          {Array.from({ length: 24 }, (_, i) => {
            const x = i * 50 + 25;
            const seg = (x % 100) / 100;
            const y = 8 + 4 * 32 * seg * (1 - seg) * 0.95;
            return (
              <g key={i}>
                <rect x={x - 4} y={y - 2} width="8" height="6" rx="1.5" fill="#33453a" />
                <ellipse cx={x} cy={y + 12} rx="7" ry="10" fill={BULBS[i % BULBS.length]} />
                <ellipse cx={x - 2} cy={y + 8} rx="2" ry="3" fill="#ffffff" opacity="0.55" />
              </g>
            );
          })}
        </svg>

        {/* left column */}
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            padding: "92px 0 0 80px",
            width: 760,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <img src={logoSrc} width={40} height={40} alt="" />
            <div
              style={{
                display: "flex",
                color: CREAM,
                fontSize: 22,
                letterSpacing: 5,
                textTransform: "uppercase",
                opacity: 0.9,
              }}
            >
              Verve Run Club
            </div>
            <div
              style={{
                display: "flex",
                marginLeft: 6,
                padding: "6px 14px",
                borderRadius: 9999,
                background: GOLD,
                color: INK,
                fontSize: 18,
                letterSpacing: 2,
                textTransform: "uppercase",
              }}
            >
              🎄 Festive special
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              marginTop: 18,
              fontSize: 156,
              lineHeight: 0.92,
              letterSpacing: -2,
              textTransform: "uppercase",
              textShadow: "0 10px 30px rgba(0,0,0,0.35)",
            }}
          >
            <span style={{ display: "flex", color: CREAM }}>Coming</span>
            <span style={{ display: "flex", color: GOLD }}>Soon</span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 22 }}>
            <div
              style={{
                display: "flex",
                width: 14,
                height: 14,
                borderRadius: 9999,
                background: RED,
                boxShadow: "0 0 0 5px rgba(200,16,46,0.3)",
              }}
            />
            <div style={{ display: "flex", color: CREAM, fontSize: 30, letterSpacing: 1 }}>
              {status}
            </div>
            {run && !run.dateTba && (
              <div
                style={{
                  display: "flex",
                  marginLeft: 8,
                  padding: "4px 14px",
                  borderRadius: 9999,
                  background: CREAM,
                  color: PINE_DARK,
                  fontSize: 26,
                  letterSpacing: 1,
                  textTransform: "uppercase",
                }}
              >
                {formatRunDate(run.date)}
              </div>
            )}
          </div>

          <div style={{ display: "flex", gap: 10, marginTop: 22 }}>
            {["🎀 Wristbands", "🍰 Tiramisu", "🥫 Red Bull", "🏃 5K run"].map((p) => (
              <div
                key={p}
                style={{
                  display: "flex",
                  padding: "8px 16px",
                  borderRadius: 9999,
                  background: "rgba(240,228,204,0.12)",
                  border: "2px solid rgba(240,228,204,0.25)",
                  color: CREAM,
                  fontSize: 22,
                }}
              >
                {p}
              </div>
            ))}
          </div>
        </div>

        {/* the duo ticket */}
        <div
          style={{
            position: "absolute",
            right: 70,
            top: 120,
            width: 330,
            display: "flex",
            flexDirection: "column",
            transform: "rotate(6deg)",
            borderRadius: 26,
            background: SNOW,
            boxShadow: "0 30px 60px rgba(0,0,0,0.45)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              padding: "26px 24px 18px",
              background: RED,
              color: SNOW,
            }}
          >
            <div style={{ display: "flex", fontSize: 20, letterSpacing: 6, textTransform: "uppercase", opacity: 0.85 }}>
              Duo pass
            </div>
            <div style={{ display: "flex", fontSize: 88, lineHeight: 1, marginTop: 4, textTransform: "uppercase" }}>
              Admit 2
            </div>
          </div>
          {/* perforation */}
          <div style={{ display: "flex", justifyContent: "space-between", padding: "0 6px", marginTop: -7 }}>
            {Array.from({ length: 14 }).map((_, i) => (
              <div
                key={i}
                style={{ display: "flex", width: 14, height: 14, borderRadius: 9999, background: PINE }}
              />
            ))}
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "14px 24px 26px" }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 10, color: INK }}>
              <span style={{ display: "flex", fontSize: 86, lineHeight: 1 }}>₹{fee}</span>
              <span style={{ display: "flex", fontSize: 28, opacity: 0.6 }}>for two</span>
            </div>
            <div
              style={{
                display: "flex",
                marginTop: 12,
                padding: "8px 18px",
                borderRadius: 9999,
                background: PINE,
                color: CREAM,
                fontSize: 22,
                letterSpacing: 1,
              }}
            >
              Only {left} of {total} duo tickets
            </div>
            <div style={{ display: "flex", marginTop: 10, color: INK, fontSize: 20, opacity: 0.55 }}>
              Early bird price won&apos;t last
            </div>
          </div>
        </div>

        {/* tree line + snowbank */}
        <svg
          width="1200"
          height="130"
          viewBox="0 0 1200 130"
          style={{ position: "absolute", left: 0, bottom: 0 }}
        >
          {[760, 860, 940, 1030, 1120, 1180].map((x, i) => {
            const h = 70 + ((i * 23) % 45);
            return (
              <polygon
                key={x}
                points={`${x - 30},${112} ${x},${112 - h} ${x + 30},${112}`}
                fill="#0b2015"
                opacity="0.9"
              />
            );
          })}
          <path d="M0 96 C 200 70, 420 118, 640 96 S 1000 76, 1200 100 L1200 130 L0 130 Z" fill={SNOW} />
          <path d="M0 112 C 260 100, 520 128, 800 112 S 1080 104, 1200 116 L1200 130 L0 130 Z" fill="#e6edf0" />
        </svg>

        <div
          style={{
            position: "absolute",
            left: 80,
            bottom: 18,
            display: "flex",
            color: PINE_DARK,
            fontSize: 22,
            letterSpacing: 4,
            textTransform: "uppercase",
          }}
        >
          ververun.club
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
