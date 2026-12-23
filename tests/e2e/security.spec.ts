import { expect, test } from "@playwright/test";
import { dictionaries } from "../../src/content";
import { pages } from "../../src/lib/metadata";

test("every page sends strict security headers with a new code each time", async ({ request }) => {
  const nonces = new Set<string>();
  const paths = ["/", "/nowhere", "/fr/card", ...pages.map((path) => `/en${path}`)];
  for (const path of paths) {
    const response = await request.get(path, { maxRedirects: 0 });
    const headers = response.headers();
    const csp = headers["content-security-policy"]!;
    const nonce = /'nonce-([^']+)'/.exec(csp)?.[1];
    expect(nonce, path).toBeTruthy();
    nonces.add(nonce!);
    expect(csp).toContain("default-src 'none'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).not.toMatch(/unsafe-eval|script-src[^;]*unsafe-inline|https?:/);
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["referrer-policy"]).toBe("no-referrer");
    expect(headers["permissions-policy"]).toContain("camera=()");
    expect(headers["x-powered-by"]).toBeUndefined();
    if (response.status() !== 307) {
      const scripts = (await response.text()).match(/<script\b[^>]*>/g) ?? [];
      expect(scripts.length).toBeGreaterThan(0);
      for (const tag of scripts) expect(tag).toContain(`nonce="${nonce}"`);
    }
  }
  expect(nonces.size).toBe(paths.length);
});

test("nothing the site does is blocked, and the console stays clean", async ({ page }) => {
  const problems: string[] = [];
  page.on("console", (m) => ["error", "warning"].includes(m.type()) && problems.push(m.text()));
  page.on("pageerror", (e) => problems.push(e.message));
  await page.addInitScript(() => {
    document.addEventListener("securitypolicyviolation", (e) => console.error(`CSP ${e.violatedDirective} ${e.blockedURI}`));
    window.print = () => {};
    Object.defineProperty(navigator, "share", { configurable: true, value: async () => {} });
  });
  const t = dictionaries.en.tool;
  await page.goto("/en");
  await page.mouse.wheel(0, 3000);
  await page.locator("main a.btn-gold").first().click();
  await page.getByRole("button", { name: t.generate }).click();
  await page.getByRole("button", { name: t.show }).click();
  await page.getByRole("button", { name: dictionaries.en.card.flip }).click();
  await page.getByLabel(t.paper).selectOption("a4");
  await page.getByRole("button", { name: t.print }).click();
  await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: t.download }).click()]);
  await page.getByRole("button", { name: t.share }).click();
  await page.locator("header a[hreflang=fr]").click();
  await expect(page.locator("html")).toHaveAttribute("lang", "fr");
  await page.goto("/en/card");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  // Software drawing in test browsers makes the graphics driver print performance notes.
  expect(problems.filter((p) => !/GPU stall|GL Driver Message/.test(p))).toEqual([]);
});
