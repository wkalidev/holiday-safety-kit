import { expect, test } from "@playwright/test";
import { help } from "../../src/content/tools/help";
import { locales } from "../../src/lib/i18n";
import { expectComfortable, watch } from "./watch";

for (const lang of locales) {
  const t = help[lang];

  test(`${lang}: guides someone who paid, privately`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const seen = watch(page);
    await page.goto(`/${lang}/help`);
    await expect(page.getByRole("heading", { level: 1, name: t.title })).toBeVisible();
    // Calm: no moving light, snow or garland here.
    await expect(page.locator("main .living, main canvas, .garland")).toHaveCount(0);

    await page.getByRole("checkbox", { name: t.situations.paid }).check({ force: true });
    await page.getByRole("checkbox", { name: t.situations.remote }).check({ force: true });
    const steps = page.locator("[data-step]");
    await expect(steps.first()).toContainText(t.steps.disconnect.title);
    await expect(steps.nth(1)).toContainText(t.steps.bank.title);
    await expect(steps.last()).toContainText(t.steps.recovery.title);
    await expect(page.getByText(t.honest)).toBeVisible();

    await page.getByRole("checkbox", { name: t.steps.bank.title }).check({ force: true });
    await expect(page.getByText(t.progress.replace("{done}", "1").replace("{total}", String(await steps.count())))).toBeVisible();

    const country = page.getByLabel(t.countryLabel);
    await expect(country).toHaveValue("");
    await expect(page.getByTestId("contacts")).toHaveCount(0);
    await country.selectOption("BE");
    await expect(page.getByRole("link", { name: t.call.replace("{phone}", "078 170 170") })).toHaveAttribute("href", "tel:078170170");
    await expect(page.getByTestId("contacts")).toContainText("2026");
    const safeonweb = page.getByTestId("contacts").getByRole("listitem").filter({ hasText: "Safeonweb" });
    await expect(safeonweb).toContainText(t.contacts.beSuspicious);
    await expect(safeonweb).toContainText({ en: "December 24, 2026", fr: "24 décembre 2026", it: "24 dicembre 2026" }[lang]);
    await expect(safeonweb.getByRole("link", { name: "suspicious@safeonweb.be" })).toHaveAttribute("href", "mailto:suspicious@safeonweb.be");
    // The whole list shows: no box with its own scrollbar.
    expect(await page.getByTestId("contacts").evaluate((list) => {
      for (let box: Element | null = list; box && box !== document.body; box = box.parentElement)
        if (/auto|scroll/.test(getComputedStyle(box).overflowY)) return false;
      return true;
    })).toBe(true);
    await expectComfortable(page);
    await seen.expectPrivate("disconnect", "country=", "remote", "078");

    // Changing language keeps the ticks. Refreshing the page forgets everything.
    await page.locator(`header a[hreflang=${lang === "fr" ? "it" : "fr"}]`).click();
    await expect(page).toHaveURL(new RegExp(`/${lang === "fr" ? "it" : "fr"}/help$`));
    await expect(page.locator("[data-step=bank] input")).toBeChecked();
    await page.reload();
    await expect(steps).toHaveCount(0);
  });
}

test("the tool menu works with the keyboard", async ({ page }) => {
  await page.goto("/en");
  const button = page.getByRole("banner").getByRole("button", { name: "Tools" });
  await button.focus();
  await page.keyboard.press("Enter");
  await expect(button).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(button).toHaveAttribute("aria-expanded", "false");
  await expect(button).toBeFocused();
  await page.keyboard.press("Enter");
  await page.getByRole("banner").getByRole("link", { name: "I clicked or paid" }).focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/en\/help$/);
  await expect(button).toHaveAttribute("aria-expanded", "false");
});
