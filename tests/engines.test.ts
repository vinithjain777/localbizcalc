import { test } from "node:test";
import assert from "node:assert/strict";
import { calculate, convert, defaults, specs, coreIds } from "../lib/calculators";
import { extras } from "../lib/extras";
import { charts } from "../lib/charts";
import { formulas } from "../lib/formulas";
import { planners } from "../lib/planners";
import { docPresets, roadmapTemplates } from "../lib/doc-presets";
import { roadmapGenerators } from "../lib/doc-generator-packs";
import { businessGenerators, generatorById } from "../lib/business-generators";
import { cashRate, docSchema, newDoc, round, validateDoc, totals } from "../lib/documents";
import { calcGuides } from "../lib/calc-guides";
import { tools } from "../lib/registry";
import { paths } from "../lib/routes";
function near(actual: number, expected: number) {
  assert.ok(
    Math.abs(actual - expected) < 0.0001,
    actual + " differs from " + expected,
  );
}
test("unique tools, complete guides, presets and routes", () => {
  assert.equal(tools.length, 36 + businessGenerators.length + extras.length + charts.length + formulas.length + planners.length + Object.keys(roadmapTemplates).length + Object.keys(roadmapGenerators).length);
  assert.equal(coreIds.length, 16);
  assert.equal(Object.keys(docPresets).length, 20 + Object.keys(roadmapTemplates).length + Object.keys(roadmapGenerators).length);
  assert.equal(new Set(paths).size, paths.length);
  for (const t of tools) {
    assert.ok(calcGuides[t.slug] || generatorById[t.slug] || docPresets[t.slug] || charts.some((c) => c.id === t.slug) || formulas.some((f) => f.id === t.slug) || planners.some((p) => p.id === t.slug));
    assert.ok(paths.includes(t.path + "/"));
    for (const s of t.related) assert.ok(tools.some((r) => r.slug === s));
  }
});
const expected: Record<string, number> = {
  drywall: 352,
  fence: 0,
  tile: 440,
  flooring: 1032,
  decking: 0,
  concrete: 0,
  roofing: 0,
  paint: 102.4,
  carpet: 1017.6,
  "material-cost": 176,
  markup: 125,
  "profit-margin": 125,
  "labor-cost": 2335,
  "hourly-rate": 50,
  "freelance-rate": 72000 / 0.7 / 1440,
  "project-cost": 5350 * 1.1 * 1.05 * 1.2,
};
// Calculate independent takeoffs using the published default dimensions.
expected.fence = 7 * 22 + 12 * 8 + 6 * 17 * 3;
expected.flooring = 9 * 24 * 3 + 192 * 2;
expected.decking = 58 * 18;
expected.concrete = 118 * 6;
expected.roofing = 10 * 38;
for (const id of coreIds)
  test(
    id + " reference result, unit conversion and blank input validation",
    () => {
      const input = defaults(id),
        r = calculate(id, input);
      near(r.amount, expected[id]);
      near(calculate(id, convert(id, input, "Metric")).amount, r.amount);
      near(
        calculate(id, convert(id, convert(id, input, "Metric"), "US")).amount,
        r.amount,
      );
      const f = specs[id].fields.find((f) => !f.choices && !f.text)!;
      input.values[f.key] = "";
      assert.throws(() => calculate(id, input));
    },
  );
test("opening deduction, waste and individual walls", () => {
  const d = defaults("drywall");
  Object.assign(d.values, {
    mode: "Individual walls",
    ceiling: "No",
    waste: "0",
  });
  d.rows.walls = [{ length: "20", height: "8" }];
  d.rows.openings = [{ name: "Door", width: "3", height: "7", qty: "1" }];
  const r = calculate("drywall", d);
  assert.equal(r.lines[0].value, 139);
  assert.equal(r.amount, 80);
  d.rows.openings[0].width = "100";
  assert.throws(() => calculate("drywall", d));
});
test("gate positions and shared corner posts", () => {
  const d = defaults("fence");
  d.rows.runs = [
    { length: "20", shared: "New end post" },
    { length: "8", shared: "Share preceding end post" },
  ];
  d.rows.gates = [{ run: "1", at: "8", width: "4" }];
  assert.equal(
    calculate("fence", d).lines.find((l) => l.label === "Posts")?.value,
    5,
  );
  d.rows.gates.push({ run: "1", at: "10", width: "3" });
  assert.throws(() => calculate("fence", d));
});
test("circular concrete and manufacturer-specific yield", () => {
  const d = defaults("concrete");
  d.values.waste = "0";
  Object.assign(d.rows.sections[0], {
    shape: "Cylindrical column",
    diameter: "2",
    depth: "12",
    qty: "3",
  });
  d.values.yield = "0.5";
  assert.equal(calculate("concrete", d).amount, 19 * 6);
  d.values.basis = "Per unit volume";
  near(calculate("concrete", d).amount, 3 * Math.PI * 5);
});
test("reverse pricing and undefined denominators", () => {
  const d = defaults("markup");
  Object.assign(d.values, {
    mode: "Cost and selling price",
    cost: "80",
    selling: "100",
  });
  assert.deepEqual(
    calculate("markup", d).lines.map((l) => l.value),
    [100, 20, 25, 20],
  );
  d.values.cost = "0";
  assert.equal(calculate("markup", d).lines[2].value, null);
  const p = defaults("profit-margin");
  p.values.revenue = "0";
  assert.equal(calculate("profit-margin", p).lines[3].value, null);
  p.values.margin = "100";
  assert.throws(() => calculate("profit-margin", p));
});
test("combined reserves, overtime and negative profit", () => {
  const d = defaults("freelance-rate");
  d.values.tax = "95";
  assert.throws(() => calculate("freelance-rate", d));
  const l = defaults("labor-cost");
  l.values.overtime = "5";
  near(calculate("labor-cost", l).amount, (2000 + 375) * 1.08 + 175);
  const p = defaults("profit-margin");
  p.values.revenue = "50";
  assert.equal(calculate("profit-margin", p).lines[1].value, -50);
});
for (const [slug, p] of Object.entries(docPresets))
  test(slug + " editable, valid example", () => {
    const d = newDoc(p);
    d.date = "2026-01-01";
    assert.equal(validateDoc(d, p.kind), "");
    assert.equal(docSchema.safeParse(d).success, true);
    assert.ok(totals(d, p.kind).every(([, n]) => Number.isFinite(n)));
    assert.notEqual(d.items, p.items);
  });
test("discount precedes tax, deductions and invoice payments", () => {
  const d = newDoc(docPresets["estimate-generator"]);
  d.items = [{ description: "Finish work", quantity: 2, price: 100 }];
  Object.assign(d, { discount: 10, tax: 5, paid: 40 });
  assert.deepEqual(
    totals(d, "invoice").map((l) => l[1]),
    [200, -20, 9, 189, 40, 149],
  );
  d.items[0].price = -100;
  d.original = 1000;
  assert.equal(totals(d, "change-order").at(-1)?.[1], 811);
  d.logo = "data:image/svg+xml,<svg/>";
  assert.equal(docSchema.safeParse(d).success, false);
});
test("document line totals round half cents and unit rates retain precision", () => {
  assert.equal(round(10.075), 10.08);
  assert.equal(round(-10.075), -10.08);
  assert.equal(round(10.0749), 10.07);
  assert.equal(round(0.1 * 100.75), 10.08);
  assert.equal(round(-0.001), 0);
  assert.equal(cashRate(0.225, "USD"), "$0.225");
  const receipt = newDoc({
    ...docPresets["receipt-generator"],
    items: [
      { description: "Parts", quantity: 1000, price: 0.225 },
      { description: "Delivery", quantity: 1, price: 10.075 },
    ],
  });
  const lines = Object.fromEntries(totals(receipt, "receipt"));
  assert.equal(lines.Total, 235.08);
  assert.equal(lines["Amount received"], 235.08);
});
