// Tiny dependency-free festive confetti: absolutely positioned bits animated
// with the Web Animations API, removed when done. Safe to call repeatedly.

const COLORS = ["#c8102e", "#e23b3b", "#1f5c3a", "#2f8f4e", "#e0b14a", "#f3d27a", "#fffaf0"];
const SHAPES = ["square", "circle", "strip", "flake"] as const;

let layer: HTMLDivElement | null = null;

function getLayer() {
  if (layer && document.body.contains(layer)) return layer;
  layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  Object.assign(layer.style, {
    position: "fixed",
    inset: "0",
    pointerEvents: "none",
    zIndex: "120",
    overflow: "hidden",
  });
  document.body.appendChild(layer);
  return layer;
}

export type ConfettiOptions = {
  /** viewport x/y of the burst origin; defaults to screen centre */
  x?: number;
  y?: number;
  count?: number;
  /** how far pieces fly, in px */
  spread?: number;
};

/** Burst festive confetti from a point. No-op with reduced motion. */
export function confetti({ x, y, count = 60, spread = 260 }: ConfettiOptions = {}) {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const root = getLayer();
  const ox = x ?? window.innerWidth / 2;
  const oy = y ?? window.innerHeight / 2;

  for (let i = 0; i < count; i++) {
    const el = document.createElement("span");
    const shape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    const size = 6 + Math.random() * 7;
    Object.assign(el.style, {
      position: "absolute",
      left: `${ox}px`,
      top: `${oy}px`,
      width: `${shape === "strip" ? size * 0.4 : size}px`,
      height: `${shape === "strip" ? size * 1.6 : size}px`,
      background: shape === "flake" ? "transparent" : color,
      borderRadius: shape === "circle" ? "9999px" : "2px",
      color,
      fontSize: `${size + 4}px`,
      lineHeight: "1",
      willChange: "transform, opacity",
    });
    if (shape === "flake") el.textContent = "❄";
    root.appendChild(el);

    const angle = Math.random() * Math.PI * 2;
    const dist = spread * (0.35 + Math.random() * 0.65);
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist - spread * 0.35;
    const fall = 180 + Math.random() * 260;
    const spin = (Math.random() - 0.5) * 900;
    const duration = 1100 + Math.random() * 900;

    const anim = el.animate(
      [
        { transform: "translate(-50%, -50%) scale(0.6) rotate(0deg)", opacity: 1 },
        {
          transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1) rotate(${spin / 2}deg)`,
          opacity: 1,
          offset: 0.45,
        },
        {
          transform: `translate(calc(-50% + ${dx * 1.15}px), calc(-50% + ${dy + fall}px)) scale(0.9) rotate(${spin}deg)`,
          opacity: 0,
        },
      ],
      { duration, easing: "cubic-bezier(0.2, 0.7, 0.3, 1)", fill: "forwards" }
    );
    anim.onfinish = () => el.remove();
  }
}

/** Confetti from the centre of an element (e.g. the button that was tapped). */
export function confettiFrom(el: Element | null, opts: Omit<ConfettiOptions, "x" | "y"> = {}) {
  if (!el) return confetti(opts);
  const r = el.getBoundingClientRect();
  confetti({ ...opts, x: r.left + r.width / 2, y: r.top + r.height / 2 });
}
