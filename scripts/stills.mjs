// Renders the still globe and the two share images from the live 3D scene.
// Start the site first, then: npm run stills -- http://localhost:3000
import { chromium } from "@playwright/test";
import { readFile } from "node:fs/promises";
import sharp from "sharp";

const base = process.argv[2] ?? "http://localhost:3000";
const only = process.argv[3];
const css = `.og{position:fixed;inset:0;overflow:hidden;background:radial-gradient(38% 62% at 76% 50%,#ff983852,transparent 78%),radial-gradient(46% 20% at 76% 92%,#ff8f2e40,transparent 75%),#0A1017}
.og h1{position:absolute;left:64px;top:176px;width:640px;font-size:88px;line-height:1;white-space:pre-line}
.og-logo{position:absolute;left:64px;top:52px;display:flex;gap:14px;align-items:center}
.og-logo svg:first-child{width:52px;height:52px}
.og-logo svg:last-child{display:block;height:28px;width:auto}
.og img{position:absolute;right:-110px;top:-56px;width:770px;height:770px;max-width:none}`;

const browser = await chromium.launch({
  channel: "chromium",
  args: ["--enable-gpu", "--ignore-gpu-blocklist", ...(process.platform === "win32" ? ["--use-angle=d3d11"] : [])],
});

if (only !== "og") {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  await page.goto(`${base}/en`);
  await page.waitForSelector("[data-globe=live]");
  await page.addStyleTag({
    content: `html,body{background:transparent!important}.grain::after,header,.hero-light,.hero-light+canvas,h1,h1~*,nextjs-portal{display:none!important}[data-globe] img{visibility:hidden}`,
  });
  await page.waitForTimeout(1500);
  const shot = await page.locator("[data-globe]").screenshot({ omitBackground: true });
  await sharp(shot).resize(1400).webp({ quality: 86, alphaQuality: 90 }).toFile("public/globe/globe.webp");
  await page.close();
}

const globe = `data:image/webp;base64,${(await readFile("public/globe/globe.webp")).toString("base64")}`;
await Promise.all(
  ["en", "fr", "it"].map(async (lang) => {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: "reduce" });
    page.setDefaultTimeout(20_000);
    await page.goto(`${base}/${lang}`);
    const parts = await page.evaluate(() => ({
      fonts: document.documentElement.className,
      styles: [...document.querySelectorAll("link[rel=stylesheet]")].map((l) => l.outerHTML).join(""),
      logo: document.querySelector("header a").innerHTML,
      title: document.querySelector("h1").textContent,
    }));
    // Same origin, so the site's own fonts and styles load. No app code runs here.
    await page.route("**/og-template", (route) =>
      route.fulfill({
        contentType: "text/html; charset=utf-8",
        body: `<!doctype html><html lang="${lang}" class="${parts.fonts}"><head>${parts.styles}<style>${css}</style></head>
        <body><div class="og"><div class="og-logo">${parts.logo}</div><h1>${parts.title}</h1><img alt="" src="${globe}"></div></body></html>`,
      }),
    );
    await page.goto(`${base}/og-template`, { waitUntil: "networkidle" });
    const png = await page.screenshot();
    await sharp(png).jpeg({ quality: 88, mozjpeg: true }).toFile(`public/og-${lang}.jpg`);
    await page.close();
  }),
);
await browser.close();
