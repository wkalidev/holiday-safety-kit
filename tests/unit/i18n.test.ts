import { describe, expect, it } from "vitest";
import { dictionaries } from "@/content";
import { fridge } from "@/content/tools/fridge";
import { help } from "@/content/tools/help";
import { message } from "@/content/tools/message";
import { quiz } from "@/content/tools/quiz";
import { locales, negotiateLocale } from "@/lib/i18n";

/** All texts of a language: the shared ones and those of each tool. */
const all = Object.fromEntries(locales.map((lang) => [lang, { ...dictionaries[lang], help: help[lang], fridge: fridge[lang], message: message[lang], quiz: quiz[lang] }])) as Record<
  (typeof locales)[number],
  object
>;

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
              shape(v),
            ]))
        : typeof value;

  it.each(locales)("%s has exactly the same keys as English", (lang) => {
    expect(shape(all[lang])).toEqual(shape(all.en));
  });

  it("fr and it leave no English sentence behind", () => {
    const texts = (value: unknown): string[] =>
      typeof value === "string" ? [value] : value && typeof value === "object" ? Object.values(value).flatMap(texts) : [];
    const english = new Set(texts(all.en).filter((text) => text.split(" ").length > 2));
    for (const lang of ["fr", "it"] as const)
      expect(texts(all[lang]).filter((text) => english.has(text))).toEqual([]);
  });

  it("call the family card one name in Italian", () => {
    expect(JSON.stringify(all.it)).not.toMatch(/bigliett|vera persona/i);
  });

  it("have no empty text", () => {
    expect(JSON.stringify(all)).not.toMatch(/:\s*""/);
  });

  it("never give a verdict on a shop", () => {
    for (const { shop, check } of Object.values(dictionaries)) {
      expect(JSON.stringify([shop, check])).not.toMatch(/\b(safe|scam|fake|arnaque|fiable|truffa|sicuro|affidabile)\b/i);
    }
  });
});
