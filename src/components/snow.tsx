"use client";

import { useEffect, useRef } from "react";
import { shownSeason } from "@/lib/season";

const GOLDS = ["#ffb547", "#ffe3b4", "#d98f22"];

/** A few slow flakes behind the content. Stops offscreen, in hidden tabs and with reduced motion. */
export function Snow({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let width = 0;
    let height = 0;
    let frame = 0;
    let visible = false;
    let last = 0;
    const season = shownSeason();
    const count = Math.round((window.innerWidth < 768 ? 22 : 54) * (season === "winter" ? 0.7 : 1));
    // Evenly scattered positions (golden ratio sequence), no randomness needed.
    const flakes = Array.from({ length: count }, (_, i) => ({
      x: (i * 0.618034) % 1,
      y: (i * 0.754877) % 1,
      depth: ((i * 0.569840) % 1) * 0.8 + 0.2,
    }));
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio, 1.5);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      if (now - last < 30) return;
      last = now;
      const t = now / 1000;
      ctx.clearRect(0, 0, width, height);
      for (const [i, f] of flakes.entries()) {
        const y = ((f.y + t * 0.016 * (0.5 + f.depth)) % 1) * (height + 20) - 10;
        const x = f.x * width + Math.sin(t * 0.35 + f.y * 20) * 18 * f.depth;
        const fade = Math.min(1, (height - y) / (height * 0.3));
        ctx.globalAlpha = Math.max(0, 0.42 * f.depth * fade);
        if (season === "new-year" && i % 5 < 2) {
          // Gold paper confetti, turning slowly as it falls.
          const size = 3 + f.depth * 4;
          ctx.globalAlpha = Math.max(0, 0.85 * f.depth * fade);
          ctx.fillStyle = GOLDS[i % GOLDS.length]!;
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(t * 0.5 + i);
          ctx.scale(1, Math.cos(t * 1.1 + i));
          ctx.fillRect(-size / 2, -size / 3, size, size / 1.5);
          ctx.restore();
          continue;
        }
        ctx.fillStyle = "#f4efe6";
        ctx.beginPath();
        ctx.arc(x, y, 0.7 + f.depth * 1.5, 0, 7);
        ctx.fill();
      }
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      if (visible && !document.hidden) frame = requestAnimationFrame(draw);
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
  }, []);

  return (
    <canvas ref={ref} aria-hidden className={`pointer-events-none absolute inset-0 size-full ${className}`} />
  );
}
