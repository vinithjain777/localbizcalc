import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { tools } from "../lib/registry";
import { extraCovers } from "../lib/extras";

function csvRows(source: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], cell = "", quoted = false;
  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    if (quoted) {
      if (ch === '"' && source[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n") { row.push(cell); if (row.some(Boolean)) rows.push(row); row = []; cell = ""; }
    else if (ch !== "\r") cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

test("only reviewed roadmap resources enter the tool registry", () => {
  const dir = path.dirname(fileURLToPath(import.meta.url));
  const rows = csvRows(fs.readFileSync(path.join(dir, "..", "TradeKit-500-tool-roadmap.csv"), "utf8"));
  const slugIndex = rows[0].indexOf("Proposed URL");
  assert.ok(slugIndex >= 0);
  const roadmapSlugs = new Set(rows.slice(1).map((r) => r[slugIndex].replace(/\/$/, "").split("/").at(-1)));
  assert.equal(rows.length - 1, 500);
  assert.equal(roadmapSlugs.size, 500, "roadmap proposed URLs must be unique");
  const explicitlyRequested = new Set([
    "labor-burden-calculator", "service-pricing-calculator", "commercial-cleaning-bid-calculator",
    "pipe-flow-rate-calculator", "septic-tank-size-calculator", "septic-tank-installation-cost-calculator",
    "pex-tubing-size-chart", "npt-thread-dimensions-chart", "hdpe-pipe-dimensions-chart",
    "plumbing-invoice-template",
    "gross-annual-income-calculator", "dilution-ratio-calculator", "retaining-wall-calculator",
    "seer-savings-calculator", "metal-gauge-chart", "weld-symbol-chart",
    "bolt-grade-chart", "an-fitting-size-chart", "c-channel-size-chart",
    "google-review-qr-code-generator", "local-business-schema-generator",
    "barcode-label-generator", "pdf417-barcode-generator", "roller-chain-size-chart",
    "v-belt-size-chart", "hydraulic-hose-size-chart", "rivet-size-chart",
    "bolt-to-wrench-size-chart", "janka-wood-hardness-chart",
  ]);
  for (const slug of explicitlyRequested) assert.ok(tools.some((tool) => tool.slug === slug), "missing requested tool " + slug);
  for (const tool of tools) assert.ok(roadmapSlugs.has(tool.slug) || explicitlyRequested.has(tool.slug), "registered tool is absent from roadmap and explicit requests: " + tool.slug);
  assert.equal(new Set(tools.map((tool) => tool.slug)).size, tools.length);
  for (const [alias, target] of Object.entries(extraCovers)) {
    assert.ok(roadmapSlugs.has(alias + "-calculator"), "unknown covered roadmap calculator " + alias);
    assert.ok(tools.some((tool) => tool.slug === target + "-calculator"), "covered calculator has no live canonical page " + target);
    assert.ok(!tools.some((tool) => tool.slug === alias + "-calculator"), "covered alias must not have a duplicate page " + alias);
  }
});
