import { expect, test } from "@playwright/test";
import { quiz } from "../../src/content/tools/quiz";
import { locales } from "../../src/lib/i18n";
import { CRYING_CALL, traps } from "../../src/lib/quiz/game";
import { expectComfortable, watch } from "./watch";

for (const lang of locales) {
  const t = quiz[lang];

  test(`${lang}: a full game, and sharing only the score and the link`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => {
      const shared: unknown[] = [];
      Object.assign(window, { shared });
      Object.defineProperty(navigator, "share", { configurable: true, value: async (data: unknown) => void shared.push(data) });
    });
    const seen = watch(page);
    await page.goto(`/${lang}/quiz`);
    await page.getByRole("button", { name: t.startButton }).click();
    const met = new Set<string>();
    for (let round = 0; round < 8; round++) {
      await expect(page.getByText(t.progress.replace("{n}", String(round + 1)).replace("{total}", "8"))).toBeVisible();
      await expect(page.getByText(t.invented)).toBeVisible();
      const heading = page.locator("main section h2");
      await expect(heading).toBeFocused();
      const from = (await heading.textContent())!;
      met.add(from);
      const situation = t.situations.findIndex((s) => s.from === from);
      const trap = traps[situation]!;
      await expect(page.getByText(t.practice)).toHaveCount(0);
      // Two wrong answers on purpose.
      const say = round < 2 ? !trap : trap;
      if (round === 0) await expectComfortable(page);
      await page.getByRole("button", { name: say ? t.trap : t.real, exact: true }).click();
      await expect(page.getByText(round < 2 ? t.wrong : t.right)).toBeVisible();
      await expect(page.getByText(trap ? t.wasTrap : t.wasReal)).toBeVisible();
      await expect(page.getByText(t.situations[situation]!.why)).toBeVisible();
      // Only the crying call suggests a rehearsal.
      await expect(page.getByText(t.practice)).toHaveCount(situation === CRYING_CALL ? 1 : 0);
      if (round === 0 || situation === CRYING_CALL) await expectComfortable(page);
      await page.getByRole("button", { name: round === 7 ? t.finish : t.next }).click();
    }
    expect(met.size).toBe(8);
    expect(met).toContain(t.situations[CRYING_CALL]!.from);
    const heading = page.getByRole("heading", { name: t.scoreTitle.replace("{score}", "6").replace("{total}", "8") });
    await expect(heading).toBeFocused();
    await expect(page.getByText(t.habit)).toBeVisible();
    await expectComfortable(page);

    await page.getByRole("button", { name: t.share }).click();
    expect(await page.evaluate(() => (window as unknown as { shared: unknown[] }).shared)).toEqual([
      { title: "Holiday Safety Kit", text: t.shareMessage.replace("{score}", "6").replace("{total}", "8"), url: `${new URL(page.url()).origin}/${lang}/quiz` },
    ]);
    await seen.expectPrivate("score", "answers");
    await page.reload();
    await expect(page.getByRole("button", { name: t.startButton })).toBeVisible();
  });
}

test("the finish throws confetti, unless motion is reduced", async ({ page }) => {
  await page.goto("/en/quiz");
  await page.getByRole("button", { name: quiz.en.startButton }).click();
  for (let round = 0; round < 8; round++) {
    await page.getByRole("button", { name: quiz.en.real, exact: true }).click();
    if (round === 7) break;
    await page.getByRole("button", { name: quiz.en.next }).click();
  }
  await page.getByRole("button", { name: quiz.en.finish }).click();
  await expect(page.locator("body > canvas")).toHaveCount(1);
  await expect(page.locator("body > canvas")).toHaveCount(0);
});
