import test from "node:test";
import assert from "node:assert/strict";
import { chartById, charts } from "../lib/charts";

function output(id: string, input: string, column = 1) {
  const row = chartById[id].tables[0].rows.find((r) => r[0] === input);
  assert.ok(row, `${id} missing ${input}`);
  return Number(row[column].replaceAll(",", ""));
}

test("exact length, area, volume and mass conversions appear in the charts", () => {
  assert.equal(output("feet-to-meters-chart", "10"), 3.048);
  assert.equal(output("inches-to-millimeters-chart", "0.5"), 12.7);
  assert.equal(output("square-feet-to-square-meters-chart", "100"), 9.290304);
  assert.equal(output("cubic-feet-to-cubic-yards-chart", "27"), 1);
  assert.equal(output("pounds-to-kilograms-chart", "1"), 0.453592);
});

test("fraction and temperature charts distinguish values from unit offsets", () => {
  assert.equal(output("fraction-to-decimal-chart", "3/8"), 0.375);
  assert.equal(output("fraction-to-decimal-chart", "3/8", 2), 9.525);
  assert.equal(output("temperature-conversion-chart", "32"), 0);
  assert.equal(output("temperature-conversion-chart", "212"), 100);
  assert.equal(output("temperature-conversion-chart", "32", 2), 273.15);
});

test("published conversion charts have distinct descriptions and verified source URLs", () => {
  assert.equal(charts.length, 10);
  assert.equal(new Set(charts.map((c) => c.snippet)).size, charts.length);
  for (const chart of charts) {
    assert.ok(chart.related.length >= 1);
    assert.ok(chart.sources.every((source) => source.url.startsWith("https://www.nist.gov/")));
  }
});
