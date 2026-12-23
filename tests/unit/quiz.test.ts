import { describe, expect, it } from "vitest";
import { quiz } from "@/content/tools/quiz";
import { locales } from "@/lib/i18n";
import { draw, ROUNDS, traps } from "@/lib/quiz/game";

describe("family quiz", () => {
  it("mixes traps and genuine situations in every game", () => {
    const seen = new Set<number>();
    for (let i = 0; i < 400; i++) {
      const game = draw();
      expect(game).toHaveLength(ROUNDS);
      expect(new Set(game).size).toBe(ROUNDS);
      expect(game.filter((n) => traps[n]).length).toBeGreaterThanOrEqual(3);
      expect(game.filter((n) => !traps[n]).length).toBeGreaterThanOrEqual(2);
      game.forEach((n) => seen.add(n));
    }
    expect(seen.size).toBe(12);
  });

  it.each(locales)("%s has twelve complete situations, all invented", (lang) => {
    const { situations } = quiz[lang];
    expect(situations).toHaveLength(traps.length);
    for (const { from, text, why } of situations) {
      expect(from.length * text.length * why.length).toBeGreaterThan(0);
      // No phone numbers, and only addresses reserved for examples.
      expect(`${from}${text}${why}`).not.toMatch(/\d[\d .-]{5,}\d/);
      for (const site of text.match(/\b[\w-]+\.[a-z]{2,}\b/g) ?? []) expect(site).toMatch(/\.example$/);
    }
  });
});
