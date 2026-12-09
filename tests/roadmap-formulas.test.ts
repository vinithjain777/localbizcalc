import test from "node:test";
import assert from "node:assert/strict";
import { formulas } from "../lib/formulas";
import { charts } from "../lib/charts";
import { businessMethods } from "../lib/business-methods";
import { constructionMethods } from "../lib/construction-methods";
import { extraById } from "../lib/extras";
import { calculate } from "../lib/calculators";
import { close, inputs, line } from "./helpers";

test("formula pages with a shared method use the calculator's equations", () => {
  const mapping: Record<string, string> = {
    "return-on-investment": "roi", "deck-board-count": "decking", "fence-post-count": "fence",
    "flooring-waste": "flooring", "paint-coverage": "paint", "paver-quantity": "paver",
    "roof-area": "roofing", "tile-quantity": "tile", "concrete-volume": "concrete",
    "stair-rise-and-run": "stair-stringer",
  };
  for (const guide of formulas) {
    if (["percent-slope-formula", "pipe-volume-formula"].includes(guide.id)) continue;
    const base = guide.id.replace(/-formula$/, "");
    const calc = mapping[base] || base;
    const method = businessMethods[calc] || constructionMethods[calc] || extraById[calc]?.method;
    assert.ok(method, guide.id);
    assert.deepEqual(guide.equations, method.equations);
    assert.ok(guide.example.length > 70);
  }
});

test("worked business formula examples agree with the engines", () => {
  close(line("break-even", inputs("break-even", { fixed: "1800", price: "80", variable: "35" }), "Whole units to break even"), 40);
  close(line("cost-per-square-foot", inputs("cost-per-square-foot", { area: "600", materials: "18000", labor: "0", other: "0", contingency: "10" }), "Cost per square foot"), 33);
  close(line("discount", inputs("discount", { price: "250", rate: "15" }), "Sale price before tax"), 212.5);
  close(line("hourly-rate", inputs("hourly-rate", { income: "52000", expenses: "13000", weeks: "50", hours: "40", util: "65" }), "Required hourly rate"), 50);
  close(line("labor-cost", inputs("labor-cost", { workers: "2", hours: "40", wage: "30", overtime: "0", employer: "10", benefits: "100", overhead: "200" }), "Total labor cost"), 2940);
  close(line("markup", inputs("markup", { cost: "150", markup: "40" }), "Selling price"), 210);
  close(line("payback-period", inputs("payback-period", { investment: "12000", annual: "3000" }), "Simple payback"), 4);
  close(line("profit-margin", inputs("profit-margin", { revenue: "800", cost: "500", margin: "40" }), "Required selling price"), 500 / 0.6);
  close(line("roi", inputs("roi", { proceeds: "1500", investment: "1200" }), "Simple ROI"), 25);
  close(line("sales-tax", inputs("sales-tax", { subtotal: "250", rate: "6" }), "Total including tax"), 265);
});

test("concrete weight and ACH examples agree in US and metric", () => {
  close(line("concrete-weight", inputs("concrete-weight"), "Estimated weight"), 4050);
  close(line("concrete-weight", inputs("concrete-weight", {}, {}, "Metric"), "Estimated weight"), 1837.0490985);
  close(line("air-changes-per-hour", inputs("air-changes-per-hour"), "Air changes per hour"), 5);
  close(line("air-changes-per-hour", inputs("air-changes-per-hour", {}, {}, "Metric"), "Air changes per hour"), 5);
  close(line("air-changes-per-hour", inputs("air-changes-per-hour", { airflow: "0" }), "Air changes per hour"), 0);
  assert.throws(() => calculate("air-changes-per-hour", inputs("air-changes-per-hour", { volume: "0" })), /greater than zero/);
});

test("alternate guide examples and markup reference agree with their calculators", () => {
  const downhill = inputs("slope", { rise: "-3", run: "60" });
  close(line("slope", downhill, "Slope grade"), -5);
  close(line("slope", downhill, "Slope angle"), -2.862405226111748);
  const pipe = inputs("pipe-volume", {}, {}, "Metric");
  Object.assign(pipe.rows.pipes[0], { diameter: "10", length: "10" });
  close(line("pipe-volume", pipe, "Liters"), 78.53981633974483);
  const chart = charts.find((item) => item.id === "markup-vs-margin-chart");
  assert.deepEqual(chart?.tables[0].rows.find(([markup]) => markup === "25"), ["25", "20.00", "125.00"]);
  close(line("markup", inputs("markup", { cost: "100", markup: "25" }), "Selling price"), 125);
});

test("rainfall yield and timed water flow use matching volume units", () => {
  close(line("rainwater-collection", inputs("rainwater-collection"), "Potential collection"), 498.7012987012987);
  close(line("rainwater-collection", inputs("rainwater-collection", {}, {}, "Metric"), "Potential collection"), 1887.7897728);
  close(line("rainwater-collection", inputs("rainwater-collection", { rain: "0" }), "Potential collection"), 0);
  close(line("water-flow", inputs("water-flow"), "Average flow"), 10);
  close(line("water-flow", inputs("water-flow", {}, {}, "Metric"), "Average flow"), 37.85411784);
  assert.throws(() => calculate("water-flow", inputs("water-flow", { seconds: "0" })), /greater than zero/);
});

test("production examples report verified pace and loss factors", () => {
  close(line("takt-time", inputs("takt-time"), "Takt time"), 120);
  assert.throws(() => calculate("takt-time", inputs("takt-time", { demand: "0" })), /minimum/);
  close(line("oee", inputs("oee"), "Overall equipment effectiveness"), 54);
  close(line("oee", inputs("oee"), "Availability"), 80);
  close(line("oee", inputs("oee"), "Performance"), 75);
  close(line("oee", inputs("oee"), "Quality"), 90);
  const stopped = calculate("oee", inputs("oee", { stop: "100", total: "0", good: "0" }));
  assert.equal(stopped.lines.find((row) => row.label === "Performance")?.value, null);
  assert.equal(stopped.lines.find((row) => row.label === "Quality")?.value, null);
  assert.throws(() => calculate("oee", inputs("oee", { good: "121" })), /cannot exceed total/);
  assert.throws(() => calculate("oee", inputs("oee", { ideal: "60" })), /exceeds the run time/);
});
