"use client";

import { useEffect, useRef } from "react";

const COLORS = ["#e0b14a", "#f3d27a", "#fffaf0", "#2f8f4e", "#ff7a6b", "#8fd3ff"];

type Spark = { x: number; y: number; vx: number; vy: number; life: number; color: string };
type Rocket = { x: number; y: number; vy: number; target: number; color: string };

/**
 * Looping firecrackers drawn on a canvas that fills its parent. Rockets rise,
 * burst, and the sparks fall. Pauses off screen and stays still for people who
 * prefer reduced motion.
 */
export default function Crackers({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let w = 0;
    let h = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    let visible = true;
    const watcher = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    watcher.observe(canvas);

    const rockets: Rocket[] = [];
    let sparks: Spark[] = [];
    const pick = () => COLORS[Math.floor(Math.random() * COLORS.length)];

    const launch = () =>
      rockets.push({
        x: w * (0.1 + Math.random() * 0.8),
        y: h,
        vy: -(6 + Math.random() * 2),
        target: h * (0.12 + Math.random() * 0.4),
        color: pick(),
      });

    const burst = (x: number, y: number, color: string) => {
      const n = 46;
      const power = 2.2 + Math.random() * 1.8;
      const second = pick();
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const v = power * (0.55 + Math.random() * 0.45);
        sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, color: i % 3 ? color : second });
      }
    };

    let frame = 0;
    let last = 0;
    let nextLaunch = 0;
    const tick = (t: number) => {
      frame = requestAnimationFrame(tick);
      const step = Math.min((t - last) / 16.7 || 1, 3);
      last = t;
      if (!visible) return;
      ctx.clearRect(0, 0, w, h);

      if (t > nextLaunch) {
        launch();
        if (Math.random() < 0.35) launch();
        nextLaunch = t + 450 + Math.random() * 500;
      }

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.y += r.vy * step;
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x, r.y + 12);
        ctx.stroke();
        if (r.y <= r.target) {
          burst(r.x, r.y, r.color);
          rockets.splice(i, 1);
        }
      }

      for (const s of sparks) {
        s.x += s.vx * step;
        s.y += s.vy * step;
        s.vx *= 0.975;
        s.vy = s.vy * 0.975 + 0.045 * step;
        s.life -= 0.014 * step;
        ctx.globalAlpha = Math.max(s.life, 0);
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.vx * 3, s.y - s.vy * 3);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      sparks = sparks.filter((s) => s.life > 0);
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      watcher.disconnect();
    };
  }, []);

  return <canvas ref={ref} aria-hidden className={`pointer-events-none h-full w-full ${className}`} />;
}
