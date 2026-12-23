import { expect, test } from "@playwright/test";
import { dictionaries } from "../../src/content";
import { locales } from "../../src/lib/i18n";
import { seasons } from "../../src/lib/season";

const days = { christmas: "2026-12-26T21:00:00", "new-year": "2026-12-27T08:00:00", winter: "2027-01-07T08:00:00" };
const flat = (text: string) => text.replace(/\s+/g, " ");

test("each season shows its own headline in every language, without errors", async ({ page }) => {
  const problems: string[] = [];
  page.on("console", (m) => m.type() === "error" && problems.push(m.text()));
  page.on("pageerror", (e) => problems.push(e.message));
  for (const lang of locales)
    for (const season of seasons) {
      await page.goto(`/${lang}?season=${season}`);
      await expect(page.getByRole("heading", { level: 1, name: flat(dictionaries[lang].hero.titles[season]), exact: true })).toBeVisible();
      await expect(page.locator("h1 > span:visible")).toHaveCount(1);
    }
  expect(problems).toEqual([]);
});

test("the season follows the visitor's own date from the first paint", async ({ page }) => {
  for (const season of seasons) {
    await page.clock.setFixedTime(new Date(days[season]));
    // Before React starts, only the small script in the page has run.
    await page.goto("/en", { waitUntil: "commit" });
    await page.locator("h1").waitFor();
    await expect(page.locator("html")).toHaveAttribute("data-season", season);
  }
});

test("a season survives moving around and changing language", async ({ page }) => {
  await page.goto("/en?season=winter");
  await page.getByRole("link", { name: "FR, Français" }).click();
  await expect(page).toHaveURL(/\/fr$/);
  await expect(page.locator("html")).toHaveAttribute("data-season", "winter");
  await page.locator("#tools a").first().click();
  await expect(page).toHaveURL(/\/fr\/card$/);
  await expect(page.locator("html")).toHaveAttribute("data-season", "winter");
});

test("headlines move only when wanted, and stay readable in forced colors", async ({ page }) => {
  await page.goto("/en");
  const title = page.locator("h1");
  const style = (name: string) => title.evaluate((node, key) => getComputedStyle(node).getPropertyValue(key), name);
  await expect(title).toHaveAttribute("data-live", "");
  expect(await style("animation-name")).toContain("flow");
  // A headline further down waits until it is on screen.
  await expect(page.locator("h2.living").last()).not.toHaveAttribute("data-live", "");
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await style("animation-name")).toBe("none");
  await page.emulateMedia({ forcedColors: "active" });
  expect(await style("background-image")).toBe("none");
  expect(await style("color")).not.toBe("rgba(0, 0, 0, 0)");
});

test("the home page offers every working tool", async ({ page }) => {
  await page.goto("/it");
  const cards = page.locator("#tools a");
  for (const { title } of Object.values(dictionaries.it.hub.tools)) await expect(cards.filter({ hasText: title })).toHaveCount(1);
  for (const href of await cards.evaluateAll((links) => links.map((link) => link.getAttribute("href")!)))
    expect((await page.request.get(href)).status(), href).toBe(200);
});
