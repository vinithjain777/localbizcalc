import assert from "node:assert/strict";
import { businessBrowser } from "./business-browser.mjs";
import fs from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url),
  url = process.env.TEST_URL || "http://127.0.0.1:3074",
  exe =
    process.env.CHROME_PATH ||
    [
      "C:/Program Files/Google/Chrome/Application/chrome.exe",
      "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
      "/usr/bin/chromium",
      "/usr/bin/google-chrome",
    ].find(existsSync);
const browser = await chromium.launch({
    executablePath: exe,
    headless: true,
    args: ["--disable-background-networking"],
  }),
  page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
    acceptDownloads: true,
  });
const errors = [],
  accessibility = [];
page.on("pageerror", (e) => errors.push(e.message));
page.setDefaultTimeout(10000);
await fs.mkdir(".qa", { recursive: true });
async function go(to) {
  const r = await page.goto(url + to, { waitUntil: "networkidle" });
  assert.ok(r?.ok(), to + " " + r?.status());
}
async function audit(label) {
  await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
  const v = await page.evaluate(async () => {
    const a = await window.axe.run(document, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] },
    });
    return a.violations.map((v) => ({
      id: v.id,
      nodes: v.nodes
        .map((n) => ({ target: n.target, detail: n.failureSummary }))
        .slice(0, 4),
    }));
  });
  if (v.length) accessibility.push({ label, v });
}
async function pdf(name) {
  const download = page.waitForEvent("download", { timeout: 20000 });
  await page.getByRole("button", { name: "Download PDF", exact: true }).click();
  const file = await download;
  assert.ok(file.suggestedFilename().endsWith(".pdf"));
  const bytes = await fs.readFile(await file.path()),
    s = bytes.toString("latin1");
  assert.ok(s.startsWith("%PDF-"), name);
  assert.ok(s.includes("%%EOF") && s.includes("/Type /Font"), name);
  return s;
}
try {
  const clarityId = process.env.NEXT_PUBLIC_CLARITY_ID ?? "zq7cf7ddsg";
  if (clarityId) {
    const tag = "https://www.clarity.ms/tag/" + clarityId;
    let requests = 0;
    await page.route("https://www.clarity.ms/**", async (route) => {
      assert.equal(route.request().url(), tag);
      requests++;
      await route.fulfill({ contentType: "application/javascript", body: "" });
    });
    const loaded = page.waitForResponse(tag);
    await go("/privacy-policy/");
    const banner = page.getByRole("complementary").filter({ hasText: "Privacy preferences" });
    await loaded;
    assert.equal(await page.locator("body").getAttribute("data-clarity-mask"), "True");
    assert.equal(await banner.count(), 0);
    assert.equal(requests, 1);
    assert.deepEqual(await page.evaluate(() => window.clarity.q), [
      ["consentv2", { ad_Storage: "denied", analytics_Storage: "denied" }],
    ]);
    await page.getByRole("button", { name: "Stop Clarity analytics on this device" }).click();
    await page.waitForFunction(() => localStorage.getItem("tradekit:clarity-opt-out") === "yes");
    await go("/privacy-policy/");
    assert.equal(requests, 1);
  }
  await go("/");
  await page.screenshot({ path: ".qa/home-desktop.png", fullPage: false });
  await audit("home");
  await page.getByLabel("Preview room dimensions").selectOption("20,16");
  assert.match(await page.locator(".preview-number").innerText(), /20/);
  await page.keyboard.press("Control+k");
  const finder = page.locator(".search-dialog input");
  await finder.fill("driveway gravel");
  assert.equal(
    await page.locator(".search-dialog [role=option]").first().getAttribute("href"),
    "/gravel-driveway-calculator/",
  );
  await finder.press("Escape");
  await page.getByLabel("Search all tools").fill("flooring");
  await page.getByRole("button", { name: "Search tools" }).click();
  await page.waitForFunction(
    () => document.querySelector('input[type="search"]')?.value === "flooring",
  );
  assert.ok((await page.locator(".tool-card").count()) >= 2);
  await page.getByRole("button", { name: "Business", exact: true }).click();
  await page.getByRole("button", { name: "Clear filters" }).click();
  const sm = await (await page.request.get(url + "/sitemap.xml")).text(),
    paths = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
      (m) => new URL(m[1]).pathname,
    ),
    toolRoutes = paths.filter((p) =>
      /-(calculator|generator|maker|template|chart|formula)\/$/.test(p),
    );
  assert.equal(await page.locator(".tool-card").count(), toolRoutes.length);
  await page.getByRole("button", { name: "List view" }).click();
  await page.reload({ waitUntil: "networkidle" });
  assert.equal(await page.locator(".compact-tools .tool-card").count(), toolRoutes.length);
  for (const route of paths.filter((p) => p.endsWith("-calculator/"))) {
    await go(route);
    const first = page.locator(".workspace input[type=number]:visible").first(),
      old = await first.inputValue();
    await first.fill("");
    await page.locator(".error").waitFor();
    await page.locator(".panel-body > button.field-error").click();
    assert.ok(await first.evaluate(el => el === document.activeElement), route);
    assert.equal(
      await first.getAttribute("aria-invalid"),
      "true",
      "invalid field flagged " + route,
    );
    await first.fill(old);
    assert.ok((await page.locator(".result-line").count()) > 0);
    if (route === "/tank-volume-calculator/") {
      await page.locator(".workspace select").first().selectOption("Horizontal cylinder");
      const depth = page.getByLabel("Liquid depth from bottom (ft)", { exact: true });
      await depth.fill("6");
      await page.locator(".error").first().waitFor();
      await depth.fill("1");
      assert.match(await page.locator(".calculator-figure").innerText(), /19\.55/);
    }
    if (route === "/drywall-calculator/") {
      await page.getByRole("button", { name: "Metric", exact: true }).click();
      await page.getByLabel("Length (m)", { exact: true }).waitFor();
      await audit("calculator");
    }
    if (route === "/square-footage-calculator/") {
      await page.getByRole("button", { name: "Metric", exact: true }).click();
      const length = page.getByLabel("Length or triangle base (m)", { exact: true });
      assert.ok(Math.abs(Number(await length.inputValue()) - 6.096) < 0.0001);
      assert.match(await page.locator(".result-line").first().innerText(), /18\.581 m²/);
    }
    const markup = await (await page.request.get(url + route)).text();
    assert.ok(
      markup.includes("<math") &&
        markup.includes('id="reference-table"') &&
        markup.includes('id="variables"'),
      "crawlable method " + route,
    );
    assert.ok(
      (await page.locator(".calculator-figure svg[role=img]").count()) > 0,
    );
    const exportFile = page.waitForEvent("download");
    await page.getByRole("button", { name: "PDF report", exact: true }).click();
    const artifact = await exportFile;
    assert.equal(
      artifact.suggestedFilename(),
      route.split("/")[1] + "-report.pdf",
    );
    const report = await fs.readFile(await artifact.path());
    assert.ok(
      report.toString("latin1").startsWith("%PDF-") &&
        report.includes(Buffer.from("%%EOF")),
    );
    await page.setViewportSize({ width: 360, height: 780 });
    const answer = page.locator(".mobile-answer");
    assert.equal(await answer.locator("strong").innerText(),
      await page.locator(".summary-cards strong").first().innerText(), route);
    await answer.click();
    assert.equal(new URL(page.url()).hash, "#results");
    await page.locator(".edit-inputs").click();
    assert.equal(new URL(page.url()).hash, "#calculator");
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "calculator mobile overflow " + route,
    );
    await page.setViewportSize({ width: 1440, height: 1000 });
    if (route === "/fence-calculator/") {
      const before = await page.locator(".calculator-figure").innerHTML();
      await page.getByLabel("Run length (ft)", { exact: true }).fill("56");
      assert.notEqual(
        await page.locator(".calculator-figure").innerHTML(),
        before,
      );
      await page.getByRole("button", { name: "Add gate", exact: true }).click();
      await page
        .getByLabel("Infill material", { exact: true })
        .selectOption("Panels");
      assert.equal(
        await page.getByLabel("Picket width (in)", { exact: true }).count(),
        0,
      );
      await page
        .getByText("Advanced inputs and pricing", { exact: true })
        .click();
      await page
        .getByLabel("Spare rails and infill (%)", { exact: true })
        .fill("12");
      await page
        .context()
        .grantPermissions(["clipboard-read", "clipboard-write"]);
      await page
        .getByRole("button", { name: "Copy results", exact: true })
        .click();
      await page.getByText("Results copied.", { exact: true }).waitFor();
      const copy = await page.evaluate(() => navigator.clipboard.readText());
      assert.ok(
        copy.includes("Gate assemblies") &&
          copy.includes("Inputs and assumptions") &&
          copy.includes("56 ft"),
      );
      await page.evaluate(() => {
        window.print = () => {
          document.documentElement.dataset.reportPrinted = "yes";
        };
      });
      await page
        .getByRole("button", { name: "Print results", exact: true })
        .click();
      assert.equal(
        await page.locator("html").getAttribute("data-report-printed"),
        "yes",
      );
      await page.emulateMedia({ media: "print" });
      assert.ok(await page.locator(".print-inputs").isVisible());
      assert.equal(
        await page.locator(".calculator-workspace>section").isVisible(),
        false,
      );
      await page.emulateMedia({ media: "screen" });
    }
    console.log(
      "Calculator, methodology, mobile layout and report PDF OK " + route,
    );
  }
  for (const route of paths.filter((p) => p.endsWith("-chart/"))) {
    await go(route);
    assert.ok((await page.locator(".chart-table tbody tr").count()) >= 3, route);
    const search = page.getByRole("searchbox", { name: /Search .* Chart/i });
    await search.fill("no-such-conversion-row");
    await page.getByText("0 matching rows").waitFor();
    await search.fill("");
    assert.ok((await page.locator(".chart-table tbody tr").count()) >= 3, route);
    const markup = await (await page.request.get(url + route)).text();
    assert.ok(markup.includes("<table") && markup.includes("Scope and limits"), "crawlable chart " + route);
    if (route === "/charts/feet-to-meters-chart/") {
      const download = page.waitForEvent("download");
      await page.getByRole("button", { name: "Download CSV" }).click();
      const file = await download;
      assert.ok(file.suggestedFilename().endsWith(".csv"));
      await audit("conversion chart");
    }
    console.log("Searchable, crawlable chart OK " + route);
  }
  for (const route of paths.filter((p) => p.endsWith("-formula/"))) {
    await go(route);
    const markup = await (await page.request.get(url + route)).text();
    assert.ok(markup.includes("<math") && markup.includes('id="example"') && markup.includes('id="variables"'), "crawlable formula " + route);
    assert.ok((await page.locator('#related a[href$="-calculator/"]').count()) >= 1, route);
    if (route === "/formulas/markup-formula/") await audit("formula guide");
    console.log("Crawlable formula guide OK " + route);
  }
  for (const route of paths.filter((p) =>
    /-(generator|maker|template)\/$/.test(p),
  )) {
    await go(route);
    if (await page.locator(".code-work").count()) {
      await businessBrowser(page,route);
      await audit(route);
      continue;
    }
    if (route === "/templates/plumbing-invoice-template/") {
      await page.setViewportSize({ width: 360, height: 800 });
      await page.getByLabel("Amount paid", { exact: true }).fill("50");
      await page.getByRole("button", { name: "Preview", exact: true }).click();
      await page.locator(".doc-totals").waitFor();
      assert.match(await page.locator(".doc-totals").innerText(), /180\.00/);
      await page.setViewportSize({ width: 1440, height: 1000 });
    }
    if (/\/(delivery-note|packing-slip|job-completion-certificate|progress-report|project-schedule)-generator\/$/.test(route)) {
      assert.equal(await page.locator(".paper table th").count(), 2, route + " should be quantity-only");
      assert.equal(await page.locator(".doc-totals").count(), 0, route + " should omit money totals");
      assert.equal(await page.getByText("Unit price", { exact: true }).count(), 0, route + " should omit unit prices");
    }
    await page
      .getByLabel("Business name", { exact: true })
      .fill("Field Office");
    await page.getByRole("button", { name: "Save draft" }).click();
    await page.reload({ waitUntil: "networkidle" });
    assert.equal(
      await page.getByLabel("Business name", { exact: true }).inputValue(),
      "Field Office",
    );
    assert.ok(
      (await page.locator(".paper").innerText()).includes("Field Office"),
    );
    await pdf(route);
    if (route === "/estimate-generator/") {
      await audit("document builder");
      const item = page.locator(".paper tbody tr").first();
      await page.getByLabel("Quantity", { exact: true }).first().fill("1000");
      await page.getByLabel("Unit price", { exact: true }).first().fill("0.225");
      assert.deepEqual((await item.locator("td").allTextContents()).slice(-2), ["$0.225", "$225.00"]);
      await page.getByLabel("Quantity", { exact: true }).first().fill("1");
      await page.getByLabel("Unit price", { exact: true }).first().fill("10.075");
      assert.deepEqual((await item.locator("td").allTextContents()).slice(-2), ["$10.075", "$10.08"]);
      await pdf("estimate with a fractional unit rate");
    }
    await page.getByRole("button", { name: "Delete saved draft" }).click();
    console.log("Draft and PDF OK " + route);
  }
  await go("/markup-calculator/");
  await page
    .getByRole("button", { name: "Create a quotation", exact: true })
    .click();
  await page.waitForFunction(() =>
    document.querySelector('input[value="125"]'),
  );
  assert.ok(
    page.url().includes("/quotation-generator") && !page.url().includes("?"),
  );
  await go("/markup-calculator/");
  await page.getByLabel("Cost ($)", { exact: true }).fill("10.075");
  await page.getByLabel("Desired markup (%)", { exact: true }).fill("0");
  assert.match(await page.locator(".summary-cards").innerText(), /\$10\.08/);
  await Promise.all([
    page.waitForURL(url + "/estimate-generator/", { waitUntil: "networkidle" }),
    page.getByRole("button", { name: "Add to estimate", exact: true }).click(),
  ]);
  assert.equal(await page.getByLabel("Unit price", { exact: true }).first().inputValue(), "10.08");
  await go("/flooring-calculator/");
  await page.getByRole("button", { name: "Review material costs" }).click();
  await page.getByLabel("Unit price ($)", { exact: true }).waitFor();
  await page.waitForFunction(() =>
    document.querySelector('input[value="648"]'),
  );
  assert.equal(
    await page.getByLabel("Unit price ($)", { exact: true }).inputValue(),
    "648",
  );
  await page.getByRole("button", { name: "Add labor costs" }).click();
  await page.waitForFunction(() =>
    document.querySelector('input[value="648"]'),
  );
  await page.getByRole("button", { name: "Calculate project markup" }).click();
  await page.waitForFunction(() =>
    document.querySelector('input[value="2983"]'),
  );
  await page.getByRole("button", { name: "Add to estimate" }).click();
  await page
    .getByLabel("Business name", { exact: true })
    .fill("Private workshop");
  assert.equal(
    await page.getByLabel("Unit price", { exact: true }).first().inputValue(),
    "3728.75",
  );
  await Promise.all([
    page.waitForURL(url + "/invoice-generator/", { waitUntil: "networkidle" }),
    page.getByRole("button", { name: "Convert to invoice" }).click(),
  ]);
  await page.waitForFunction(() =>
    document.querySelector('input[value="Private workshop"]'),
  );
  assert.ok(!page.url().includes("?"));
  assert.equal(
    await page.getByLabel("Unit price", { exact: true }).first().inputValue(),
    "3728.75",
  );
  await page.getByText("Layout and paper size", { exact: true }).click();
  await page.getByLabel("Paper size", { exact: true }).selectOption("letter");
  await page.getByLabel("Visual template").selectOption("Classic");
  await page.getByLabel("Business logo").setInputFiles({
    name: "logo.png",
    mimeType: "image/png",
    buffer: await page.locator(".site-head .brand-logo-frame, .site-head .mark").first().screenshot({ type: "png" }),
  });
  await page.locator(".paper .doc-logo").waitFor();
  await page.getByRole("button", { name: "Add line item" }).click();
  await page
    .getByLabel("Description", { exact: true })
    .last()
    .fill("Long line for a multi-page document. ".repeat(230));
  await page.getByRole("button", { name: "Move item 2 up" }).click();
  assert.ok(
    (
      await page.getByLabel("Description", { exact: true }).first().inputValue()
    ).startsWith("Long line"),
  );
  const s = await pdf("long Letter document");
  assert.ok((s.match(/\/Type \/Page\b/g) || []).length > 1);
  assert.ok(
    s.includes("/Subtype /Image") && /612\.?0* 792\.?0*/.test(s),
    "US Letter with logo",
  );
  await page
    .getByRole("button", { name: "Remove item 1", exact: true })
    .click();
  await page.evaluate(() =>
    localStorage.setItem("tradekit:draft:invoice-generator", "{corrupted"),
  );
  await page.reload({ waitUntil: "networkidle" });
  assert.equal(
    await page.getByLabel("Business name", { exact: true }).inputValue(),
    "",
  );
  await page.setViewportSize({ width: 360, height: 780 });
  for (const route of [
    "/",
    "/tools/",
    "/drywall-calculator/",
    "/invoice-generator/",
    "/templates/plumbing-estimate-template/",
  ]) {
    await go(route);
    if (await page.locator(".builder").count()) {
      await page.getByRole("button", { name: "Preview", exact: true }).click();
      await page.locator(".paper").waitFor();
      await pdf("mobile " + route);
    }
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
      "mobile overflow " + route,
    );
    if (route === "/") {
      await page.screenshot({ path: ".qa/home-mobile.png" });
      await page.getByRole("button", { name: "Toggle navigation" }).click();
      await page
        .getByRole("link", { name: "Resources", exact: true })
        .first()
        .waitFor();
    }
    await audit("mobile " + route);
  }
  assert.deepEqual(errors, []);
  await fs.writeFile(
    ".qa/accessibility.json",
    JSON.stringify(accessibility, null, 2),
  );
  assert.deepEqual(accessibility, []);
  console.log(
    "Passed all " +
      toolRoutes.length +
      " tools, transfers, mobile layout, multi-page PDF, logo, browser storage and accessibility checks.",
  );
} finally {
  await browser.close();
}
