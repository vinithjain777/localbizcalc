import test from "node:test";
import assert from "node:assert/strict";
import { calculate, defaults } from "../lib/calculators";
import { close, inputs, line } from "./helpers";

const total = (id: string, i = defaults(id)) => calculate(id, i).amount;

test("gravel known values, shapes and pricing methods", () => {
  const d = defaults("gravel");
  close(line("gravel", d, "Cubic feet"), 55);
  close(line("gravel", d, "Cubic yards"), 55 / 27);
  close(line("gravel", d, "Weight (US tons)"), 2.75);
  close(total("gravel"), 96.25);
  // Circle 10 ft across, 6 in deep, priced per cubic yard with delivery.
  const circle = inputs(
    "gravel",
    { basis: "Per cubic yard", delivery: "25" },
    { areas: [{ shape: "Circle", diameter: "10", depth: "6" }] },
  );
  const ft3 = Math.PI * 25 * 0.5 * 1.1;
  close(total("gravel", circle), (ft3 / 27) * 48 + 25);
  // Triangle and two identical areas.
  const tri = inputs("gravel", {}, {
    areas: [{ shape: "Triangle", length: "10", width: "6", depth: "3", qty: "2" }],
  });
  close(line("gravel", tri, "Cubic feet"), 30 * 0.25 * 2 * 1.1);
  const metric = inputs("gravel", {}, {}, "Metric");
  close(total("gravel", metric), 96.25);
  assert.throws(() => calculate("gravel", { ...d, rows: { areas: [] } }));
});

test("sand, topsoil, river rock, landscape rock and asphalt defaults", () => {
  close(total("sand"), (200 * (2 / 12) * 1.1 * 100) / 2000 * 30);
  close(total("sand"), 55);
  close(line("topsoil", defaults("topsoil"), "Cubic yards"), 76.66666666666667 / 27);
  close(total("topsoil"), (200 * (4 / 12) * 1.15) / 27 * 35);
  close(line("topsoil", defaults("topsoil"), "Weight (US tons)"), 2.875);
  close(total("river-rock"), 157.5);
  close(total("landscape-rock"), 166.25);
  close(line("asphalt", defaults("asphalt"), "Weight (US tons)"), 2.5375);
  close(total("asphalt"), 304.5);
});

test("asphalt weight scales with thickness and density", () => {
  const thick = inputs("asphalt", { density: "140", waste: "0" }, {
    areas: [{ depth: "3" }],
  });
  close(line("asphalt", thick, "Weight (US tons)"), (200 * 0.25 * 140) / 2000);
  // 1,000 ft² at 2 in and 145 lb/ft³ matches the published reference row.
  const row = inputs("asphalt", { waste: "0" }, {
    areas: [{ length: "100", width: "10", depth: "2" }],
  });
  close(line("asphalt", row, "Weight (US tons)"), 12.083333333333334, 1e-9);
});

test("mulch compares bulk and bagged pricing and rounds bags up", () => {
  const d = defaults("mulch");
  close(total("mulch"), (52.5 / 27) * 38);
  const bagged = inputs("mulch", { basis: "Per bag" });
  assert.equal(line("mulch", bagged, "Bags required"), 27);
  close(total("mulch", bagged), 27 * 4.5);
  // Exactly 25 bags: 50 ft³ / 2 ft³ with no allowance stays at 25.
  const exact = inputs("mulch", { basis: "Per bag", waste: "0" });
  assert.equal(line("mulch", exact, "Bags required"), 25);
  close(total("mulch", inputs("mulch", { basis: "Per bag" }, {}, "Metric")), 27 * 4.5);
  assert.equal(calculate("mulch", d).lines.some((l) => l.label.startsWith("Weight")), false);
});

test("concrete slab combines concrete, bags and sub-base", () => {
  const d = defaults("concrete-slab");
  const concrete = (200 * (4 / 12) * 1.1) / 27;
  close(line("concrete-slab", d, "Cubic yards"), concrete);
  assert.equal(line("concrete-slab", d, "Bags required"), 123);
  close(total("concrete-slab"), concrete * 150 + concrete * 48);
  close(total("concrete-slab"), 537.7777777777778);
  const noBase = inputs("concrete-slab", { base: "No" });
  close(total("concrete-slab", noBase), concrete * 150);
  const bagged = inputs("concrete-slab", { supply: "Bagged mix (per bag)", base: "No", delivery: "30" });
  close(total("concrete-slab", bagged), 123 * 6 + 30);
  close(total("concrete-slab", inputs("concrete-slab", {}, {}, "Metric")), 537.7777777777778);
  assert.throws(() => calculate("concrete-slab", inputs("concrete-slab", { yield: "0" })));
});

test("concrete slab prices independently measured slab and sub-base plus delivery", () => {
  // 10 × 9 ft, 6 in concrete: 45 ft³. A 2 in base is 15 ft³.
  // At 0% allowance, $108/yd³ concrete, $54/yd³ base and $25 delivery:
  // $180 + $30 + $25 = $235. These amounts use exact whole-dollar rates.
  const d = inputs("concrete-slab", { waste: "0", baseDepth: "2", yardPrice: "108", basePrice: "54", delivery: "25" }, {
    areas: [{ length: "10", width: "9", depth: "6" }],
  });
  close(line("concrete-slab", d, "Cubic feet"), 45);
  close(line("concrete-slab", d, "Sub-base gravel"), 15 / 27);
  close(total("concrete-slab", d), 235);
  const metric = inputs("concrete-slab", { waste: "0", baseDepth: "2", yardPrice: "108", basePrice: "54", delivery: "25" }, {
    areas: [{ length: "10", width: "9", depth: "6" }],
  }, "Metric");
  close(total("concrete-slab", metric), 235);
});

test("cement splits the dry volume by ratio and rounds bags up", () => {
  const dry = 200 * (4 / 12) * 1.1 * 1.54;
  const d = defaults("cement");
  close(line("cement", d, "Dry volume of materials"), dry);
  close(line("cement", d, "Cement volume", ), dry / 7);
  assert.equal(line("cement", d, "Cement bags"), 17);
  close(line("cement", d, "Sand volume"), ((dry * 2) / 7) / 27);
  close(total("cement"), 17 * 12 + (((dry * 2) / 7) / 27) * 40 + (((dry * 4) / 7) / 27) * 45);
  close(total("cement"), 359.3580246913580);
  // A 1:3:6 mix lowers the cement share to one tenth of the dry volume.
  const lean = inputs("cement", { sandPart: "3", aggPart: "6" });
  close(line("cement", lean, "Cement volume"), dry / 10);
  close(total("cement", inputs("cement", {}, {}, "Metric")), 359.358024691358);
  assert.throws(() => calculate("cement", inputs("cement", { cementPart: "0" })));
});
