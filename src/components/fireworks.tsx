"use client";

import { useEffect, useRef } from "react";
import { shownSeason } from "@/lib/season";

const COLORS = ["#ffb547", "#ff6b81", "#ff9ad5", "#c4a0ff", "#8ccbff", "#5fe0b0"];
/** One new burst every 1.5 seconds, each fading in and out softly: far from anything that flashes. */
const GAP = 1.5;
const LIFE = 2.8;
const fraction = (value: number) => value - Math.floor(value);

type Burst = { x: number; y: number; size: number; age: number; color: string; other: string; seed: number };

function burstsAt(time: number): Burst[] {
  const newest = Math.floor(time / GAP);
  return [newest, newest - 1].flatMap((n) => {
    const age = time - n * GAP;
    if (n < 0 || age > LIFE) return [];
    return {
      x: 0.22 + fraction(n * 0.618034) * 0.56,
      y: 0.2 + fraction(n * 0.754877) * 0.2,
      size: 0.23 + fraction(n * 0.31) * 0.09,
      age,
      color: COLORS[n % COLORS.length]!,
      other: COLORS[(n + 2) % COLORS.length]!,
      seed: n,
    };
  });
}

const strength = (age: number) => Math.min(1, age / 0.35) * Math.max(0, 1 - age / LIFE) ** 1.3;

/** Small fireworks inside the globe. "sky" goes behind the house, "glass" is their reflection in front. */
export function Fireworks({ layer }: { layer: "sky" | "glass" }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || shownSeason() !== "new-year") return;
    let frame = 0;
    let last = 0;
    let visible = false;
    let size = 0;

    const paint = (time: number) => {
      ctx.clearRect(0, 0, size, size);
      ctx.globalCompositeOperation = "lighter";
      for (const burst of burstsAt(time)) {
        const power = strength(burst.age);
        const x = burst.x * size;
        const y = burst.y * size;
        if (layer === "glass") {
          // The light slides along the opposite side of the glass.
          const angle = Math.atan2(y - size / 2, size / 2 - x);
          ctx.strokeStyle = burst.color;
          ctx.lineCap = "round";
          for (const [width, alpha] of [[0.05, 0.1], [0.022, 0.2], [0.007, 0.5]] as const) {
            ctx.globalAlpha = power * alpha;
            ctx.lineWidth = size * width;
            ctx.beginPath();
            ctx.arc(size / 2, size / 2, size * 0.455, angle - 0.42, angle + 0.42);
            ctx.stroke();
          }
          continue;
        }
        const reach = burst.size * size * (1 - Math.exp(-burst.age * 2.6));
        const glow = ctx.createRadialGradient(x, y, 0, x, y, burst.size * size * 1.5);
        glow.addColorStop(0, burst.color);
        glow.addColorStop(1, "transparent");
        ctx.globalAlpha = power * 0.34;
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, size, size);
        for (let i = 0; i < 34; i++) {
          const angle = (i / 34) * Math.PI * 2 + burst.seed;
          const ring = i % 2 ? 1 : 0.62;
          ctx.fillStyle = i % 2 ? burst.color : burst.other;
          for (let trail = 0; trail < 4; trail++) {
            const r = reach * ring * (1 - trail * 0.11);
            ctx.globalAlpha = Math.min(1, power * 1.5) * (1 - trail * 0.23);
            ctx.beginPath();
            ctx.arc(
              x + Math.cos(angle) * r,
              y + Math.sin(angle) * r + burst.age ** 2 * size * 0.011,
              size * (0.0098 - trail * 0.0016),
              0,
              7,
            );
            ctx.fill();
          }
        }
      }
    };
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio, 1.5);
      size = canvas.clientWidth;
      canvas.width = canvas.height = size * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      paint(2.3);
    };
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const loop = (now: number) => {
      // Thirty frames a second are enough for slow light.
      if (now - last > 30) {
        last = now;
        paint(now / 1000);
      }
      frame = requestAnimationFrame(loop);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      if (visible && !document.hidden && !reduced) frame = requestAnimationFrame(loop);
    };
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? false;
      sync();
    });
    const sized = new ResizeObserver(resize);
    seen.observe(canvas);
    sized.observe(canvas);
    document.addEventListener("visibilitychange", sync);
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      sized.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [layer]);

  return <canvas ref={ref} aria-hidden data-in="new-year" className="absolute inset-0 size-full" />;
}
