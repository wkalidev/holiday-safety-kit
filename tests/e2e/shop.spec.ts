import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { dictionaries } from "../../src/content";
import { locales } from "../../src/lib/i18n";
import type { ShopReport } from "../../src/lib/shop/check";

const secret = "zorblat-quimby.com/gift?code=vexelroy";
const report: ShopReport = {
  host: "zorblat-quimby.com",
  leadsTo: "<img src=x onerror=alert(1)>.com",
  age: { status: "check", days: 12 },
  name: { status: "check", kind: "swapped", shop: "Amazon" },
  https: { status: "good", kind: "on" },
  page: { read: true, contact: "good", returns: "unknown", legal: "unknown" },
};

for (const lang of locales) {
  const { check: t, shop } = dictionaries[lang];

  test(`${lang}: shows signs, keeps the link out of every address, and is accessible`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const urls: string[] = [];
    const bodies: string[] = [];
    page.on("request", (r) => {
      urls.push(r.url(), JSON.stringify(r.headers()));
      if (r.postData()) bodies.push(`${r.method()} ${new URL(r.url()).pathname} ${r.postData()}`);
    });
    page.on("console", (m) => urls.push(m.text()));
    await page.route("**/api/check", (route) => route.fulfill({ json: { ok: true, report } }));
    await page.goto(`/${lang}/shop`);
    await page.getByLabel(t.label).fill(secret);
    await page.getByLabel(t.label).press("Enter");

    await expect(page.getByRole("heading", { name: t.resultTitle })).toBeFocused();
    const rows = page.locator("section li").filter({ hasText: new RegExp(Object.values(shop.status).join("|")) });
    await expect(rows).toHaveCount(6);
    await expect(rows.nth(0)).toContainText("12");
    await expect(rows.nth(0)).toContainText(shop.status.check);
    await expect(rows.nth(1)).toContainText("Amazon");
    await expect(page.getByText(t.limits)).toBeVisible();
    await expect(page.getByText(t.paidTitle)).toBeVisible();
    // Text from outside is shown as text.
    await expect(page.getByText(report.leadsTo!)).toBeVisible();
    await expect(page.locator("main img")).toHaveCount(0);

    expect(bodies).toEqual([`POST /api/check ${JSON.stringify({ link: secret })}`]);
    expect([...urls, page.url(), await page.title()].join("\n")).not.toMatch(/zorblat|vexelroy/);
    expect(await page.evaluate(() => [document.cookie, localStorage.length, sessionStorage.length])).toEqual(["", 0, 0]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    await page.waitForTimeout(400);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
  });
}

test("explains each problem in plain words", async ({ page }) => {
  const t = dictionaries.en.check;
  const replies = [
    { status: 422, json: { ok: false, error: "not-found" }, text: t.errors["not-found"] },
    { status: 429, json: {}, text: t.errors.busy },
    { status: 500, body: "oops", text: t.errors.failed },
  ];
  let turn = 0;
  await page.route("**/api/check", (route) => {
    const { status, json, body } = replies[turn]!;
    return route.fulfill(json ? { status, json } : { status, body });
  });
  await page.goto("/en/shop");
  await page.getByRole("button", { name: t.button }).click();
  await expect(page.getByText(t.errors.invalid)).toBeVisible();
  await page.getByLabel(t.label).fill("toys-one.com");
  for (; turn < replies.length; turn++) {
    await page.getByRole("button", { name: t.button }).click();
    await expect(page.getByText(replies[turn]!.text)).toBeVisible();
  }
});

test("the running endpoint refuses private and strange addresses", async ({ request }) => {
  const links = [
    "http://localhost:3211/en", "http://127.0.0.1/", "http://2130706433/", "http://0x7f.1/", "http://[::1]/", "http://[::ffff:169.254.169.254]/",
    "http://169.254.169.254/latest/meta-data/", "http://metadata.google.internal/", "http://10.0.0.1/", "file:///etc/passwd", "https://a:b@example.com/",
    "https://example.com:8080/", "ftp://example.com/", "",
  ];
  for (const link of links) {
    const reply = await request.post("/api/check", { data: { link } });
    expect(reply.status(), link).toBe(422);
    expect(await reply.json(), link).toEqual({ ok: false, error: "invalid" });
  }
  expect((await request.get("/api/check?link=example.com")).status()).toBe(405);
  expect((await request.post("/api/check", { data: { link: "a.com" }, headers: { "sec-fetch-site": "cross-site" } })).status()).toBe(403);
  expect((await request.post("/api/check", { data: { link: "x".repeat(9000) } })).status()).toBe(400);
});
