import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { chromium } from "playwright-core";

const exe = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
].find(existsSync);
const browser = await chromium.launch({ executablePath: exe, headless: true });
try {
  const page = await browser.newPage();
  for (const slug of ["delivery-note", "packing-slip", "job-completion-certificate", "progress-report", "project-schedule"]) {
    const route = `/${slug}-generator/`;
    const response = await page.goto(`http://127.0.0.1:3074${route}`, { waitUntil: "networkidle" });
    assert.equal(response?.status(), 200, route);
    assert.equal(await page.locator(".paper table th").count(), 2, route);
    assert.equal(await page.locator(".doc-totals").count(), 0, route);
    assert.equal(await page.getByText("Unit price", { exact: true }).count(), 0, route);
    console.log("Quantity-only editor and preview OK " + route);
  }
} finally {
  await browser.close();
}
