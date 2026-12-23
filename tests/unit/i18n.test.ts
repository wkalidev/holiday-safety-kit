import { describe, expect, it } from "vitest";
import { dictionaries } from "@/content";
import { locales, negotiateLocale } from "@/lib/i18n";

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
    ["it-IT,it;q=0.9,en;q=0.8", "it"],
    ["de,it;q=0.6,fr;q=0.4", "it"],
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
        ? Object.fromEntries(Object.entries(value).map(([k, v]) => [
              k,
              // Each language lists the reporting services of its own countries.
              k === "services" ? shape((v as unknown[])[0]) : shape(v),
            ]))
        : typeof value;

  it.each(locales)("%s has exactly the same keys as English", (lang) => {
    expect(shape(dictionaries[lang])).toEqual(shape(dictionaries.en));
  });

  it("fr and it leave no English sentence behind", () => {
    const texts = (value: unknown): string[] =>
      typeof value === "string" ? [value] : value && typeof value === "object" ? Object.values(value).flatMap(texts) : [];
    const english = new Set(texts(dictionaries.en).filter((text) => text.split(" ").length > 2));
    for (const lang of ["fr", "it"] as const)
      expect(texts(dictionaries[lang]).filter((text) => english.has(text))).toEqual([]);
  });

  it("have no empty text", () => {
    expect(JSON.stringify(dictionaries)).not.toMatch(/:\s*""/);
  });

  it("never give a verdict on a shop", () => {
    for (const { shop, check } of Object.values(dictionaries)) {
      expect(JSON.stringify([shop, check])).not.toMatch(/\b(safe|scam|fake|arnaque|fiable|truffa|sicuro|affidabile)\b/i);
    }
  });
});
