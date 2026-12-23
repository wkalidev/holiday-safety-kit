import { expect, test } from "@playwright/test";
import { message } from "../../src/content/tools/message";
import { locales } from "../../src/lib/i18n";
import { expectComfortable, watch } from "./watch";

for (const lang of locales) {
  const t = message[lang];

  test(`${lang}: a request for a code leads to “stop and check”, with the keyboard only`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const seen = watch(page);
    await page.goto(`/${lang}/message`);
    await expect(page.locator("main input, main textarea")).toHaveCount(0);
    const press = async (name: string) => {
      await page.getByRole("button", { name, exact: true }).focus();
      await page.keyboard.press("Enter");
    };
    await press(t.channels.call);
    await expect(page.getByRole("heading", { name: t.questions.sender })).toBeFocused();
    await expectComfortable(page);
    await press(t.senders.bank);
    await press(t.asks.code);
    await expect(page.getByRole("button", { name: t.asks.code })).toHaveAttribute("aria-pressed", "true");
    await expectComfortable(page);
    await press(t.next);
    await press(t.replies.yes);
    await press(t.replies.unsure);
    await press(t.back);
    await press(t.replies.no);
    await press(t.replies.no);

    await expect(page.getByRole("heading", { name: t.levels.stop.title })).toBeFocused();
    for (const text of [t.clues.code, t.clues.rush, t.stopFirst.call, t.verify.bank, t.dont.code, t.tricks.bank.title, t.limits]) await expect(page.getByText(text)).toBeVisible();
    await expect(page.getByText(t.clues.secret)).toHaveCount(0);
    await expectComfortable(page);
    await seen.expectPrivate("bank", "rush", "sender");
    await expect(page.getByRole("link", { name: t.links.help })).toHaveAttribute("href", `/${lang}/help`);
    await press(t.again);
    await expect(page.getByRole("heading", { name: t.start })).toBeFocused();
  });
}

test("few clues still explain how to check", async ({ page }) => {
  const t = message.en;
  await page.goto("/en/message");
  for (const name of [t.channels.email, t.senders.parcel, t.none, t.replies.no, t.replies.no, t.replies.yes]) await page.getByRole("button", { name, exact: true }).click();
  await expect(page.getByRole("heading", { name: t.levels.few.title })).toBeVisible();
  await expect(page.getByText(t.verify.parcel)).toBeVisible();
  await expect(page.locator("[data-trick]")).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("heading", { name: t.start })).toBeVisible();
});
