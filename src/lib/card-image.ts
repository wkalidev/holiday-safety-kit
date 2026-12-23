import type { Dictionary } from "@/content";
import { bowPath, markPath } from "@/components/logo-paths";
import { filledContacts, type Card } from "./card-store";
import { phraseLines, phraseSize } from "./code-word";

type Fonts = { display: string; sans: string; mono: string };

const W = 1400;
const H = Math.round(W / 1.52);
const PAD = 90;
const GAP = 60;
const FOOT = 110;

function wrap(ctx: CanvasRenderingContext2D, text: string, width: number) {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > width) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  return [...lines, line];
}

/** Largest size, down to a floor, at which a single line fits. */
function fit(ctx: CanvasRenderingContext2D, text: string, font: (size: number) => string, size: number, width: number) {
  do ctx.font = font(size);
  while (ctx.measureText(text).width > width && (size -= 2) > 24);
}

function face(ctx: CanvasRenderingContext2D, y: number, colors: [string, string]) {
  const fill = ctx.createLinearGradient(0, y, W, y + H);
  fill.addColorStop(0, colors[0]);
  fill.addColorStop(1, colors[1]);
  ctx.beginPath();
  ctx.roundRect(4, y + 4, W - 8, H - 8, 84);
  ctx.fillStyle = fill;
  ctx.fill();
  const edge = ctx.createLinearGradient(0, y, W, y + H);
  edge.addColorStop(0, "#ffe9c4");
  edge.addColorStop(0.4, "#ffb547");
  edge.addColorStop(1, "#8a5a2a");
  ctx.strokeStyle = edge;
  ctx.lineWidth = 6;
  ctx.stroke();
}

function logo(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 64, size / 64);
  ctx.fillStyle = color;
  ctx.fill(new Path2D(markPath), "evenodd");
  ctx.fill(new Path2D(bowPath), "evenodd");
  ctx.restore();
}

/** Draws both sides of the card in the browser. Nothing is uploaded. */
export async function drawCard(card: Card, t: Dictionary, fonts: Fonts): Promise<Blob> {
  // A font list ends with stand-ins such as Georgia or Arial. Where one is missing (Android, Linux),
  // the browser reports a failure even though the real font is ready, so failures are ignored here.
  await Promise.allSettled([
    document.fonts.load(`40px ${fonts.display}`),
    document.fonts.load(`600 40px ${fonts.sans}`),
    document.fonts.load(`700 40px ${fonts.mono}`),
  ]);
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H * 2 + GAP + FOOT;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  ctx.fillStyle = "#0a1017";
  ctx.fillRect(0, 0, W, canvas.height);
  ctx.textBaseline = "alphabetic";

  const badge = (y: number) => {
    ctx.font = `700 34px ${fonts.sans}`;
    const width = ctx.measureText(t.tool.private).width + 52;
    ctx.fillStyle = "#ffb547";
    ctx.beginPath();
    ctx.roundRect(W - PAD - width, y, width, 62, 31);
    ctx.fill();
    ctx.fillStyle = "#1a1005";
    ctx.fillText(t.tool.private, W - PAD - width + 26, y + 43);
    return width;
  };

  // Front
  face(ctx, 0, ["#c22a45", "#6d1428"]);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(8, 8, W - 16, H - 16, 80);
  ctx.clip();
  logo(ctx, W - 640, H - 580, 740, "#ff8a5c30");
  ctx.restore();
  logo(ctx, PAD, PAD - 10, 116, "#ffb547");
  const badgeWidth = badge(PAD + 18);
  ctx.fillStyle = "#f4efe6";
  if (card.family.trim()) {
    fit(ctx, card.family.trim(), (s) => `${s}px ${fonts.display}`, 60, W - PAD * 2 - 150 - badgeWidth - 30);
    ctx.fillText(card.family.trim(), PAD + 146, PAD + 70);
  }
  const lines = phraseLines(card.word);
  const size = phraseSize(lines) * W;
  const top = H - PAD - lines.length * size * 1.16;
  ctx.font = `600 38px ${fonts.sans}`;
  ctx.fillText(t.card.wordLabel, PAD, top - 22);
  ctx.font = `700 ${size}px ${fonts.mono}`;
  ctx.fillStyle = "#fff3dc";
  lines.forEach((line, i) => ctx.fillText(line, PAD, top + size * (0.93 + i * 1.16)));

  // Back
  const y0 = H + GAP;
  face(ctx, y0, ["#7d1a33", "#561024"]);
  badge(y0 + PAD - 8);
  ctx.fillStyle = "#f4efe6";
  fit(ctx, t.card.backTitle, (s) => `${s}px ${fonts.display}`, 76, W - PAD * 2 - 260);
  ctx.fillText(t.card.backTitle, PAD, y0 + PAD + 52);
  let y = y0 + PAD + 138;
  t.card.rules.forEach((rule, i) => {
    ctx.font = `44px ${fonts.display}`;
    ctx.fillStyle = "#ffb547";
    ctx.fillText(String(i + 1), PAD, y);
    ctx.font = `600 42px ${fonts.sans}`;
    ctx.fillStyle = "#f4efe6";
    for (const line of wrap(ctx, rule, W - PAD * 2 - 70)) {
      ctx.fillText(line, PAD + 66, y);
      y += 54;
    }
    y += 12;
  });
  const contacts = filledContacts(card.contacts);
  if (contacts.length) {
    const column = (W - PAD * 2) / contacts.length;
    const base = y0 + H - PAD - 6;
    ctx.fillStyle = "#ffb54766";
    ctx.fillRect(PAD, base - 126, W - PAD * 2, 3);
    contacts.forEach(({ name, phone }, i) => {
      ctx.fillStyle = "#f4efe6";
      fit(ctx, name, (s) => `600 ${s}px ${fonts.sans}`, 38, column - 30);
      ctx.fillText(name, PAD + column * i, base - 58);
      ctx.fillStyle = "#fff3dc";
      fit(ctx, phone, (s) => `700 ${s}px ${fonts.mono}`, 42, column - 30);
      ctx.fillText(phone, PAD + column * i, base);
    });
  }

  fit(ctx, t.tool.privateNote, (s) => `600 ${s}px ${fonts.sans}`, 38, W - PAD * 2);
  ctx.fillStyle = "#ffb547";
  ctx.textAlign = "center";
  ctx.fillText(t.tool.privateNote, W / 2, canvas.height - 38);

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Image failed"))), "image/png"),
  );
}

export function saveBlob(blob: Blob, name: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}
