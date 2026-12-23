import { randomInt } from "./random";

const GOLD = ["#ffb547", "#ffe3b4", "#d98f22", "#f4efe6"];
const FESTIVE = ["#ffb547", "#ff6b81", "#ff9ad5", "#c4a0ff", "#8ccbff", "#5fe0b0", "#f4efe6"];
const unit = () => randomInt(10_000) / 10_000;

export const goldBurst = (origin: HTMLElement) => burst(origin, GOLD, 46);
export const colorBurst = (origin: HTMLElement) => burst(origin, FESTIVE, 110);

/** One short burst from the middle of an element. Does nothing with reduced motion. */
function burst(origin: HTMLElement, colors: string[], count: number) {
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

  const pieces = Array.from({ length: count }, () => {
    const angle = -Math.PI / 2 + (unit() - 0.5) * 2.4;
    const speed = 260 + unit() * 420;
    return {
      x: box.left + box.width * (0.3 + unit() * 0.4),
      y: box.top + box.height * 0.5,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 4 + unit() * 6,
      spin: unit() * 6,
      color: colors[randomInt(colors.length)]!,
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
