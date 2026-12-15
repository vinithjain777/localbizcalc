import test from "node:test";
import assert from "node:assert/strict";
import {
  calculate,
  formatResult,
  defaults,
  convert,
  visible,
  specs,
  coreIds,
  type Data,
} from "../lib/calculators";
import { wholeUnits } from "../lib/takeoff-math";
import { reportText } from "../lib/report-export";
import { businessMethods } from "../lib/business-methods";
import { constructionMethods } from "../lib/construction-methods";
import katex from "katex";
import { settings } from "../lib/calculator-settings";
test("summary cards show distinct results for every calculator", () => {
  for (const [id, config] of Object.entries(settings)) {
    const report = calculate(id, defaults(id));
    assert.notEqual(report.primary, config.secondary, id);
    assert.ok(report.lines.some(line => line.label === config.secondary), id);
  }
});
test("small measurements retain useful significant digits", () => {
  assert.equal(formatResult({ label: "Current", value: 0.00051, unit: "A" }), "0.00051 A");
  assert.equal(formatResult({ label: "Slope", value: -0.00125, unit: "%" }), "-0.00125 %");
});
function close(a: number, b: number) {
  assert.ok(Math.abs(a - b) <= Math.max(1, Math.abs(b)) * 1e-12, a + " ≠ " + b);
}
for (const id of coreIds)
  test(id + " report, static formulas and metric cost agreement", () => {
    const d = defaults(id),
      r = calculate(id, d),
      m = constructionMethods[id] || businessMethods[id];
    assert.ok(
      r.costs.length &&
        r.steps.length >= 2 &&
        r.lines.some((l) => l.label === r.primary),
    );
    assert.ok(
      m.referenceRows.length &&
        m.sources.every((s) => s.url.startsWith("https://")),
    );
    for (const [, tex] of m.equations)
      assert.match(katex.renderToString(tex, { output: "mathml" }), /<math/);
    const metric = calculate(id, convert(id, d, "Metric"));
    close(metric.amount, r.amount);
    close(
      metric.costs.reduce((s, c) => s + c.amount, 0),
      r.costs.reduce((s, c) => s + c.amount, 0),
    );
    const refTotal =
      id === "hourly-rate"
        ? 72000
        : id === "freelance-rate"
          ? 72000 / 0.7
          : r.amount;
    close(
      r.costs.reduce((s, c) => s + c.amount, 0),
      refTotal,
    );
    assert.ok(
      reportText({
        title: id,
        slug: id,
        scope: "scope",
        system: "US",
        inputs: [["Test", "1"]],
        result: r,
      }).includes(r.steps[0]),
    );
  });
test("rounding treats numerical dust and a genuine extra fraction differently", () => {
  assert.equal(wholeUnits(1e-12), 1);
  assert.equal(wholeUnits(7 + Number.EPSILON * 4), 7);
  assert.equal(wholeUnits(7.0000000001), 8);
  assert.equal(wholeUnits(0), 0);
  const d = defaults("tile");
  Object.assign(d.values, {
    length: "2.0000000001",
    width: "1",
    waste: "0",
    box: "1",
  });
  assert.equal(calculate("tile", d).lines[1].value, 3);
  assert.equal(
    calculate("tile", convert("tile", d, "Metric")).lines[1].value,
    3,
  );
});
test("metric editing preserves dimensional rates, volume and fine dimensions", () => {
  const d = defaults("concrete");
  let x = convert("concrete", d, "Metric");
  close(+x.values.yield, 0.6 * 0.028316846592);
  x.rows.sections[0].depth = "11.12345678912345";
  for (let i = 0; i < 30; i++)
    x = convert("concrete", convert("concrete", x, "US"), "Metric");
  close(+x.rows.sections[0].depth, 11.12345678912345);
  const f = convert("flooring", defaults("flooring"), "Metric");
  close(+f.values.price, 3 / 0.09290304);
  close(+f.values.box, 24 * 0.09290304);
});
const run = (
  length: number,
  bearing: number,
  shared = true,
  end = false,
): Data => ({
  length: String(length),
  bearing: String(bearing),
  shared: shared ? "Share preceding end post" : "New end post",
  end: end ? "Close to first post" : "New end post",
});
test("irregular fence with independent segment, shared end, two gates and spare rails/infill", () => {
  const d = defaults("fence");
  Object.assign(d.values, {
    style: "Panels",
    waste: "10",
    spacing: "8",
    section: "8",
    rails: "2",
  });
  d.rows.runs = [run(23, 90, false), run(9, 32), run(8, 180, false)];
  d.rows.gates = [
    { run: "1", at: "3", width: "4" },
    { run: "1", at: "12", width: "3" },
  ];
  // Infill spans 3,5,8 give 3 bays; 9 ft gives 2; last independent run gives 1.
  const r = calculate("fence", d);
  assert.deepEqual(
    r.costs.map((x) => x.quantity),
    [10, 7, 14, 2],
  );
  close(r.amount, 10 * 22 + 7 * 55 + 14 * 8 + 200);
  close(calculate("fence", convert("fence", d, "Metric")).amount, r.amount);
});
test("triangle closure reuses first post; incomplete closure rejected", () => {
  const d = defaults("fence");
  d.rows.runs = [
    run(3, 90, false),
    run(4, 0),
    run(5, 216.86989764584402, true, true),
  ];
  assert.equal(calculate("fence", d).costs[0].quantity, 3);
  d.rows.runs[2].bearing = "210";
  assert.throws(() => calculate("fence", d), /return to the starting point/);
});
test("adjacent gates at endpoints, invalid selections and panel visibility", () => {
  const d = defaults("fence");
  d.rows.runs = [run(8, 90, false)];
  d.rows.gates = [
    { run: "1", at: "0", width: "4" },
    { run: "1", at: "4", width: "4" },
  ];
  d.values.style = "Panels";
  d.values.picket = "";
  d.values.gap = "";
  assert.deepEqual(
    calculate("fence", d).costs.map((x) => x.quantity),
    [3, 0, 0, 2],
  );
  assert.equal(visible("fence", "picketPrice", d.values), false);
  d.rows.gates[1].at = "3.9";
  assert.throws(() => calculate("fence", d), /overlap/);
  d.rows.gates[1].run = "2";
  assert.throws(() => calculate("fence", d), /existing run/);
});
test("clear invalid messages name the field or row, inactive prices do not pollute results", () => {
  const d = defaults("tile");
  d.values.box = "2.5";
  assert.throws(
    () => calculate("tile", d),
    /Tiles per box: enter a whole number/,
  );
  const f = defaults("flooring");
  f.rows.rooms[0].length = "-2";
  assert.throws(
    () => calculate("flooring", f),
    /Room 1.*Length.*greater than zero/,
  );
  const labor = defaults("labor-cost");
  labor.values.multiplier = "";
  assert.equal(calculate("labor-cost", labor).amount, 2335);
  labor.values.overtime = "3";
  assert.throws(() => calculate("labor-cost", labor), /Overtime multiplier/);
});
test("reverse loss, zero denominator, discounted volume pricing and installation only on net area", () => {
  const m = defaults("markup");
  Object.assign(m.values, { mode: "Cost and selling price", selling: "80" });
  assert.equal(calculate("markup", m).lines[3].value, -25);
  m.values.selling = "0";
  assert.equal(calculate("markup", m).lines[3].value, null);
  const f = defaults("flooring");
  Object.assign(f.rows.rooms[0], { length: "10", width: "10" });
  assert.deepEqual(
    calculate("flooring", f).costs.map((x) => x.quantity),
    [120, 100],
  );
});
type Example = [string, Data, Record<string, Data[]>, string, number];
const examples: Example[] = [
  [
    "drywall",
    { length: "12", width: "10", height: "8", ceiling: "No" },
    { openings: [{ name: "Door", width: "3", height: "7", qty: "1" }] },
    "Material cost",
    192,
  ],
  [
    "fence",
    { postPrice: "18", railPrice: "9", picketPrice: "0" },
    {},
    "Material cost",
    234,
  ],
  [
    "tile",
    { length: "12", width: "10", box: "12", price: "24" },
    {},
    "Material cost",
    264,
  ],
  [
    "flooring",
    { box: "20" },
    {
      rooms: [
        { name: "Bedroom", length: "12", width: "10" },
        { name: "Hall", length: "10", width: "8" },
      ],
    },
    "Estimated total",
    1060,
  ],
  [
    "decking",
    {
      length: "12",
      width: "8",
      boardL: "12",
      gap: "0.25",
      waste: "0",
      price: "20",
    },
    {},
    "Material cost",
    340,
  ],
  [
    "concrete",
    { waste: "0", yield: "0.5" },
    {
      sections: [
        {
          shape: "Rectangular slab",
          length: "10",
          width: "12",
          depth: "6",
          qty: "1",
        },
      ],
    },
    "Estimated cost",
    720,
  ],
  [
    "roofing",
    { waste: "0", coverage: "32" },
    { sections: [{ length: "30", width: "20", pitch: "6", overhang: "0" }] },
    "Bundles with waste",
    21,
  ],
  [
    "paint",
    { length: "12", width: "10", height: "8", coverage: "320" },
    { openings: [{ name: "Windows", width: "4", height: "4", qty: "2" }] },
    "Estimated paint cost",
    80,
  ],
  [
    "carpet",
    { length: "10", width: "18", waste: "0" },
    {},
    "Material cost",
    648,
  ],
  [
    "material-cost",
    { shipping: "25" },
    {
      items: [
        { name: "Boards", qty: "20", unit: "board", price: "8", waste: "10" },
        { name: "Screws", qty: "4", unit: "box", price: "12", waste: "0" },
      ],
    },
    "Total material cost",
    249,
  ],
  ["markup", { cost: "80", markup: "25" }, {}, "Selling price", 100],
  [
    "profit-margin",
    { revenue: "1000", cost: "750", margin: "40" },
    {},
    "Required selling price",
    1250,
  ],
  [
    "labor-cost",
    { hours: "8", employer: "0", benefits: "0", overhead: "0" },
    {},
    "Direct wages",
    400,
  ],
  ["hourly-rate", {}, {}, "Required hourly rate", 50],
  [
    "freelance-rate",
    { income: "48000", hours: "25", profit: "0", tax: "0" },
    {},
    "Minimum hourly rate",
    50,
  ],
  [
    "project-cost",
    {
      materials: "2400",
      labor: "1600",
      equipment: "500",
      subs: "300",
      transport: "200",
      overhead: "0",
      contingency: "0",
    },
    {},
    "Suggested selling price",
    6000,
  ],
];
for (const [id, values, groups, label, expected] of examples)
  test(id + " published worked example", () => {
    const d = defaults(id);
    Object.assign(d.values, values);
    Object.assign(d.rows, groups);
    const line = calculate(id, d).lines.find((l) => l.label === label);
    assert.ok(line && line.value !== null);
    close(line.value, expected);
  });
