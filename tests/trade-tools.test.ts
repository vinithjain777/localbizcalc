import test from "node:test";
import assert from "node:assert/strict";
import { calculate, convert, visible } from "../lib/calculators";
import { chartById } from "../lib/charts";
import { inputs, close, line } from "./helpers";
import { industryTools, industries } from "../lib/industries";
import { tradeCalculators } from "../lib/extras/packs/trade-tools";
import { workshop } from "../lib/charts/workshop";
import { findTool } from "../lib/registry";

test("annual income distinguishes hours, paycheck frequencies and one-time earnings", () => {
  const id = "gross-annual-income";
  const hourly = inputs(id, { bonus: "1600" });
  close(calculate(id, hourly).amount, 51600);
  close(line(id, hourly, "Monthly average"), 4300);
  for (const [basis, amount] of [
    ["Weekly", 104000],
    ["Every two weeks", 52000],
    ["Twice a month", 48000],
    ["Monthly", 24000],
    ["Annual", 2000],
  ] as const) {
    const pay = inputs(id, { basis, hours: "", other: "100" });
    close(calculate(id, pay).amount, amount + 100);
    assert.equal(visible(id, "hours", pay.values), false);
  }
  assert.throws(() => calculate(id, inputs(id, { weeks: "53" })));
});
test("dilution distinguishes added water from total parts and preserves US fluid ounces", () => {
  const id = "dilution-ratio",
    d = inputs(id);
  close(calculate(id, d).amount, 2);
  close(line(id, d, "Water volume"), 30);
  close(calculate(id, convert(id, d, "Metric")).amount, 59.147059125);
  const final = inputs(id, {
    mode: "Product : final mixture",
    ratio: "10",
    volume: "1000",
  });
  close(calculate(id, final).amount, 100);
  close(line(id, final, "Water volume"), 900);
  for (const ratio of ["1", "0.8", "0"])
    assert.throws(() =>
      calculate(id, { ...final, values: { ...final.values, ratio } }),
    );
});
test("shaft at one revolution per second produces 2π watts per newton meter", () => {
  const id = "horsepower",
    d = convert(id, inputs(id, { rpm: "60" }), "Metric");
  d.values.torque = "1";
  close(line(id, d, "Power in watts"), 6.283185307179586);
  close(calculate(id, inputs(id, { rpm: "0" })).amount, 0);
  close(
    calculate(id, inputs(id, { torque: "550", rpm: "9.54929658551372" }))
      .amount,
    1,
  );
});
test("SEER comparison counts cooling output once and handles no savings", () => {
  const id = "seer-savings",
    d = inputs(id, { premium: "720" });
  close(calculate(id, d).amount, 144);
  close(line(id, d, "Energy saved"), 900);
  close(line(id, d, "Simple payback"), 5);
  close(calculate(id, convert(id, d, "Metric")).amount, 144);
  for (const rating of ["12", "10"]) {
    const r = calculate(
      id,
      inputs(id, { premium: "500", newRating: rating, basis: "SEER2" }),
    );
    close(r.amount, rating === "12" ? 0 : -115.2);
    assert.equal(
      r.lines.find((l) => l.label === "Simple payback")?.value,
      null,
    );
  }
  assert.throws(() => calculate(id, inputs(id, { oldRating: "0" })));
});
test("retaining wall rounds each row, caps and waste separately", () => {
  const id = "retaining-wall";
  close(calculate(id, inputs(id)).amount, 567);
  const d = inputs(id, {
    length: "10.1",
    height: "1.1",
    buried: "1",
    capLength: "24",
    site: "100",
    labor: "50",
  });
  close(line(id, d, "Before waste"), 44);
  close(line(id, d, "Blocks to order"), 47);
  close(line(id, d, "Caps to order"), 7);
  close(calculate(id, d).amount, 359);
  close(calculate(id, convert(id, d, "Metric")).amount, 359);
  close(
    calculate(id, inputs(id, { caps: "No", capPrice: "", capLength: "" }))
      .amount,
    504,
  );
  assert.throws(() => calculate(id, inputs(id, { buried: "0.5" })));
  assert.throws(
    () => calculate(id, inputs(id, { length: "1e12", face: "0.000000001" })),
    /too large/,
  );
});
test("supplier references retain nominal designations, stress ranges and units", () => {
  const row = (id: string, first: string, index = 0) =>
    chartById[id].tables[index].rows.find((r) => r[0] === first);
  assert.deepEqual(row("metal-gauge-chart", "16"), [
    "16",
    "0.05082",
    "0.0598",
    "0.0625",
    "0.0635",
  ]);
  assert.equal(row("metal-gauge-chart", "16", 1)?.[2], "1.519");
  assert.deepEqual(row("an-fitting-size-chart", "AN-6"), [
    "AN-6",
    "9/16-18",
    "18",
    "1.411",
  ]);
  assert.deepEqual(row("c-channel-size-chart", "C6 x 8.2"), [
    "C6 x 8.2",
    "8.2",
    "6.000",
    "0.200",
    "1.920",
    "0.343",
  ]);
  assert.equal(row("bolt-grade-chart", "Grade 8")?.at(-1), "150");
  assert.equal(
    row("weld-symbol-chart", "Fillet — other side")?.[1],
    "Triangle above line",
  );
});
test("ten trade resources resolve from industry directories with related tools", () => {
  const hub = new Set(
    Object.values(industries)
      .flatMap(industryTools)
      .map((t) => t.slug),
  );
  const ids = [
    ...tradeCalculators.map((c) => c.id + "-calculator"),
    ...workshop.map((c) => c.id),
  ];
  assert.equal(new Set(ids).size, 10);
  for (const id of ids) {
    assert.ok(hub.has(id), id);
    assert.ok(findTool(id)!.related.length >= 2, id);
  }
});
