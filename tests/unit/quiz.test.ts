import { describe, expect, it } from "vitest";
import { quiz } from "@/content/tools/quiz";
import { locales } from "@/lib/i18n";
import { CRYING_CALL, draw, ROUNDS, traps } from "@/lib/quiz/game";

describe("family quiz", () => {
  it("always has the crying call, and mixes traps and genuine situations around it", () => {
    const seen = new Set<number>();
    const places = new Set<number>();
    for (let i = 0; i < 400; i++) {
      const game = draw();
      expect(game).toHaveLength(ROUNDS);
      expect(new Set(game).size).toBe(ROUNDS);
      expect(game).toContain(CRYING_CALL);
      const others = game.filter((n) => n !== CRYING_CALL);
      expect(others.filter((n) => traps[n]).length).toBeGreaterThanOrEqual(2);
      expect(others.filter((n) => !traps[n]).length).toBeGreaterThanOrEqual(2);
      places.add(game.indexOf(CRYING_CALL));
      game.forEach((n) => seen.add(n));
    }
    expect(seen.size).toBe(14);
    expect(places.size).toBe(ROUNDS);
  });

  it.each(locales)("%s has fourteen complete situations, all invented", (lang) => {
    const { situations } = quiz[lang];
    expect(traps).toHaveLength(14);
    expect(situations).toHaveLength(traps.length);
    for (const { from, text, why } of situations) {
      expect(from.length * text.length * why.length).toBeGreaterThan(0);
      // No phone numbers, and only addresses reserved for examples.
      expect(`${from}${text}${why}`).not.toMatch(/\d[\d .-]{5,}\d/);
      for (const site of text.match(/\b[\w-]+\.[a-z]{2,}\b/g) ?? []) expect(site).toMatch(/\.example$/);
    }
  });

  it("keeps the crying call kind, since children may play", () => {
    expect(traps[CRYING_CALL]).toBe(true);
    const words = { en: [/crying/, /accident/, /money/, /don’t hang up/], fr: [/pleurs/, /accident/, /argent/, /ne raccroche pas/], it: [/lacrime/, /incidente/, /soldi/, /non riattaccare/] };
    for (const lang of locales) {
      const { from, text, why } = quiz[lang].situations[CRYING_CALL]!;
      for (const word of words[lang]) expect(`${from} ${text}`).toMatch(word);
      expect(`${from} ${text} ${why}`).not.toMatch(/blood|hurt|injur|hospital|dead|die|weapon|kidnap|sang\b|bless|hôpital|mort|arme|enlev|sangue|ferit|ospedale|mort[oa]|arma\b|rapit/i);
    }
  });
});
