// Renders the still globe from the live 3D scene, and one share image per page and language.
// Start the site first, then: npm run stills -- http://localhost:3000
import { chromium } from "@playwright/test";
import { mkdir, readFile } from "node:fs/promises";
import sharp from "sharp";

const base = process.argv[2] ?? "http://localhost:3000";
const only = process.argv[3];
const css = `.og{position:fixed;inset:0;overflow:hidden;background:radial-gradient(38% 62% at 76% 50%,color-mix(in srgb,var(--accent) 34%,transparent),transparent 78%),radial-gradient(46% 20% at 76% 92%,#ff8f2e40,transparent 75%),#0A1017}
.og h1{position:absolute;left:64px;top:150px;width:660px;height:400px;display:flex;align-items:center;font-size:92px;line-height:1;white-space:pre-line}
.og-logo{position:absolute;left:64px;top:52px;display:flex;gap:14px;align-items:center}
.og-logo svg:first-child{width:52px;height:52px}
.og-logo svg:last-child{display:block;height:28px;width:auto}
.og img{position:absolute;right:-110px;top:-56px;width:770px;height:770px;max-width:none}
.og .tool-art{position:absolute;right:48px;top:150px;width:450px;height:auto}`;
const paths = ["", "card", "shop", "message", "help", "fridge", "quiz", "privacy"];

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
await mkdir("public/og", { recursive: true });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: "reduce" });
page.setDefaultTimeout(20_000);
// Same origin, so the site's own fonts and styles load. No app code runs here.
let body = "";
await page.route("**/og-template", (route) => route.fulfill({ contentType: "text/html; charset=utf-8", body }));
for (const lang of ["en", "fr", "it"])
  for (const path of paths) {
    // The winter headline names no holiday, so the image stays true all year.
    await page.goto(`${base}/${lang}/${path}?season=winter`);
    const parts = await page.evaluate(() => {
      const art = document.querySelector("main .tool-art");
      return {
        fonts: document.documentElement.className,
        styles: [...document.querySelectorAll("link[rel=stylesheet]")].map((l) => l.outerHTML).join(""),
        logo: document.querySelector("header a").innerHTML,
        title: document.querySelector("h1").innerText.trim(),
        living: document.querySelector("h1").classList.contains("living") || !location.pathname.split("/")[2],
        art: location.pathname.split("/")[2] && art ? art.outerHTML : "",
        accent: (art && getComputedStyle(art).getPropertyValue("--accent")) || "#ff9838",
      };
    });
    body = `<!doctype html><html lang="${lang}" class="${parts.fonts}" data-season="winter"><head>${parts.styles}<style>${css}</style></head>
      <body><div class="og" style="--accent:${path ? parts.accent : "#ff9838"}"><div class="og-logo">${parts.logo}</div><h1><span class="${parts.living ? "living" : ""}">${parts.title}</span></h1>${parts.art || `<img alt="" src="${globe}">`}</div></body></html>`;
    await page.goto(`${base}/og-template`, { waitUntil: "networkidle" });
    await page.evaluate(async () => {
      await document.fonts.ready;
      const h1 = document.querySelector("h1");
      const words = document.createRange();
      words.selectNodeContents(h1.firstElementChild);
      const fits = () => {
        const { width, height } = words.getBoundingClientRect();
        return width <= 660 && height <= 400;
      };
      for (let size = 92; size > 48 && !fits(); size -= 2) h1.style.fontSize = `${size}px`;
    });
    const png = await page.screenshot();
    await sharp(png).jpeg({ quality: 84, mozjpeg: true }).toFile(`public/og/${lang}-${path || "home"}.jpg`);
  }
await browser.close();
