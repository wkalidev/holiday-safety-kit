import { describe, expect, it } from "vitest";
import { seasonOf, seasonScript } from "@/lib/season";

/** Runs the small script from the page with a pretend clock and address. */
function runScript(date: Date, search = "") {
  const document = { documentElement: { dataset: {} as { season?: string } } };
  class Clock extends Date {
    constructor() {
      super(date);
    }
  }
  new Function("document", "location", "Date", seasonScript)(document, { search }, Clock);
  return document.documentElement.dataset.season;
}

describe("season", () => {
  it.each([
    [2026, 12, 1, "christmas"], [2026, 12, 23, "christmas"], [2026, 12, 26, "christmas"],
    [2026, 12, 27, "new-year"], [2026, 12, 31, "new-year"], [2027, 1, 1, "new-year"], [2027, 1, 6, "new-year"],
    [2027, 1, 7, "winter"], [2027, 7, 14, "winter"], [2027, 11, 30, "winter"],
  ] as const)("%i-%i-%i is %s, in the page script too", (year, month, day, season) => {
    for (const hour of [0, 23]) {
      const date = new Date(year, month - 1, day, hour, 59);
      expect(seasonOf(date)).toBe(season);
      expect(runScript(date)).toBe(season);
    }
  });

  it("can be previewed, and ignores anything else in the address", () => {
    const date = new Date(2026, 11, 24);
    expect(runScript(date, "?season=new-year")).toBe("new-year");
    expect(runScript(date, "?season=winter")).toBe("winter");
    expect(runScript(date, "?season=%3Cscript%3E")).toBe("christmas");
  });
});
