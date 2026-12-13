import test from "node:test";
import assert from "node:assert/strict";
import { calculate, formatResult, type Data } from "../lib/calculators";
import { close, inputs, line } from "./helpers";

const FT2 = 0.09290304,
  FT3 = 0.028316846592,
  FT3_GAL = 1728 / 231;
const GROSS = "Added shapes only (ignore Subtract rows)";

test("square-footage totals default area and unit equivalents", () => {
  const d = inputs("square-footage");
  close(line("square-footage", d, "Total area"), 200);
  close(line("square-footage", d, "Square yards"), 200 / 9);
  close(line("square-footage", d, "Square meters"), 200 * FT2);
  close(line("square-footage", d, "Acres"), 200 / 43560);
  const m = inputs("square-footage", {}, {}, "Metric");
  close(line("square-footage", m, "Total area"), 200 * FT2);
  close(line("square-footage", m, "Square feet"), 200);
});

test("square-footage covers circle, triangle, repeats and subtraction", () => {
  const rows: Record<string, string>[] = [
    {},
    { shape: "Triangle", length: "6", width: "4", qty: "2" },
    { shape: "Circle", diameter: "2", effect: "Subtract" },
  ];
  const d = inputs("square-footage", {}, { areas: rows });
  close(line("square-footage", d, "Total area"), 200 + 24 - Math.PI);
  close(line("square-footage", d, "Subtracted area"), Math.PI);
  const gross = inputs("square-footage", { basis: GROSS }, { areas: rows });
  close(line("square-footage", gross, "Total area"), 224);
  const small = inputs("square-footage", {}, {
    areas: [{}, { effect: "Subtract", width: "9.99" }],
  });
  close(line("square-footage", small, "Total area"), 20 * 0.01, 1e-9);
});

test("square-footage rejects subtraction that removes everything", () => {
  const equal = inputs("square-footage", {}, {
    areas: [{}, { effect: "Subtract" }],
  });
  assert.throws(() => calculate("square-footage", equal), /subtracted area/);
  const more = inputs("square-footage", {}, {
    areas: [{}, { effect: "Subtract", width: "11" }],
  });
  assert.throws(() => calculate("square-footage", more), /subtracted area/);
  const none = inputs("square-footage", { basis: GROSS }, {
    areas: [{ effect: "Subtract" }],
  });
  assert.throws(() => calculate("square-footage", none), /at least one shape/);
});

test("cubic-feet box defaults and conversions", () => {
  const d = inputs("cubic-feet");
  close(line("cubic-feet", d, "Cubic feet"), 120);
  close(line("cubic-feet", d, "Cubic yards"), 120 / 27);
  close(line("cubic-feet", d, "Cubic meters"), 120 * FT3);
  close(line("cubic-feet", d, "Liters"), 120 * FT3 * 1000);
  close(line("cubic-feet", d, "US gallons"), 120 * FT3_GAL);
  const m = inputs("cubic-feet", {}, {}, "Metric");
  close(line("cubic-feet", m, "Volume"), 120 * FT3);
  close(line("cubic-feet", m, "Cubic feet"), 120);
});

test("cubic-feet handles round solids, repeats and fill level", () => {
  const rows = (shape: string, extra = {}) => ({
    items: [{ shape, diameter: "2", height: "3", ...extra }],
  });
  close(line("cubic-feet", inputs("cubic-feet", {}, rows("Cylinder")), "Cubic feet"), 3 * Math.PI);
  close(line("cubic-feet", inputs("cubic-feet", {}, rows("Cone")), "Cubic feet"), Math.PI);
  close(line("cubic-feet", inputs("cubic-feet", {}, rows("Sphere")), "Cubic feet"), (4 / 3) * Math.PI);
  const mixed = inputs("cubic-feet", { fill: "50" }, {
    items: [
      { length: "2", width: "2", height: "2", qty: "2" },
      { shape: "Cylinder", diameter: "2", height: "3" },
    ],
  });
  close(line("cubic-feet", mixed, "Cubic feet"), (16 + 3 * Math.PI) / 2);
  close(line("cubic-feet", mixed, "Full capacity"), 16 + 3 * Math.PI);
  close(line("cubic-feet", inputs("cubic-feet", { fill: "0.001" }), "Cubic feet"), 0.0012);
});

test("cubic-feet rejects impossible fill levels", () => {
  assert.throws(() => calculate("cubic-feet", inputs("cubic-feet", { fill: "0" })), /fill/i);
  assert.throws(() => calculate("cubic-feet", inputs("cubic-feet", { fill: "100.5" })), /maximum is 100/);
});

test("cubic-yards prices default order and delivery", () => {
  const d = inputs("cubic-yards");
  close(line("cubic-yards", d, "Cubic feet before allowance"), 200 * (4 / 12));
  close(line("cubic-yards", d, "Cubic feet to order"), 70);
  close(line("cubic-yards", d, "Cubic yards to order"), 70 / 27);
  close(line("cubic-yards", d, "Cubic meters to order"), 70 * FT3);
  close(line("cubic-yards", d, "Loads required"), 1);
  close(line("cubic-yards", d, "Estimated total"), (70 / 27) * 45);
});

test("cubic-yards metric run gives the same loads and amount", () => {
  const values = { deliveryLoad: "25", capacity: "2" };
  const us = inputs("cubic-yards", values),
    m = inputs("cubic-yards", values, {}, "Metric");
  close(line("cubic-yards", us, "Loads required"), 2);
  close(line("cubic-yards", m, "Loads required"), 2);
  close(line("cubic-yards", m, "Estimated total"), (70 / 27) * 45 + 50);
  close(line("cubic-yards", m, "Estimated total"), line("cubic-yards", us, "Estimated total"));
  close(line("cubic-yards", m, "Cubic meters to order"), 70 * FT3);
});

test("cubic-yards rounds loads up only past a full load", () => {
  const rows = { areas: [{ length: "18", width: "9", depth: "6" }] };
  const run = (capacity: string) =>
    inputs("cubic-yards", { waste: "0", capacity, deliveryLoad: "25" }, rows);
  close(line("cubic-yards", run("3"), "Cubic yards to order"), 3);
  close(line("cubic-yards", run("3"), "Loads required"), 1);
  close(line("cubic-yards", run("3"), "Estimated total"), 135 + 25);
  close(line("cubic-yards", run("2.9999"), "Loads required"), 2);
  close(line("cubic-yards", run("2.9999"), "Estimated total"), 135 + 50);
});

test("cubic-yards adds several shapes and rejects bad input", () => {
  const rows: Record<string, Record<string, string>[]> = {
    areas: [{}, { shape: "Circle", diameter: "10", depth: "6", qty: "2" }],
  };
  const d = inputs("cubic-yards", { waste: "10" }, rows);
  const ft3 = 200 / 3 + 2 * Math.PI * 25 * 0.5;
  close(line("cubic-yards", d, "Cubic feet to order"), ft3 * 1.1);
  close(line("cubic-yards", d, "Material cost"), ((ft3 * 1.1) / 27) * 45);
  assert.throws(() => calculate("cubic-yards", inputs("cubic-yards", { capacity: "0" })), /greater than zero/);
  assert.throws(() => calculate("cubic-yards", inputs("cubic-yards", {}, { areas: [] })), /Add at least one/);
});

test("linear-feet adds pieces and counts stock boards", () => {
  const d = inputs("linear-feet");
  close(line("linear-feet", d, "Linear feet"), 60);
  close(line("linear-feet", d, "Linear meters"), 60 * 0.3048);
  close(line("linear-feet", d, "Linear yards"), 20);
  close(line("linear-feet", d, "Stock pieces to buy"), 8);
  close(line("linear-feet", d, "Length purchased"), 64);
  close(line("linear-feet", d, "Estimated total"), 80);
  const m = inputs("linear-feet", {}, {}, "Metric");
  close(line("linear-feet", m, "Linear meters"), 60 * 0.3048);
  close(line("linear-feet", m, "Linear feet"), 60);
  close(line("linear-feet", m, "Estimated total"), 80);
});

test("linear-feet rounds up only past a whole stock piece", () => {
  const exact = inputs("linear-feet", { waste: "0" }, { pieces: [{ length: "8", qty: "8" }] });
  close(line("linear-feet", exact, "Stock pieces to buy"), 8);
  const over = inputs("linear-feet", { waste: "0" }, { pieces: [{ length: "8.01", qty: "8" }] });
  close(line("linear-feet", over, "Stock pieces to buy"), 9);
});

test("linear-feet converts between area and length", () => {
  const toLinear = inputs("linear-feet", { mode: "Square feet to linear feet" });
  close(line("linear-feet", toLinear, "Linear feet"), 200 / (5.5 / 12));
  close(line("linear-feet", toLinear, "Square feet covered"), 200);
  close(line("linear-feet", toLinear, "Stock pieces to buy"), 58);
  const toArea = inputs("linear-feet", { mode: "Linear feet to square feet", strip: "6" });
  close(line("linear-feet", toArea, "Square feet covered"), 50);
  close(line("linear-feet", toArea, "Linear feet"), 100);
  const metric = inputs("linear-feet", { mode: "Linear feet to square feet", strip: "6" }, {}, "Metric");
  close(line("linear-feet", metric, "Square feet covered"), 50);
});

test("linear-feet validates only the fields the mode uses", () => {
  const bad = { mode: "Square feet to linear feet", strip: "0" };
  assert.throws(() => calculate("linear-feet", inputs("linear-feet", bad)), /greater than zero/);
  assert.doesNotThrow(() => calculate("linear-feet", inputs("linear-feet", { strip: "0" })));
  assert.throws(() => calculate("linear-feet", inputs("linear-feet", {}, { pieces: [] })), /Add at least one/);
});

test("feet-and-inches adds two measurements", () => {
  const d = inputs("feet-and-inches");
  const r = calculate("feet-and-inches", d);
  assert.equal(r.primary, "Feet and inches (nearest 1/16)");
  assert.equal(formatResult(r.lines[0]), "7 ft 9 3/4 in");
  close(line("feet-and-inches", d, "Total inches"), 93.75);
  close(line("feet-and-inches", d, "Decimal feet"), 7.8125);
  close(line("feet-and-inches", d, "Whole feet"), 7);
  close(line("feet-and-inches", d, "Remaining whole inches"), 9);
  close(line("feet-and-inches", d, "Fraction of an inch"), 0.75);
  close(line("feet-and-inches", d, "Millimeters"), 2381.25);
  close(line("feet-and-inches", d, "Meters"), 2.38125);
  assert.ok(r.steps.some((s) => s.includes("7 ft 9 3/4 in")));
  const m = inputs("feet-and-inches", {}, {}, "Metric");
  close(line("feet-and-inches", m, "Total inches"), 93.75);
});

test("feet-and-inches rounds to the nearest sixteenth", () => {
  const half = inputs("feet-and-inches", {
    op: "Divide by a number", ftA: "0", inA: "0", fracA: "1/16", factor: "2",
  });
  close(line("feet-and-inches", half, "Total inches"), 0.03125);
  close(line("feet-and-inches", half, "Millimeters"), 0.79375);
  assert.equal(formatResult(calculate("feet-and-inches", half).lines[0]), "1/16 in");
  const third = inputs("feet-and-inches", {
    op: "Divide by a number", ftA: "0", inA: "0", fracA: "1/16", factor: "3",
  });
  close(line("feet-and-inches", third, "Total inches"), 1 / 48);
  assert.ok(calculate("feet-and-inches", third).steps.some((s) => s.endsWith("= 0 in.")));
  const decimal = inputs("feet-and-inches", {
    op: "Add", ftA: "0", inA: "11.9999", fracA: "15/16", ftB: "0", inB: "0", fracB: "0",
  });
  close(line("feet-and-inches", decimal, "Total inches"), 12.9374);
});

test("feet-and-inches multiplies, subtracts and takes ratios", () => {
  const mul = inputs("feet-and-inches", { op: "Multiply by a number" });
  close(line("feet-and-inches", mul, "Total inches"), 127);
  assert.ok(calculate("feet-and-inches", mul).steps.some((s) => s.includes("10 ft 7 in")));
  const neg = inputs("feet-and-inches", {
    op: "Subtract", ftA: "2", inA: "0", fracA: "0", ftB: "5", inB: "0", fracB: "0",
  });
  close(line("feet-and-inches", neg, "Total inches"), -36);
  close(line("feet-and-inches", neg, "Whole feet"), 3);
  assert.ok(calculate("feet-and-inches", neg).steps.some((s) => s.includes("-3 ft")));
  const ratio = inputs("feet-and-inches", {
    op: "Divide A by B (ratio)", ftA: "8", inA: "0", fracA: "0", ftB: "1", inB: "4", fracB: "0",
  });
  close(line("feet-and-inches", ratio, "Ratio (A ÷ B)"), 6);
  close(line("feet-and-inches", ratio, "Whole pieces of B in A"), 6);
});

test("feet-and-inches converts a single total-inches value and ignores unused fields", () => {
  const d = inputs("feet-and-inches", { op: "Convert one measurement", ftA: "0", inA: "68.25", fracA: "0", ftB: "", factor: "" });
  assert.equal(formatResult(calculate("feet-and-inches", d).lines[0]), "5 ft 8 1/4 in");
  close(line("feet-and-inches", d, "Millimeters"), 1733.55);
});

test("feet-and-inches rejects zero divisors and negative inches", () => {
  const zero = inputs("feet-and-inches", {
    op: "Divide A by B (ratio)", ftB: "0", inB: "0", fracB: "0",
  });
  assert.throws(() => calculate("feet-and-inches", zero), /longer than zero/);
  assert.throws(() => calculate("feet-and-inches", inputs("feet-and-inches", { inA: "-1" })), /minimum is 0/);
  assert.throws(
    () => calculate("feet-and-inches", inputs("feet-and-inches", { op: "Divide by a number", factor: "0" })),
    /greater than zero/,
  );
  assert.throws(() => calculate("feet-and-inches", inputs("feet-and-inches", { fracA: "1/3" })), /select a listed/);
});

test("board-foot prices default boards with allowance", () => {
  const d = inputs("board-foot");
  close(line("board-foot", d, "Board feet before allowance"), 80);
  close(line("board-foot", d, "Board feet to buy"), 88);
  close(line("board-foot", d, "Cubic feet to buy"), 88 / 12);
  close(line("board-foot", d, "Cubic meters to buy"), (88 / 12) * FT3);
  close(line("board-foot", d, "Estimated total"), 352);
  const m = inputs("board-foot", {}, {}, "Metric");
  close(line("board-foot", m, "Board feet to buy"), 88);
  close(line("board-foot", m, "Estimated total"), 352);
});

test("board-foot is exactly one at 1 in × 12 in × 1 ft and sums rows", () => {
  const one = inputs("board-foot", { waste: "0" }, {
    boards: [{ thickness: "1", width: "12", length: "1", qty: "1" }],
  });
  close(line("board-foot", one, "Board feet to buy"), 1);
  close(line("board-foot", one, "Estimated total"), 4);
  const two = inputs("board-foot", { waste: "0" }, {
    boards: [{}, { thickness: "1", width: "6", length: "8", qty: "4" }],
  });
  close(line("board-foot", two, "Board feet to buy"), 96);
  close(line("board-foot", two, "Boards"), 14);
  close(line("board-foot", two, "Estimated total"), 384);
});

test("board-foot rejects empty quantities and sizes", () => {
  assert.throws(() => calculate("board-foot", inputs("board-foot", {}, { boards: [{ qty: "0" }] })), /minimum is 1/);
  assert.throws(() => calculate("board-foot", inputs("board-foot", {}, { boards: [{ thickness: "0" }] })), /greater than zero/);
});

test("pool-volume fills a default rectangle", () => {
  const d = inputs("pool-volume");
  const ft3 = 24 * 16 * 4.75;
  close(line("pool-volume", d, "Cubic feet"), ft3);
  close(line("pool-volume", d, "US gallons"), ft3 * FT3_GAL);
  close(line("pool-volume", d, "Liters"), ft3 * FT3 * 1000);
  close(line("pool-volume", d, "Cubic meters"), ft3 * FT3);
  close(line("pool-volume", d, "Average depth"), 4.75);
  close(line("pool-volume", d, "Fill time"), (ft3 * FT3_GAL) / 10 / 60);
  close(line("pool-volume", d, "Estimated total"), ((ft3 * FT3_GAL) / 1000) * 5);
});

test("pool-volume metric run matches the US amount", () => {
  const us = inputs("pool-volume"),
    m = inputs("pool-volume", {}, {}, "Metric");
  close(line("pool-volume", m, "Estimated total"), line("pool-volume", us, "Estimated total"));
  close(line("pool-volume", m, "US gallons"), line("pool-volume", us, "US gallons"));
  close(line("pool-volume", m, "Fill time"), line("pool-volume", us, "Fill time"));
  close(line("pool-volume", m, "Average depth"), 4.75 * 0.3048);
});

test("pool-volume handles oval and round pools", () => {
  const round = inputs("pool-volume", { shape: "Round", diameter: "10", shallow: "5", deep: "5" });
  close(line("pool-volume", round, "Cubic feet"), Math.PI * 25 * 5);
  close(line("pool-volume", round, "Surface area"), Math.PI * 25);
  const oval = inputs("pool-volume", {
    shape: "Oval", length: "20", width: "10", shallow: "3", deep: "5",
  });
  close(line("pool-volume", oval, "Cubic feet"), (Math.PI / 4) * 200 * 4);
});

test("pool-volume validates only the fields the shape uses", () => {
  assert.doesNotThrow(() => calculate("pool-volume", inputs("pool-volume", { diameter: "0" })));
  assert.throws(
    () => calculate("pool-volume", inputs("pool-volume", { shape: "Round", diameter: "0" })),
    /greater than zero/,
  );
  assert.throws(() => calculate("pool-volume", inputs("pool-volume", { flow: "0" })), /greater than zero/);
});

test("roof-pitch converts 6:12 rise and run", () => {
  const d = inputs("roof-pitch");
  close(line("roof-pitch", d, "Pitch (rise per 12)"), 6);
  close(line("roof-pitch", d, "Roof angle"), (Math.atan(0.5) * 180) / Math.PI);
  close(line("roof-pitch", d, "Slope percent"), 50);
  close(line("roof-pitch", d, "Slope factor"), Math.sqrt(1.25));
  close(line("roof-pitch", d, "Total rise"), 6);
  close(line("roof-pitch", d, "Rafter length"), 12 * Math.sqrt(1.25));
});

test("roof-pitch metric inputs give the same pitch and scaled lengths", () => {
  const m = inputs("roof-pitch", {}, {}, "Metric");
  close(line("roof-pitch", m, "Pitch (rise per 12)"), 6);
  close(line("roof-pitch", m, "Roof angle"), (Math.atan(0.5) * 180) / Math.PI);
  close(line("roof-pitch", m, "Total rise"), 6 * 0.3048);
  close(line("roof-pitch", m, "Rafter length"), 12 * Math.sqrt(1.25) * 0.3048);
});

test("roof-pitch accepts pitch and angle modes", () => {
  const pitch = inputs("roof-pitch", { mode: "Pitch (rise per 12)", pitch: "4" });
  close(line("roof-pitch", pitch, "Roof angle"), (Math.atan(1 / 3) * 180) / Math.PI);
  close(line("roof-pitch", pitch, "Slope percent"), 100 / 3);
  const angle = inputs("roof-pitch", { mode: "Angle", angle: "45" });
  close(line("roof-pitch", angle, "Pitch (rise per 12)"), 12);
  close(line("roof-pitch", angle, "Slope factor"), Math.SQRT2);
  const thirty = inputs("roof-pitch", { mode: "Angle", angle: "30" });
  close(line("roof-pitch", thirty, "Pitch (rise per 12)"), 12 * Math.tan(Math.PI / 6));
});

test("roof-pitch enforces the angle range", () => {
  const angle = (a: string) => inputs("roof-pitch", { mode: "Angle", angle: a });
  assert.doesNotThrow(() => calculate("roof-pitch", angle("89.99")));
  assert.throws(() => calculate("roof-pitch", angle("90")), /maximum is 89.99/);
  assert.throws(() => calculate("roof-pitch", angle("-1")), /minimum is 0/);
  assert.throws(() => calculate("roof-pitch", inputs("roof-pitch", { run: "0" })), /greater than zero/);
});

test("flat roof geometry agrees in all three input modes", () => {
  const variants: Data[] = [
    { mode: "Angle", angle: "0" },
    { mode: "Pitch (rise per 12)", pitch: "0" },
    { mode: "Rise and run", rise: "0" },
  ];
  for (const data of variants) {
    const d = inputs("roof-pitch", data);
    close(line("roof-pitch", d, "Slope factor"), 1);
    close(line("roof-pitch", d, "Total rise"), 0);
    close(line("roof-pitch", d, "Rafter length"), 12);
  }
});

test("dimensioned limits follow the units shown in grouped fields", () => {
  const atMinimum = inputs("square-footage", {}, { areas: [{ length: "1e-9" }] }, "Metric");
  close(line("square-footage", atMinimum, "Square feet"), 1e-8);
  const aboveMaximum = inputs("square-footage", {}, { areas: [{ length: "1.1e12" }] }, "Metric");
  assert.throws(() => calculate("square-footage", aboveMaximum), /maximum is/);
});

test("result formatting distinguishes a tiny measured value from zero", () => {
  assert.equal(formatResult({ label: "Area", value: 0.0002, unit: "m²" }), "0.0002 m²");
  assert.equal(formatResult({ label: "Area", value: 0.000001, unit: "m²" }), "1.000e-6 m²");
  assert.equal(formatResult({ label: "Area", value: 0, unit: "m²" }), "0 m²");
});

test("pipe-volume holds water in a 4 in pipe 100 ft long", () => {
  const d = inputs("pipe-volume");
  const ft3 = (Math.PI * 100) / 36;
  close(line("pipe-volume", d, "Cubic feet"), ft3);
  close(line("pipe-volume", d, "US gallons"), ft3 * FT3_GAL);
  close(line("pipe-volume", d, "Liters"), ft3 * FT3 * 1000);
  close(line("pipe-volume", d, "Cubic meters"), ft3 * FT3);
  close(line("pipe-volume", d, "Weight of contents (lb)"), ft3 * 62.43);
  close(line("pipe-volume", d, "Weight of contents (kg)"), ft3 * 62.43 * 0.45359237);
  const m = inputs("pipe-volume", {}, {}, "Metric");
  close(line("pipe-volume", m, "Cubic feet"), ft3);
  close(line("pipe-volume", m, "Pipe volume"), ft3 * FT3_GAL * 3.785411784);
  close(line("pipe-volume", m, "Weight of contents (kg)"), ft3 * 62.43 * 0.45359237);
});

test("pipe-volume derives the bore from outside diameter and wall", () => {
  const od = { basis: "Outside diameter and wall", diameter: "4.5", wall: "0.25" };
  const d = inputs("pipe-volume", {}, { pipes: [od] });
  close(line("pipe-volume", d, "Cubic feet"), (Math.PI * 100) / 36);
  const two = inputs("pipe-volume", {}, { pipes: [{}, { ...od, qty: "2", length: "50" }] });
  close(line("pipe-volume", two, "Cubic feet"), (Math.PI * 200) / 36);
  const heavy = inputs("pipe-volume", { density: "70" });
  close(line("pipe-volume", heavy, "Weight of contents (lb)"), ((Math.PI * 100) / 36) * 70);
});

test("pipe-volume requires the outside diameter to exceed twice the wall", () => {
  const run = (wall: string) =>
    inputs("pipe-volume", {}, {
      pipes: [{ basis: "Outside diameter and wall", diameter: "1", wall }],
    });
  assert.doesNotThrow(() => calculate("pipe-volume", run("0.4999")));
  assert.throws(() => calculate("pipe-volume", run("0.5")), /larger than twice/);
  assert.doesNotThrow(() => calculate("pipe-volume", inputs("pipe-volume", {}, { pipes: [{ wall: "0" }] })));
});

test("cost-per-square-foot divides the default budget by area", () => {
  const d = inputs("cost-per-square-foot");
  close(line("cost-per-square-foot", d, "Cost per square foot"), 150);
  close(line("cost-per-square-foot", d, "Cost per square meter"), 150 / FT2);
  close(line("cost-per-square-foot", d, "Estimated total"), 180000);
  const r = calculate("cost-per-square-foot", d);
  close(r.costs.reduce((s, c) => s + c.amount, 0), 180000);
  const m = inputs("cost-per-square-foot", {}, {}, "Metric");
  close(line("cost-per-square-foot", m, "Estimated total"), 180000);
  close(line("cost-per-square-foot", m, "Cost per square foot"), 150);
  close(line("cost-per-square-foot", m, "Project area"), 1200 * FT2);
});

test("cost-per-square-foot applies contingency in both modes", () => {
  const find = inputs("cost-per-square-foot", { contingency: "10" });
  close(line("cost-per-square-foot", find, "Estimated total"), 198000);
  close(line("cost-per-square-foot", find, "Cost per square foot"), 165);
  close(line("cost-per-square-foot", find, "Contingency"), 18000);
  const total = inputs("cost-per-square-foot", {
    mode: "Find total cost from a cost per area", rate: "200", area: "1000", contingency: "5",
  });
  const r = calculate("cost-per-square-foot", total);
  close(r.amount, 210000);
  close(r.costs.reduce((s, c) => s + c.amount, 0), 210000);
  close(line("cost-per-square-foot", total, "Cost per square foot"), 210);
  const metric = inputs("cost-per-square-foot", {
    mode: "Find total cost from a cost per area", rate: "200", area: "1000", contingency: "5",
  }, {}, "Metric");
  close(calculate("cost-per-square-foot", metric).amount, 210000);
});

test("cost-per-square-foot rejects empty budgets and bad ranges", () => {
  const zero = inputs("cost-per-square-foot", { materials: "0", labor: "0", other: "0" });
  assert.throws(() => calculate("cost-per-square-foot", zero), /at least one cost/);
  assert.throws(() => calculate("cost-per-square-foot", inputs("cost-per-square-foot", { contingency: "100.1" })), /maximum is 100/);
  assert.throws(() => calculate("cost-per-square-foot", inputs("cost-per-square-foot", { area: "0" })), /greater than zero/);
});
