import { describe, expect, it } from "vitest";
import { help } from "@/content/tools/help";
import { contacts, contactsFor, contactsForShop, countries, type Contact } from "@/lib/help/contacts";
import { planFor, situations, stepOrder, toggle } from "@/lib/help/steps";
import { locales } from "@/lib/i18n";

describe("first steps", () => {
  it.each(situations)("%s: evidence and report come last, urgent things first", (situation) => {
    const plan = planFor([situation]);
    expect(plan.length).toBeGreaterThanOrEqual(5);
    expect(plan).toContain("evidence");
    expect(plan.indexOf("evidence")).toBeLessThan(plan.indexOf("report"));
    if (situation !== "clicked") expect(plan.at(-1)).toBe("recovery");
  });
  it("puts the most urgent step at the top", () => {
    for (const situation of ["paid", "card", "code"] as const) expect(planFor([situation])[0]).toBe("bank");
    expect(planFor(["remote"]).slice(0, 2)).toEqual(["disconnect", "bank"]);
    expect(planFor(["password"])[0]).toBe("email");
  });
  it("merges several situations without repeating a step", () => {
    const plan = planFor([...situations]);
    expect(new Set(plan).size).toBe(plan.length);
    expect(plan).toEqual([...stepOrder]);
    expect(planFor([])).toEqual([]);
  });
  it("keeps “I only clicked” apart from the others", () => {
    expect(toggle(["paid", "code"], "clicked")).toEqual(["clicked"]);
    expect(toggle(["clicked"], "paid")).toEqual(["paid"]);
    expect(toggle(["paid", "code"], "paid")).toEqual(["code"]);
  });
});

describe("official contacts", () => {
  const all = contacts as readonly Contact[];
  it("each has a way to reach it, a source and the day it was checked", () => {
    for (const contact of all) {
      expect(contact.phone ?? contact.email ?? contact.url, contact.id).toBeTruthy();
      expect(new URL(contact.source).protocol, contact.id).toBe("https:");
      expect(contact.checked, contact.id).toMatch(/^20\d\d-\d\d-\d\d$/);
      expect(Date.parse(contact.checked), contact.id).toBeLessThanOrEqual(Date.now() + 86_400_000);
      for (const url of typeof contact.url === "object" ? Object.values(contact.url) : contact.url ? [contact.url] : [])
        expect(new URL(url).protocol, contact.id).toBe("https:");
    }
    expect(new Set(all.map(({ id }) => id)).size).toBe(all.length);
  });
  it("every country always shows at least one contact", () => {
    for (const country of countries)
      for (const chosen of [[], ...situations.map((s) => [s])]) expect(contactsFor(country, chosen).length, `${country} ${chosen}`).toBeGreaterThan(0);
  });
  it("the shop page lists only contacts that have a site", () => {
    for (const lang of locales) for (const contact of contactsForShop(lang)) expect(contact.url, contact.id).toBeTruthy();
  });
  it("are described in every language, with nothing left over", () => {
    for (const lang of locales) expect(Object.keys(help[lang].contacts).sort()).toEqual(all.map(({ id }) => id).sort());
  });
});

describe("help texts", () => {
  it("never promise that money comes back", () => {
    for (const lang of locales) {
      const { honest, ...rest } = help[lang];
      expect(honest).toMatch(/nobody|personne|nessuno/i);
      expect(JSON.stringify(rest)).not.toMatch(/you will get|guarantee|garanti|vous récupérerez|riavrai|recupererai/i);
    }
  });
});
