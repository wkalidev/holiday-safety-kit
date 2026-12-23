import { randomInt } from "./random";

const COLORS = ["#ffb547", "#ffe3b4", "#d98f22", "#f4efe6"];
const unit = () => randomInt(10_000) / 10_000;

/** One short gold burst from the middle of an element. Does nothing with reduced motion. */
export function goldBurst(origin: HTMLElement) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const box = origin.getBoundingClientRect();
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:fixed;inset:0;z-index:55;pointer-events:none";
  document.body.append(canvas);

  const pieces = Array.from({ length: 46 }, () => {
    const angle = -Math.PI / 2 + (unit() - 0.5) * 2.4;
    const speed = 260 + unit() * 420;
    return {
      x: box.left + box.width * (0.3 + unit() * 0.4),
      y: box.top + box.height * 0.5,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 4 + unit() * 6,
      spin: unit() * 6,
      color: COLORS[randomInt(COLORS.length)]!,
    };
  });
  const start = performance.now();
  const draw = (now: number) => {
    const t = (now - start) / 1000;
    if (t > 1.5) return canvas.remove();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.globalAlpha = Math.min(1, (1.5 - t) * 2);
    for (const p of pieces) {
      ctx.save();
      ctx.translate(p.x + p.vx * t * (1 - t * 0.25), p.y + p.vy * t + 480 * t * t);
      ctx.rotate(p.spin + t * 5);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, (-p.size / 2) * Math.cos(t * 9 + p.spin), p.size, p.size * Math.cos(t * 9 + p.spin));
      ctx.restore();
    }
    requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
}
