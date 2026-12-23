import type { Locale } from "./i18n";
import { randomInt } from "./random";
import { enWords } from "@/content/words/en";
import { frWords } from "@/content/words/fr";
import { itWords } from "@/content/words/it";

export const wordLists: Record<Locale, readonly string[]> = { en: enWords, fr: frWords, it: itWords };

export const MAX_WORD = 32;

/** Two or three different words, drawn with the browser's secure generator. */
export function generatePhrase(lang: Locale, count: 2 | 3): string {
  const pool = [...wordLists[lang]];
  return Array.from({ length: count }, () => pool.splice(randomInt(pool.length), 1)[0]!).join(" ");
}

export type Warning = "digits" | "street" | "family" | "short";

const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .trim();

const STREET = /(^|[^\p{L}])(street|avenue|road|lane|boulevard|rue|allee|impasse|chemin|via|viale|piazza|vicolo|corso)([^\p{L}]|$)/u;
const FILLER = new Set(["the", "family", "famille", "famiglia", "les", "des", "del", "della", "von", "van"]);

/** A gentle hint for a word typed by hand. Runs in the page only. */
export function wordWarning(word: string, family: string): Warning | null {
  const text = plain(word);
  if (!text) return null;
  if (/\d/.test(text)) return "digits";
  if (STREET.test(text)) return "street";
  const names = plain(family)
    .split(/[^\p{L}]+/u)
    .filter((name) => name.length > 2 && !FILLER.has(name));
  if (names.some((name) => text.includes(name))) return "family";
  if (text.replace(/\s/g, "").length < 7) return "short";
  return null;
}

/** Splits a phrase over three balanced lines at most. */
export function phraseLines(phrase: string): string[] {
  const words = phrase.trim().split(/\s+/).filter(Boolean);
  if (words.length <= 3) return words;
  let best: string[] = [];
  let bestWidth = Infinity;
  for (let a = 1; a < words.length - 1; a++) {
    for (let b = a + 1; b < words.length; b++) {
      const lines = [words.slice(0, a), words.slice(a, b), words.slice(b)].map((w) => w.join(" "));
      const width = Math.max(...lines.map((l) => l.length));
      if (width < bestWidth) [best, bestWidth] = [lines, width];
    }
  }
  return best;
}

/** Letter size, as a share of the card width, that keeps every line inside the card. */
export function phraseSize(lines: string[]): number {
  const longest = Math.max(1, ...lines.map((l) => [...l].length));
  return Math.min(0.142, 0.84 / (longest * 0.6), 0.34 / (Math.max(1, lines.length) * 1.16));
}
