// Measures one live page three times with Lighthouse (mobile) and prints every run and the median.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const base = process.env.SITE_URL ?? "https://holiday-safety-kit.vercel.app";
const page = process.argv[2] ?? "/en";
const runs = [];
for (let i = 0; i < 3; i++) {
  execFileSync(
    "npx",
    ["-y", "lighthouse@13", base + page, "--quiet", "--output=json", "--output-path=report.json", "--chrome-flags=--headless=new"],
    { stdio: "inherit" },
  );
  const { categories, audits, environment } = JSON.parse(readFileSync("report.json", "utf8"));
  const run = Object.fromEntries(
    ["performance", "accessibility", "best-practices", "seo"].map((id) => [id, Math.round(categories[id].score * 100)]),
  );
  runs.push(run);
  console.log(page, JSON.stringify(run), "LCP", audits["largest-contentful-paint"].displayValue, "TBT", audits["total-blocking-time"].displayValue, "speed index", audits["speed-index"].displayValue, "machine", environment.benchmarkIndex);
}
const median = (id) => runs.map((run) => run[id]).sort((a, b) => a - b)[1];
console.log("MEDIAN", page, Object.keys(runs[0]).map((id) => `${id} ${median(id)}`).join(", "));
