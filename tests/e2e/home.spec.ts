import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("redirects / by browser language, English by default", async ({ request }) => {
  for (const [header, target] of [["fr-FR,fr;q=0.9", "/fr"], ["de", "/en"], ["en-US", "/en"]] as const) {
    const response = await request.get("/", { headers: { "accept-language": header }, maxRedirects: 0 });
    expect(response.status()).toBe(307);
    expect(response.headers().location).toMatch(new RegExp(`${target}$`));
    expect(response.headers().vary?.toLowerCase()).toContain("accept-language");
  }
});

test("unknown pages return 404", async ({ page }) => {
  for (const path of ["/de", "/en/nothing"]) {
    expect((await page.goto(path))?.status()).toBe(404);
    await expect(page.getByRole("link", { name: "Back to the home page" })).toBeVisible();
  }
});

for (const lang of ["en", "fr"] as const) {
  test.describe(lang, () => {
    test("has language metadata, a working switch and no sideways scroll", async ({ page }) => {
      await page.goto(`/${lang}`);
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      for (const code of ["en", "fr", "x-default"])
        await expect(page.locator(`link[rel=alternate][hreflang="${code}"]`)).toHaveCount(1);
      await expect(page.locator("meta[property='og:image']")).toHaveAttribute("content", new RegExp(`og-${lang}\\.jpg`));
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
      const other = lang === "en" ? "fr" : "en";
      await page.locator(`header a[hreflang=${other}]`).click();
      await expect(page).toHaveURL(new RegExp(`/${other}$`));
    });

    test("passes automated accessibility checks", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(`/${lang}`);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
    });
  });
}

test("the card rolls to another example and turns over with the keyboard", async ({ page }) => {
  await page.goto("/en");
  const word = page.locator("#code-word [aria-live]");
  await expect(word).toHaveText("snowy teapot");
  await page.getByRole("button", { name: "Show another example" }).click();
  await expect(word).toHaveText("brave mitten");
  await page.getByRole("button", { name: "Turn the card over" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Back to the front" })).toBeFocused();
  await expect(page.getByRole("heading", { name: "A strange call? Do this." })).toBeVisible();
});

test("tap targets are at least 44px high", async ({ page }) => {
  await page.goto("/en");
  const small = await page.locator("a:visible, button:visible").evaluateAll((nodes) =>
    nodes
      .filter((n) => !n.classList.contains("skip-link"))
      .map((n) => ({ text: n.textContent, height: Math.round(n.getBoundingClientRect().height) }))
      .filter((n) => n.height < 44),
  );
  expect(small).toEqual([]);
});

test("reduced motion keeps the still globe and never loads WebGL", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");
  await page.waitForTimeout(3000);
  await expect(page.locator("[data-globe]")).toHaveAttribute("data-globe", "still");
  await expect(page.locator("[data-globe] canvas")).toHaveCount(0);
  await expect(page.getByRole("img", { name: /snow globe/ })).toBeVisible();
});

test("sets no cookies, stores nothing and calls no other site", async ({ page, context, baseURL }) => {
  const outside: string[] = [];
  page.on("request", (r) => {
    if (/^https?:/.test(r.url()) && !r.url().startsWith(baseURL!)) outside.push(r.url());
  });
  await page.goto("/en");
  await page.waitForTimeout(1500);
  expect(outside).toEqual([]);
  expect(await context.cookies()).toEqual([]);
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);
});
