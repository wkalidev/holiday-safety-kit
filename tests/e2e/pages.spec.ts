import { expect, test, type Page } from "@playwright/test";
import { locales } from "../../src/lib/i18n";
import { pages } from "../../src/lib/metadata";
import { expectComfortable } from "./watch";

/** Text that is cut off or runs past the edge of the screen. */
const lostText = (page: Page) =>
  page.evaluate(() => {
    const lost: string[] = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const parent = node.parentElement!;
      if (!node.textContent!.trim() || parent.closest("script, style, [aria-hidden=true], .sr-only, select, .print-sheet, svg") || !parent.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      for (const box of range.getClientRects()) {
        if (!box.width || box.bottom + scrollY < 0) continue;
        let cut = box.right > innerWidth + 1 || box.left < -1;
        for (let up: HTMLElement | null = parent; up && !cut; up = up.parentElement) {
          const { overflowX, overflowY } = getComputedStyle(up);
          const edge = up.getBoundingClientRect();
          // Line boxes are a little taller than the letters.
          const slack = box.height * 0.3;
          if (/hidden|clip/.test(overflowX)) cut = box.right > edge.right + 2 || box.left < edge.left - 2;
          if (/hidden|clip/.test(overflowY)) cut ||= box.bottom > edge.bottom + slack || box.top < edge.top - slack;
        }
        if (cut) {
          lost.push(node.textContent!.trim().slice(0, 50));
          break;
        }
      }
    }
    return lost;
  });

for (const lang of locales)
  for (const path of pages) {
    test(`/${lang}${path}: small screen, large text, keyboard and less motion`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width: 360, height: 740 });
      await page.goto(`/${lang}${path}`);
      await expect(page.locator("h1")).toHaveCount(1);
      await expectComfortable(page);
      expect(await lostText(page)).toEqual([]);

      // Nothing keeps moving.
      await expect.poll(() => page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").length)).toBe(0);

      // The Tab key reaches every control, in view and with a visible ring.
      const total = await page.evaluate(() => {
        const all = [...document.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), input:not([disabled]), select, textarea, summary")].filter(
          (node) => node.tabIndex >= 0 && node.checkVisibility({ visibilityProperty: true }) && !node.closest("[inert]"),
        );
        // One stop per group of radio buttons.
        const groups = new Set<string>();
        return all.filter((node) => !(node instanceof HTMLInputElement && node.type === "radio") || (!groups.has(node.name) && groups.add(node.name))).length;
      });
      const problems: string[] = [];
      let stops = 0;
      for (; stops < total + 5; stops++) {
        await page.keyboard.press("Tab");
        const state = await page.evaluate(() => {
          const node = document.activeElement as HTMLElement;
          if (!node || node === document.body) return null;
          const ringed = [node, node.closest("label"), node.nextElementSibling, node.parentElement].some((el) => {
            if (!el) return false;
            const style = getComputedStyle(el);
            return (style.outlineStyle !== "none" && parseFloat(style.outlineWidth) >= 2) || style.boxShadow.includes("0px 0px 0px");
          });
          const box = node.getBoundingClientRect();
          return { name: (node.textContent || node.getAttribute("aria-label") || node.id || node.tagName).trim().slice(0, 40), ringed, seen: box.bottom > 0 && box.top < innerHeight };
        });
        if (!state) break;
        if (!state.ringed) problems.push(`no ring: ${state.name}`);
        if (!state.seen) problems.push(`out of view: ${state.name}`);
      }
      expect(problems).toEqual([]);
      expect(stops).toBe(total);

      // Text twice as large still fits.
      await page.evaluate(() => {
        document.documentElement.style.fontSize = "200%";
        scrollTo(0, 0);
      });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      expect(await lostText(page)).toEqual([]);
    });
  }
