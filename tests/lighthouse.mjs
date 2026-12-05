import fs from "node:fs/promises";
import { existsSync } from "node:fs";
import lighthouse from "lighthouse";
import { launch } from "chrome-launcher";
const base = process.env.TEST_URL || "http://127.0.0.1:3074";
const chromePath =
  process.env.CHROME_PATH ||
  [
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "/usr/bin/chromium",
    "/usr/bin/google-chrome",
  ].find(existsSync);
await fs.mkdir(".qa", { recursive: true });
const scores = [];
for (const route of [
  "/",
  "/drywall-calculator/",
  "/fence-calculator/",
  "/gravel-calculator/",
  "/estimate-generator/",
]) {
  const browser = await launch({
    chromePath,
    chromeFlags: [
      "--headless=new",
      "--disable-gpu",
      "--disable-background-networking",
    ],
  });
  try {
    const result = await lighthouse(base + route, {
      port: browser.port,
      output: "html",
      logLevel: "error",
      onlyCategories: ["performance", "accessibility", "best-practices", "seo"],
    });
    const label = route.replaceAll("/", "") || "home";
    await fs.writeFile(".qa/lighthouse-" + label + ".html", result.report);
    if (result.lhr.runtimeError) throw Error(result.lhr.runtimeError.message);
    const values = Object.fromEntries(
      Object.entries(result.lhr.categories).map(([k, v]) => [
        k,
        Math.round(v.score * 100),
      ]),
    );
    scores.push({ route, ...values });
    console.log(route, values);
  } finally {
    await browser.kill();
  }
}
await fs.writeFile(".qa/lighthouse.json", JSON.stringify(scores, null, 2));
