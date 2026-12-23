import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { dictionaries } from "../../src/content";
import { locales } from "../../src/lib/i18n";

test("the privacy page is linked, readable and accessible in every language", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const lang of locales) {
    const { privacy: t } = dictionaries[lang];
    await page.goto(`/${lang}/card`);
    await page.getByRole("contentinfo").getByRole("link", { name: t.link }).click();
    await expect(page).toHaveURL(new RegExp(`/${lang}/privacy$`));
    await expect(page.getByRole("heading", { level: 1, name: t.title })).toBeVisible();
    await expect(page).toHaveTitle(t.metaTitle);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => v.id)).toEqual([]);
  }
});
