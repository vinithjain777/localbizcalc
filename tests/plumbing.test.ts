import test from "node:test";
import assert from "node:assert/strict";
import {
  calculate,
  defaults,
  diagramFor,
  convert,
  visible,
} from "../lib/calculators";
import { chartById } from "../lib/charts";
import { newDoc, totals } from "../lib/documents";
import { docPresets } from "../lib/doc-presets";
import { industries, industryTools } from "../lib/industries";
import { inputs, line, close } from "./helpers";

function metric(id: string, values: Record<string, string>) {
  const d = convert(id, defaults(id), "Metric");
  Object.assign(d.values, values);
  return d;
}
test("tank cross section tracks depth separately from volume, including endpoints", () => {
  const id = "tank-volume";
  const tank = (level: string) =>
    metric(id, {
      shape: "Horizontal cylinder",
      diameter: "2",
      length: "3",
      level,
    });
  close(calculate(id, tank("1")).amount, 9424.77796076938);
  for (const [h, l] of [
    ["0", 0],
    ["0.5", 1842.554547913135],
    ["1", 4712.38898038469],
    ["1.5", 7582.223412856245],
    ["2", 9424.77796076938],
  ] as const) {
    close(line(id, tank(h), "Liquid in tank"), l);
    close(diagramFor(id, tank(h)).ratios[0], Number(h) / 2);
    close(diagramFor(id, tank(h)).ratios[1], l / 9424.77796076938);
  }
  assert.throws(() => calculate(id, tank("2.01")), /Liquid depth/);
  assert.equal(visible(id, "height", tank("1").values), false);
  assert.ok(line(id, tank("0.00000001"), "Liquid in tank") > 0);
});
test("box and vertical tank use internal dimensions and ignore inactive fields", () => {
  const id = "tank-volume";
  const box = metric(id, {
    shape: "Rectangular",
    length: "3",
    width: "2",
    height: "1",
    level: "0.25",
    diameter: "",
  });
  close(calculate(id, box).amount, 6000);
  close(line(id, box, "Liquid in tank"), 1500);
  const cylinder = metric(id, {
    diameter: "2",
    height: "3",
    level: "2",
    width: "",
  });
  close(line(id, cylinder, "Unfilled space"), 3141.592653589793);
  assert.throws(() => calculate(id, inputs(id, { diameter: "0" })));
});
test("pipe discharge, elapsed time, zero flow, invalid bore and US conversion", () => {
  const id = "pipe-flow-rate",
    d = metric(id, { diameter: "100", velocity: "1", minutes: "10" });
  close(calculate(id, d).amount, 471.238898038469);
  close(line(id, d, "Delivered volume"), 4712.38898038469);
  close(
    calculate(id, convert(id, d, "US")).amount * 3.785411784,
    471.238898038469,
  );
  close(calculate(id, inputs(id, { velocity: "0" })).amount, 0);
  assert.throws(() => calculate(id, inputs(id, { diameter: "0" })));
});
test("stationary water column adds to upper gauge pressure in the correct units", () => {
  const id = "water-pressure";
  const d = metric(id, { drop: "10", initial: "20", rho: "1000" });
  close(calculate(id, d).amount, 118.0665);
  close(calculate(id, convert(id, d, "US")).amount * 6.894757293168, 118.0665);
  close(calculate(id, inputs(id, { drop: "0", initial: "15" })).amount, 15);
  assert.throws(() => calculate(id, inputs(id, { rho: "0" })));
});
test("septic capacity compares only the supplied requirement", () => {
  const id = "septic-tank-size";
  close(calculate(id, defaults(id)).amount, 200);
  close(calculate(id, inputs(id, { rated: "1200" })).amount, 0);
  close(line(id, inputs(id, { rated: "1500" }), "Excess capacity"), 300);
  close(calculate(id, convert(id, defaults(id), "Metric")).amount, 757.0823568);
  assert.throws(() => calculate(id, inputs(id, { required: "0" })));
});
test("installation budget includes additional labor and one contingency", () => {
  const id = "septic-tank-installation-cost";
  close(calculate(id, defaults(id)).amount, 7920);
  close(
    calculate(id, inputs(id, { hours: "0", reserve: "0", extras: "200" }))
      .amount,
    6200,
  );
  assert.throws(() => calculate(id, inputs(id, { reserve: "101" })));
});
test("check manufacturer rows and steel schedule capacity change", () => {
  const rows = (id: string, index = 0) => chartById[id].tables[index].rows;
  assert.deepEqual(
    rows("npt-thread-dimensions-chart").find((r) => r[0] === "1/2"),
    ["1/2", "0.832", "21.13", "14", "1.814"],
  );
  assert.deepEqual(
    rows("pex-tubing-size-chart")
      .find((r) => r[0] === "1/2")
      ?.slice(1, 3),
    ["0.625", "0.475"],
  );
  assert.equal(rows("pex-tubing-size-chart")[1].at(-1), "0.92");
  assert.deepEqual(rows("hdpe-pipe-dimensions-chart")[2].slice(2, 4), [
    "0.409",
    "3.633",
  ]);
  assert.deepEqual(rows("hdpe-pipe-dimensions-chart", 1)[2].slice(2, 4), [
    "0.265",
    "3.938",
  ]);
  const row = rows("pipe-size-chart", 3).find((r) => r[0] === "2");
  assert.deepEqual(row?.slice(1, 3), ["2.067", "1.939"]);
  assert.equal(row?.at(-1), "12.0%");
});
test("plumbing invoice applies one deposit against the completed service total", () => {
  const p = docPresets["plumbing-invoice-template"];
  assert.equal(p.kind, "invoice");
  const d = newDoc(p);
  d.paid = 50;
  assert.deepEqual(totals(d, p.kind).slice(-3), [
    ["Total", 230],
    ["Amount paid", 50],
    ["Balance due", 180],
  ]);
  const paths = industryTools(industries.plumbing).map((t) => t.path);
  assert.equal(new Set(paths).size, paths.length);
  assert.ok(paths.includes("/templates/plumbing-invoice-template"));
});
