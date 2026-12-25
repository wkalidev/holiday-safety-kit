import { readFile } from "node:fs/promises";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { dictionaries } from "../../src/content";
import { wordLists } from "../../src/lib/code-word";
import { locales } from "../../src/lib/i18n";

const secrets = { word: "zorblat quimby", family: "Vexelroy", name: "Ondrula", phone: "+99 555 0172 834" };
const forms = Object.values(secrets).flatMap((s) => [s, encodeURIComponent(s), s.replaceAll(" ", "+"), s.replaceAll(" ", ""), Buffer.from(s).toString("base64")]);
const leaks = (text: string) => forms.filter((s) => text.toLowerCase().includes(s.toLowerCase()));

async function fill(page: Page, lang: (typeof locales)[number]) {
  const t = dictionaries[lang].tool;
  await page.getByLabel(t.own).fill(secrets.word);
  await page.getByLabel(t.family).fill(secrets.family);
  await page.getByLabel(`${t.contactN} 1, ${t.contactName}`).fill(secrets.name);
  await page.getByLabel(`${t.contactN} 1, ${t.contactPhone}`).fill(secrets.phone);
}

for (const lang of locales) {
  const t = dictionaries[lang].tool;

  test(`${lang}: nothing typed leaves the page`, async ({ page }) => {
    const seen: string[] = [];
    page.on("request", (r) => seen.push(`${r.method()} ${r.url()} ${r.postData() ?? ""} ${JSON.stringify(r.headers())}`));
    page.on("console", (m) => seen.push(`console ${m.text()}`));
    page.on("pageerror", (e) => seen.push(`error ${e.message} ${e.stack}`));
    page.on("framenavigated", (f) => seen.push(`url ${f.url()}`));
    await page.addInitScript(() => {
      const log: string[] = [];
      Object.assign(window, { sharedLog: log });
      Object.defineProperty(navigator, "share", { configurable: true, value: async (d: ShareData) => void log.push(JSON.stringify(d)) });
      Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async (s: string) => void log.push(s) } });
      const beacon = navigator.sendBeacon.bind(navigator);
      navigator.sendBeacon = (url, data) => (log.push(`beacon ${url} ${data}`), beacon(url, data));
      window.print = () => void log.push("print");
    });
    await page.goto(`/${lang}/card`);
    await fill(page, lang);
    await page.getByLabel(t.own).press("Enter");
    await page.getByRole("button", { name: t.show }).click();
    await expect(page.getByTestId("word")).toHaveText(secrets.word);

    // Native share, then the clipboard, then a clipboard failure.
    const shareButton = page.getByRole("button", { name: t.share });
    await shareButton.click();
    await page.evaluate(() => Object.defineProperty(navigator, "share", { configurable: true, value: undefined }));
    await shareButton.click();
    await expect(page.getByText(t.copied)).toBeVisible();
    await page.evaluate(() => Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: () => Promise.reject(new Error("no")) } }));
    await shareButton.click();
    await expect(page.getByText(t.copyError)).toBeVisible();

    await page.getByRole("button", { name: t.print }).click();
    const [file] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: t.download }).click()]);
    expect(file.suggestedFilename()).toBe(`${t.file}.png`);

    const shared = await page.evaluate(() => (window as unknown as { sharedLog: string[] }).sharedLog);
    expect(shared).toHaveLength(3);
    const link = new URL(`/${lang}/card`, page.url()).href;
    expect(JSON.parse(shared[0]!)).toEqual({ title: "Holiday Safety Kit", text: t.shareMessage, url: link });
    expect(shared[1]).toBe(`${t.shareMessage} ${link}`);

    // Change language: the card stays in memory and still never travels.
    await page.locator(`header a[hreflang=${lang === "en" ? "it" : "en"}]`).click();
    await expect(page.locator("html")).toHaveAttribute("lang", lang === "en" ? "it" : "en");
    await expect(page.locator("main input[type=tel]")).toHaveValue(secrets.phone);

    expect(seen.length).toBeGreaterThan(5);
    expect(leaks([...seen, ...shared, page.url(), await page.title()].join("\n"))).toEqual([]);
    expect(await page.evaluate(() => [document.cookie, localStorage.length, sessionStorage.length, JSON.stringify(history.state)])).toEqual(
      ["", 0, 0, expect.not.stringContaining(secrets.family)],
    );

    // Refresh: everything is gone.
    await page.reload();
    await expect(page.locator("main input[type=tel]")).toHaveValue("");
    expect(leaks(await page.content())).toEqual([]);
  });

  test(`${lang}: picks a word, hides it by default, and is accessible`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`/${lang}/card`);
    await expect(page.getByRole("button", { name: t.print })).toBeDisabled();
    for (const text of [t.usedWord, t.askFirst]) await expect(page.getByText(text)).toBeVisible();
    await page.getByRole("button", { name: t.generate }).click();
    const word = page.getByTestId("word");
    await expect(word).toHaveText(t.hidden);
    await page.getByRole("button", { name: t.show }).click();
    const words = ((await word.textContent()) ?? "").split(" ");
    expect(words).toHaveLength(2);
    for (const w of words) expect(wordLists[lang]).toContain(w);
    await page.getByText(t.counts[1]!).click();
    await expect(word).toHaveText(/^\S+ \S+ \S+$/);

    await page.getByLabel(t.own).fill("rex 2019");
    await expect(page.getByText(t.warnings.digits)).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
  });

  test(`${lang}: a full card fits on both sides, on paper and as an image`, async ({ page }, info) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`/${lang}/card`);
    await fill(page, lang);
    for (const i of [2, 3]) {
      await page.getByRole("button", { name: t.addContact }).click();
      await page.getByLabel(`${t.contactN} ${i}, ${t.contactName}`).fill("Grandmother Elisab");
      await page.getByLabel(`${t.contactN} ${i}, ${t.contactPhone}`).fill("+00 000 000 000 0000");
    }
    await page.getByLabel(t.own).fill("mongolfiera frigorifero elicotte");
    await page.getByRole("button", { name: t.show }).click();
    const overflow = (selector: string) =>
      page.locator(selector).evaluateAll((nodes) => nodes.map((n) => Math.max(n.scrollHeight - n.clientHeight, n.scrollWidth - n.clientWidth)));
    expect((await overflow(".card-back"))[0]).toBeLessThanOrEqual(1);

    const [file] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: t.download }).click()]);
    const png = await readFile(await file.path());
    expect(png.subarray(1, 4).toString()).toBe("PNG");
    expect(png.length).toBeGreaterThan(50_000);

    await page.emulateMedia({ media: "print", reducedMotion: "reduce" });
    await expect(page.locator(".print-card")).toHaveCount(3);
    await expect(page.locator("header.fixed")).toBeHidden();
    await expect(page.getByText(t.privateNote).first()).toBeVisible();
    await expect(page.getByTestId("word-care")).toBeHidden();
    for (const extra of await overflow(".print-card section")) expect(extra).toBeLessThanOrEqual(1);
    if (info.project.name === "desktop") {
      for (const [paper, width, height] of [["a4", 595, 842], ["letter", 612, 792]] as const) {
        await page.emulateMedia({ media: "screen" });
        await page.getByLabel(t.paper).selectOption(paper);
        // Back to the default, so the PDF uses the print styles like a real printer.
        await page.emulateMedia({ media: null });
        const pdf = (await page.pdf({ preferCSSPageSize: true })).toString("latin1");
        const box = /\/MediaBox\s*\[\s*0 0 ([\d.]+) ([\d.]+)/.exec(pdf)!;
        expect(Math.abs(Number(box[1]) - width)).toBeLessThan(2);
        expect(Math.abs(Number(box[2]) - height)).toBeLessThan(2);
        expect(pdf.match(/\/Type\s*\/Page\b/g)).toHaveLength(1);
      }
    }
  });
}

test("the image is made even when a stand-in font is missing on the device", async ({ page }) => {
  await page.addInitScript(() => {
    document.fonts.load = () => Promise.reject(new DOMException("A network error occurred.", "NetworkError"));
  });
  const t = dictionaries.en.tool;
  await page.goto("/en/card");
  await page.getByRole("button", { name: t.generate }).click();
  const [file] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: t.download }).click()]);
  expect(file.suggestedFilename()).toBe(`${t.file}.png`);
  await expect(page.getByText(t.downloaded)).toBeVisible();
});
