import { describe, expect, it } from "vitest";
import { dictionaries } from "@/content";
import { negotiateLocale } from "@/lib/i18n";

describe("negotiateLocale", () => {
  it.each([
    [null, "en"],
    ["", "en"],
    ["fr", "fr"],
    ["fr-CA,fr;q=0.9,en;q=0.8", "fr"],
    ["en-GB,fr;q=0.9", "en"],
    ["de-DE,de;q=0.9,fr;q=0.5,en;q=0.3", "fr"],
    ["en;q=0.2, fr;q=0.7", "fr"],
    ["fr;q=0, en", "en"],
    ["es,*;q=0.1", "en"],
    [";;q=,fr;q=oops", "en"],
  ])("%s gives %s", (header, expected) => {
    expect(negotiateLocale(header)).toBe(expected);
  });
});

describe("dictionaries", () => {
  const shape = (value: unknown): unknown =>
    Array.isArray(value)
      ? value.map(shape)
      : value && typeof value === "object"
        ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, shape(v)]))
        : typeof value;

  it("have the same structure in both languages", () => {
    expect(shape(dictionaries.fr)).toEqual(shape(dictionaries.en));
  });

  it("have no empty text", () => {
    expect(JSON.stringify(dictionaries)).not.toMatch(/:\s*""/);
  });

  it("never give a verdict on a shop", () => {
    for (const { shop } of Object.values(dictionaries)) {
      expect(JSON.stringify(shop)).not.toMatch(/\b(safe|scam|fake|arnaque|fiable)\b/i);
    }
  });
});
