import { expect, test } from "@playwright/test";
import { dictionaries } from "../../src/content";
import { fridge } from "../../src/content/tools/fridge";
import { locales } from "../../src/lib/i18n";
import { expectComfortable, watch } from "./watch";

const word = "zorblat quimby";
const phone = "+00 000 000 000 0000";

for (const lang of locales) {
  const t = fridge[lang];
  const { tool } = dictionaries[lang];

  test(`${lang}: the fridge sheet never holds the secret word, and fits one page`, async ({ page }, info) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const seen = watch(page);
    // Choose a secret word first, then walk to the sheet without reloading, so the word is still in memory.
    await page.goto(`/${lang}/card`);
    await page.getByLabel(tool.own).fill(word);
    await page.getByRole("contentinfo").getByRole("link", { name: dictionaries[lang].nav.tools.fridge }).click();
    await expect(page.getByRole("heading", { level: 1, name: t.title })).toBeVisible();
    await expect(page.getByText(t.noWord)).toBeVisible();

    for (const i of [1, 2, 3]) {
      if (i > 1) await page.getByRole("button", { name: tool.addContact }).click();
      await page.getByLabel(`${tool.contactN} ${i}, ${tool.contactName}`).fill("Grandmother Elisab");
      await page.getByLabel(`${tool.contactN} ${i}, ${tool.contactPhone}`).fill(phone);
    }
    await expectComfortable(page);
    const everything = () => page.evaluate(() => document.documentElement.outerHTML + [...document.querySelectorAll("input")].map((i) => i.value).join());
    expect(await everything()).not.toMatch(/zorblat|quimby/);
    await seen.expectPrivate("zorblat", "quimby", "Elisab", "000 000");

    await page.emulateMedia({ media: "print", reducedMotion: "reduce" });
    const sheet = page.locator(".print-sheet");
    await expect(sheet).toBeVisible();
    await expect(sheet).toContainText(phone);
    expect(await sheet.innerText()).not.toMatch(/zorblat|quimby/);
    // 18 points are 24 CSS pixels.
    const sizes = await sheet.locator("p, b, span").evaluateAll((nodes) => nodes.map((node) => parseFloat(getComputedStyle(node).fontSize)));
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(24);

    if (info.project.name !== "desktop") return;
    for (const numbers of [true, false])
    for (const [paper, width, height] of [["a4", 595, 842], ["letter", 612, 792]] as const) {
      await page.emulateMedia({ media: "screen" });
      await page.getByLabel(tool.paper).selectOption(paper);
      if (!numbers) for (const i of [1, 2, 3]) await page.getByLabel(`${tool.contactN} ${i}, ${tool.contactPhone}`).fill("");
      const preview = page.locator(".fridge-preview");
      expect(await preview.evaluate((node) => node.scrollHeight - node.clientHeight)).toBeLessThanOrEqual(1);
      await page.emulateMedia({ media: null });
      const pdf = (await page.pdf({ preferCSSPageSize: true })).toString("latin1");
      const box = /\/MediaBox\s*\[\s*0 0 ([\d.]+) ([\d.]+)/.exec(pdf)!;
      expect(Math.abs(Number(box[1]) - width)).toBeLessThan(2);
      expect(Math.abs(Number(box[2]) - height)).toBeLessThan(2);
      expect(pdf.match(/\/Type\s*\/Page\b/g)).toHaveLength(1);
    }
  });
}
