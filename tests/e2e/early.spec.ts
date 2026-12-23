import { expect, test } from "@playwright/test";
import { dictionaries } from "../../src/content";
import { help } from "../../src/content/tools/help";

test("keeps what was typed or ticked before the page was ready", async ({ page }) => {
  let ready = () => {};
  const hold = () => {
    const wait = new Promise<void>((done) => (ready = done));
    return page.route(/\.js(\?|$)/, async (route) => {
      await wait;
      await route.continue();
    });
  };
  const t = dictionaries.en;

  await hold();
  await page.goto("/en/card", { waitUntil: "commit" });
  await page.getByLabel(t.tool.own).fill("quiet lantern");
  ready();
  await page.getByRole("button", { name: t.tool.show }).click();
  await expect(page.getByTestId("word")).toHaveText("quiet lantern");
  await page.unrouteAll({ behavior: "wait" });

  await hold();
  await page.route("**/api/check", (route) => route.fulfill({ status: 422, json: { ok: false, error: "invalid" } }));
  await page.goto("/en/shop", { waitUntil: "commit" });
  await page.getByLabel(t.check.label).fill("toys-one.com");
  ready();
  const sent = page.waitForRequest("**/api/check");
  await expect(async () => {
    await page.getByRole("button", { name: t.check.button }).click({ timeout: 500 });
    await expect(page.getByText(t.check.errors.invalid)).toBeVisible({ timeout: 1000 });
  }).toPass();
  expect((await sent).postDataJSON()).toEqual({ link: "toys-one.com" });
  expect(page.url()).toMatch(/\/en\/shop$/);
  await page.unrouteAll({ behavior: "wait" });

  await hold();
  await page.goto("/en/help", { waitUntil: "commit" });
  await page.getByRole("checkbox", { name: help.en.situations.paid }).check({ force: true });
  await page.getByLabel(help.en.countryLabel).selectOption("BE");
  ready();
  await expect(page.getByTestId("contacts")).toContainText("Card Stop");
  await expect(page.getByRole("heading", { name: help.en.stepsTitle })).toBeVisible();
  await expect(page.getByRole("checkbox", { name: help.en.situations.paid })).toBeChecked();
});
