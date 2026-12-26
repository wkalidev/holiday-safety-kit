import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { dictionaries } from "../../src/content";
import { locales } from "../../src/lib/i18n";
import type { ShopReport } from "../../src/lib/shop/check";
import { caseNames, play, type Case } from "../unit/shop/cases";
import { expectComfortable } from "./watch";

type Text = (typeof dictionaries)["en"]["check"];

const secret = "https://anna:hunter2@zorblat-quimby.com:8443/order/98765?token=vexelroy&email=me@inbox-one.com#fragrant";
const beyondTheName = /anna|hunter2|8443|order|98765|token|vexelroy|inbox-one|fragrant/;
const report: ShopReport = {
  host: "zorblat-quimby.com",
  leadsTo: "<img src=x onerror=alert(1)>.com",
  parked: false,
  age: { status: "check", days: 12, gap: null, ending: "com" },
  name: {
    status: "check",
    kind: "swapped",
    shop: "Amazon",
    difference: { seen: [{ text: "<b>", mark: false }, { text: "0", mark: true }], usual: [{ text: "amazon", mark: false }] },
  },
  answered: true,
  https: { status: "good", kind: "on" },
  page: { read: true, contact: "good", returns: "unknown", legal: "unknown" },
};

for (const lang of locales) {
  const { check: t, shop } = dictionaries[lang];

  test(`${lang}: sends only the site name of a private link, shows signs, and is accessible`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const urls: string[] = [];
    const bodies: string[] = [];
    page.on("request", (r) => {
      urls.push(r.url(), JSON.stringify(r.headers()));
      if (r.postData()) bodies.push(`${r.method()} ${new URL(r.url()).pathname} ${r.postData()}`);
    });
    page.on("console", (m) => urls.push(m.text()));
    let release = () => {};
    const held = new Promise<void>((done) => (release = done));
    await page.route("**/api/check", async (route) => {
      await held;
      await route.fulfill({ json: { ok: true, report } });
    });
    await page.goto(`/${lang}/shop`);
    await page.getByLabel(t.label).fill(secret);
    // The name is shown before the check, and stays during it.
    const shown = page.getByTestId("will-check");
    await expect(shown).toHaveText(`${t.willCheck} zorblat-quimby.com`);
    await expect(page.getByText(t.privacy)).toBeVisible();
    await page.getByLabel(t.label).press("Enter");
    await expect(page.getByRole("button", { name: t.loading })).toBeVisible();
    await expect(shown).toHaveText(`${t.willCheck} zorblat-quimby.com`);
    release();

    await expect(page.getByRole("heading", { name: t.resultTitle })).toBeFocused();
    const cards = page.locator("li[data-status]");
    await expect(cards).toHaveCount(5);
    await expect(cards.nth(0)).toContainText("Amazon");
    await expect(cards.nth(0)).toContainText(shop.status.check);
    await expect(cards.nth(1)).toContainText("12");
    await expect(page.getByTestId("seen")).toHaveText("<b>0");
    await expect(page.getByText(t.limits)).toBeVisible();
    await expect(page.getByText(t.paidTitle)).toBeVisible();
    // Text from outside is shown as text.
    await expect(page.getByText(report.leadsTo!)).toBeVisible();
    await expect(page.locator("main img")).toHaveCount(0);

    expect(bodies).toEqual([`POST /api/check ${JSON.stringify({ host: "zorblat-quimby.com" })}`]);
    const addresses = [...urls, page.url(), await page.title()].join("\n");
    expect(addresses).not.toContain("zorblat");
    expect(`${addresses.replace(/_next\/static\/\S+/g, "")}\n${bodies.join("\n")}`).not.toMatch(beyondTheName);
    expect(await page.evaluate(() => [document.cookie, localStorage.length, sessionStorage.length])).toEqual(["", 0, 0]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    await page.waitForTimeout(400);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
  });
}

/** Which kinds of card appear, top to bottom, and the sentence above them. */
const expected: Record<Case, { cards: string[]; summary: (t: Text) => string; says: (t: Text) => string[]; never: (t: Text) => string[] }> = {
  "lookalike-dead": {
    cards: ["check", "check", "unknown"],
    summary: (t) => t.summary.many.replace("{n}", "2"),
    says: (t) => [t.copy.advice, t.https.unknown.title],
    never: (t) => [t.age.gap.unregistered.title, t.page.unread.title, t.page.contact.missing],
  },
  unregistered: {
    cards: ["check", "check", "unknown"],
    summary: (t) => t.summary.many.replace("{n}", "2"),
    says: (t) => [t.copy.advice, t.age.gap.unregistered.title, t.age.gap.unregistered.text, t.https.unknown.title],
    never: (t) => [t.age.gap["no-answer"].title, t.page.contact.missing],
  },
  unreachable: {
    cards: ["unknown"],
    summary: (t) => t.summary.nothing,
    says: (t) => [t.age.gap["no-registry"].title.replace("{ending}", "it"), t.https.unknown.title, t.summary.link],
    never: (t) => [t.copy.advice, t.name.clear.title, t.summary.none],
  },
  "registry-timeout": {
    cards: ["good", "good", "good", "good", "good", "unknown"],
    summary: (t) => t.summary.none,
    says: (t) => [t.age.gap["no-answer"].title, t.summary.link],
    never: (t) => [t.https.unknown.title, t.copy.advice, ".it"],
  },
  parked: {
    cards: ["check", "good", "good", "unknown"],
    summary: (t) => t.summary.one,
    says: (t) => [t.parked.title, t.parked.text, t.age.gap.parked.title],
    never: (t) => [t.age.old.text, t.page.contact.found, t.page.contact.missing, t.page.unread.title],
  },
  known: {
    cards: ["good", "good", "good", "good", "good", "good"],
    summary: (t) => t.summary.none,
    says: (t) => [t.name.known.title.replace("{shop}", "LEGO")],
    never: (t) => [t.unseen.title, t.copy.advice],
  },
};

for (const lang of locales)
  test(`${lang}: puts what matters first in every situation`, async ({ page }) => {
    const { check: t } = dictionaries[lang];
    await page.emulateMedia({ reducedMotion: "reduce" });
    let current: ShopReport;
    await page.route("**/api/check", (route) => route.fulfill({ json: { ok: true, report: current } }));
    await page.goto(`/${lang}/shop`);
    for (const name of caseNames) {
      current = await play(name);
      const { cards, summary, says, never } = expected[name];
      await page.getByLabel(t.label).fill("toys-one.com");
      await page.getByRole("button", { name: t.button }).click();
      await expect(page.getByTestId("host"), name).toHaveText(current.host);
      await expect(page.getByTestId("summary"), name).toHaveText(summary(t));
      const list = page.locator("li[data-status]");
      expect(await list.evaluateAll((items) => items.map((item) => item.getAttribute("data-status"))), name).toEqual(cards);
      const results = page.getByRole("region", { name: t.resultTitle });
      for (const text of says(t)) await expect(results.getByText(text, { exact: true }), `${name}: ${text}`).toHaveCount(1);
      for (const text of never(t)) await expect(results.getByText(text), `${name}: ${text}`).toHaveCount(0);
      if (current.parked) await expect(list.first()).toContainText(t.parked.title);
      if (current.name.difference) {
        await expect(page.getByTestId("marks")).toHaveText("0");
        await expect(page.locator("[data-testid=seen] mark")).toHaveText("0");
        // The warning is larger than any good sign.
        const heights = await list.evaluateAll((items) => items.map((item) => item.getBoundingClientRect().height));
        expect(Math.max(...heights)).toBe(heights[0]);
        await expect(results.getByRole("link", { name: t.copy.message })).toHaveAttribute("href", `/${lang}/message`);
        await expect(results.getByRole("link", { name: t.copy.paid })).toHaveAttribute("href", `/${lang}/help`);
      }
      if (cards.includes("unknown")) await results.getByText(t.unseen.why).click();
      await expectComfortable(page);
    }
  });

test("explains each problem in plain words", async ({ page }) => {
  const t = dictionaries.en.check;
  const replies = [
    { status: 422, json: { ok: false, error: "invalid" }, text: t.errors.invalid },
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
  // The live site allows 10 checks a minute, so only 3 real calls go there: 9 with two retries.
  const live = Boolean(process.env.LIVE_URL);
  const all = [
    "http://localhost:3211/en", "http://127.0.0.1/", "http://2130706433/", "http://0x7f.1/", "http://[::1]/", "http://[::ffff:169.254.169.254]/",
    "http://169.254.169.254/latest/meta-data/", "http://metadata.google.internal/", "http://10.0.0.1/", "file:///etc/passwd", "https://a:b@example.com/",
    "https://example.com:8080/", "ftp://example.com/", "", "127.0.0.1", "[::1]", "localhost", "metadata.google.internal", "https://example.com/order?token=a", "example.com/order",
  ];
  const hosts = live ? ["127.0.0.1", "https://example.com/order?token=a"] : all;
  for (const host of hosts) {
    const reply = await request.post("/api/check", { data: { host } });
    expect(reply.status(), host).toBe(422);
    expect(await reply.json(), host).toEqual({ ok: false, error: "invalid" });
  }
  expect((await request.get("/api/check?link=example.com")).status()).toBe(405);
  if (live) return;
  expect((await request.post("/api/check", { data: { host: "a.com" }, headers: { "sec-fetch-site": "cross-site" } })).status()).toBe(403);
  expect((await request.post("/api/check", { data: { host: "x".repeat(9000) } })).status()).toBe(400);
});
