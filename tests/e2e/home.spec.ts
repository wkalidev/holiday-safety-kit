import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { locales } from "../../src/lib/i18n";
import { pages } from "../../src/lib/metadata";

test("redirects / by browser language, English by default", async ({ request }) => {
  for (const [header, target] of [["fr-FR,fr;q=0.9", "/fr"], ["it-IT,it;q=0.9", "/it"], ["de", "/en"], ["en-US", "/en"]] as const) {
    const response = await request.get("/", { headers: { "accept-language": header }, maxRedirects: 0 });
    expect(response.status()).toBe(307);
    expect(response.headers().location).toMatch(new RegExp(`${target}$`));
    expect(response.headers().vary?.toLowerCase()).toContain("accept-language");
  }
});

test("unknown pages return 404", async ({ page }) => {
  for (const path of ["/de", "/nowhere/at/all", "/en/nothing"]) {
    expect((await page.goto(path))?.status()).toBe(404);
    await expect(page.getByRole("link", { name: "Back to the home page" })).toBeVisible();
  }
});

for (const lang of ["en", "fr", "it"] as const) {
  test.describe(lang, () => {
    test("has language metadata, a working switch and no sideways scroll", async ({ page }) => {
      await page.goto(`/${lang}`);
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      for (const code of ["en", "fr", "it", "x-default"])
        await expect(page.locator(`link[rel=alternate][hreflang="${code}"]`)).toHaveCount(1);
      await expect(page.locator("meta[property='og:image']")).toHaveAttribute("content", new RegExp(`/og/${lang}-home\\.jpg`));
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
      const other = { en: "fr", fr: "it", it: "en" }[lang];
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

test("phones get the still globe and never download the 3D code", async ({ page }, info) => {
  test.skip(info.project.name === "desktop", "Large screens get the 3D globe");
  let bytes = 0;
  page.on("response", async (r) => {
    if (r.url().endsWith(".js")) bytes = Math.max(bytes, (await r.body().catch(() => Buffer.alloc(0))).length);
  });
  await page.goto("/en");
  await page.waitForTimeout(3500);
  await expect(page.locator("[data-globe]")).toHaveAttribute("data-globe", "still");
  await expect(page.locator("canvas[data-engine]")).toHaveCount(0);
  expect(bytes).toBeLessThan(400_000);
});

test("reduced motion keeps the still globe and never loads WebGL", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");
  await page.waitForTimeout(2800);
  await expect(page.locator("[data-globe]")).toHaveAttribute("data-globe", "still");
  await expect(page.locator("canvas[data-engine]")).toHaveCount(0);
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

test("the headline keeps clear of the globe in every language", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "The globe sits under the headline on small screens");
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const lang of ["en", "fr", "it"]) {
    for (const [width, height] of [[1024, 768], [1280, 800], [1440, 900], [1920, 1080]] as const) {
      // Load at the final size: just after a resize, one frame still has the old text size.
      await page.setViewportSize({ width, height });
      await page.goto(`/${lang}`);
      const { gap, lines, header } = await page.evaluate(async () => {
        await document.fonts.ready;
        const range = document.createRange();
        const shown = [...document.querySelectorAll("h1 > span")].find((span) => span.getClientRects().length)!;
        range.selectNodeContents(shown);
        const rects = [...range.getClientRects()].filter((r) => r.width > 0);
        const globe = document.querySelector("[data-globe]")!.getBoundingClientRect();
        // The glass starts 23% into its square image.
        const glass = globe.left + globe.width * 0.23;
        const items = [...document.querySelectorAll("header .shell > *, header nav a")];
        return {
          gap: glass - Math.max(...rects.map((r) => r.right)),
          lines: new Set(rects.map((r) => Math.round(r.top))).size,
          header: items.every((n) => n.scrollWidth <= n.clientWidth + 1 && n.getBoundingClientRect().height <= 56),
        };
      });
      expect(gap, `${lang} at ${width}`).toBeGreaterThanOrEqual(width < 1280 ? 32 : 64);
      expect(lines, `${lang} at ${width}`).toBe(3);
      expect(header, `header ${lang} at ${width}`).toBe(true);
    }
  }
});

test("gold buttons open the card tool, and the sitemap lists every page", async ({ page, request }) => {
  await page.goto("/it");
  const gold = page.locator("main a.btn-gold");
  await expect(gold).toHaveCount(3);
  expect(await gold.evaluateAll((links) => links.map((link) => link.getAttribute("href")))).toEqual(["/it/card", "/it/shop", "/it/card"]);
  await gold.first().click();
  await expect(page).toHaveURL(/\/it\/card$/);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const lang of locales)
    for (const path of pages) {
      expect(sitemap).toContain(`/${lang}${path}</loc>`);
      // Each page has its own share image.
      expect((await request.get(`/og/${lang}-${path.slice(1) || "home"}.jpg`)).headers()["content-type"]).toBe("image/jpeg");
    }
});
