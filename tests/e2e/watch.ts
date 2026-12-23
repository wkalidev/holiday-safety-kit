import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";

/** Records everything that leaves the page, to prove that private things don't. */
export function watch(page: Page) {
  const sent: string[] = [];
  page.on("request", (r) => sent.push(`${r.method()} ${r.url()} ${r.postData() ?? ""}`));
  page.on("console", (m) => sent.push(m.text()));
  return {
    /** Only plain page loads, no body, nothing stored, none of the given words. */
    async expectPrivate(...words: string[]) {
      const all = [...sent, page.url(), await page.title()].join("\n");
      expect(sent.filter((line) => /^(POST|PUT|PATCH|DELETE|HEAD) /.test(line))).toEqual([]);
      for (const word of words) expect(all.toLowerCase()).not.toContain(word.toLowerCase());
      expect(await page.evaluate(() => [document.cookie, localStorage.length, sessionStorage.length])).toEqual(["", 0, 0]);
    },
  };
}

/** No sideways scrolling, no accessibility fault, and every control is big enough to tap. */
export async function expectComfortable(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
  const small = await page.locator("main").evaluate((main) =>
    [...main.querySelectorAll<HTMLElement>("a, button, select, label:has(input)")]
      .map((node) => ({ text: node.textContent!.slice(0, 40), box: node.getBoundingClientRect() }))
      .filter(({ box }) => box.width > 0 && box.height < 43.5)
      .map(({ text, box }) => `${text}: ${Math.round(box.height)}px`),
  );
  expect(small).toEqual([]);
}
