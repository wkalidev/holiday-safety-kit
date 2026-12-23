import { describe, expect, it } from "vitest";
import { generatePhrase, MAX_WORD, phraseLines, phraseSize, wordLists, wordWarning } from "@/lib/code-word";
import { locales } from "@/lib/i18n";

const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "");

/** True when two words differ by at most one letter, so they sound alike on a bad line. */
function almostSame(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const [ra, rb] = [a.slice(i), b.slice(i)];
  return ra.slice(1) === rb.slice(1) || ra.slice(1) === rb || ra === rb.slice(1);
}

describe.each(locales)("%s word list", (lang) => {
  const words = wordLists[lang];

  it("has at least 300 different simple words", () => {
    expect(words.length).toBeGreaterThanOrEqual(300);
    expect(new Set(words.map(plain)).size).toBe(words.length);
    for (const word of words) expect(word).toMatch(/^\p{Ll}{3,14}$/u);
  });

  it("has no pair that is easy to mishear", () => {
    const list = words.map(plain);
    const pairs = list.flatMap((a, i) => list.slice(i + 1).filter((b) => almostSame(a, b)).map((b) => `${a}/${b}`));
    expect(pairs).toEqual([]);
  });

  it.each([2, 3] as const)("gives %s different words from the list", (count) => {
    for (let i = 0; i < 200; i++) {
      const picked = generatePhrase(lang, count).split(" ");
      expect(new Set(picked).size).toBe(count);
      expect(picked.every((w) => words.includes(w))).toBe(true);
    }
  });
});

describe("wordWarning", () => {
  it.each([
    ["snowy teapot", "", null],
    ["lune 1998", "", "digits"],
    ["12 maple street", "", "digits"],
    ["rue des lilas", "", "street"],
    ["Via Garibaldi", "", "street"],
    ["véranda viola", "", null],
    ["winter teapot", "The Winter family", "family"],
    ["famille heureuse", "La famille Flocon", null],
    ["rex", "", "short"],
    ["  ", "", null],
  ])("%s with %s gives %s", (word, family, expected) => {
    expect(wordWarning(word, family)).toBe(expected);
  });
});

describe("phrase layout", () => {
  it("uses three lines at most and keeps every word", () => {
    const phrase = "a quiet little lamp by the door";
    const lines = phraseLines(phrase);
    expect(lines).toHaveLength(3);
    expect(lines.join(" ")).toBe(phrase);
  });

  it("always fits the card width", () => {
    for (const phrase of ["x".repeat(MAX_WORD), "mongolfiera frigorifero elicottero", "a b"]) {
      const lines = phraseLines(phrase);
      expect(Math.max(...lines.map((l) => l.length)) * 0.6 * phraseSize(lines)).toBeLessThanOrEqual(0.8401);
    }
  });
});
