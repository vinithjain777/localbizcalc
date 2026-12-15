import test from "node:test";
import assert from "node:assert/strict";
import { calculate, convert, diagramFor, type Data } from "../lib/calculators";
import { chartById } from "../lib/charts";
import { inputs, line, close } from "./helpers";

function check(
  id: string,
  expected: Record<string, number>,
  values: Data = {},
) {
  const input = inputs(id, values);
  for (const [label, result] of Object.entries(expected)) {
    close(line(id, input, label), result);
  }
}

test("aggregate and gravel orders price different delivery bases", () => {
  check("aggregate", {
    "Loose volume": 12,
    "Order weight": 16.2,
    Truckloads: 2,
    "Estimated cost": 646,
  });
  check("gravel-driveway", {
    "Base order": 22,
    "Surface order": 11,
    "Estimated cost": 1265,
  });
  check(
    "gravel-driveway",
    { "Base order": 0, "Estimated cost": 450 },
    { B: "0", waste: "0" },
  );
  const metric = inputs("aggregate", {}, {}, "Metric");
  Object.assign(metric.values, {
    V: "10",
    D: "1500",
    E: "0",
    P: "5",
    price: "20",
    tripPrice: "50",
  });
  close(calculate("aggregate", metric).amount, 450);
  close(calculate("aggregate", convert("aggregate", metric, "US")).amount, 450);
});

test("excavation uses mean width and whole trips", () => {
  check("excavation", {
    "Bank volume": 18,
    "Loose spoil": 22.5,
    Trips: 3,
    "Estimated cost": 637.5,
  });
  assert.throws(
    () => calculate("excavation", inputs("excavation", { T: "1" })),
    /Top width/,
  );
});

test("post displacement and separately bagged raised bed materials", () => {
  check("post-hole-concrete", {
    "Net concrete": 3 * Math.PI - 4 / 3,
    "Bags required": 24,
    "Estimated cost": 168,
  });
  assert.throws(
    () =>
      calculate("post-hole-concrete", inputs("post-hole-concrete", { S: "9" })),
    /diagonal/,
  );
  check("raised-garden-bed", {
    "Total fill": 32,
    "Soil bags": 12,
    "Compost bags": 8,
    "Estimated cost": 92,
  });
  check(
    "raised-garden-bed",
    { "Soil bags": 0, "Compost bags": 32 },
    { C: "100" },
  );
});

test("wall openings share stiles and shiplap courses use exposed width", () => {
  check("wainscoting", {
    "Clear panel width": 32.25,
    "Clear panel height": 28,
    Stiles: 5,
  });
  assert.throws(
    () => calculate("wainscoting", inputs("wainscoting", { N: "60" })),
    /clear opening/,
  );
  check("shiplap", { Courses: 18, "Boards to buy": 40, "Last reveal": 2.5 });
  check("trim", { "Door casing": 36, "Order length": 39.6 });
  check(
    "trim",
    { "Window casing": 22, "Order length": 22 },
    { D: "0", N: "1", waste: "0" },
  );
});

test("lumber yield allows exact factory ends and full kerfs", () => {
  check("lumber", {
    "Parts per full board": 3,
    "Boards to buy": 4,
    "Estimated cost": 48,
  });
  check("lumber", { "Parts per full board": 4 }, { L: "24", K: "0" });
  check("lumber", { "Parts per full board": 3 }, { L: "24" });
  check("lumber", { "Parts per full board": 2 }, { L: "47.9375" });
  assert.throws(
    () => calculate("lumber", inputs("lumber", { L: "97" })),
    /longer stock/,
  );
});

test("balanced perimeter and single-module ceiling borders", () => {
  check(
    "drop-ceiling",
    {
      "Grid cells": 24,
      "End border": 3.5,
      "Side border": 1.5,
      "Panels with extra": 27,
      Cartons: 4,
    },
    { L: "15", W: "11" },
  );
  check(
    "drop-ceiling",
    { "Grid cells": 1, "End border": 2, "Side border": 1 },
    { L: "2", W: "1" },
  );
});

test("countertop charges net surface and measured edging", () => {
  check(
    "countertop",
    { "Gross surface": 28, "Net surface": 26, "Estimated cost": 1266 },
    { A: "24", B: "12" },
  );
  assert.throws(
    () => calculate("countertop", inputs("countertop", { A: "24" })),
    /cutout/,
  );
});

test("bolt circle coordinates rotate and use a chord", () => {
  check("bolt-circle", {
    "Adjacent spacing": 4,
    "Angular pitch": 60,
    "X coordinate": 2,
    "Y coordinate": Math.sqrt(12),
  });
  check("bolt-circle", { "X coordinate": 0, "Y coordinate": 4 }, { N: "4" });
  assert.throws(
    () => calculate("bolt-circle", inputs("bolt-circle", { I: "7" })),
    /Hole number/,
  );
  assert.equal(
    diagramFor("bolt-circle", inputs("bolt-circle")).kind,
    "bolt-circle",
  );
});

test("rolling offset uses perpendicular rise and shift before takeout", () => {
  check(
    "rolling-offset",
    {
      "True offset": 5,
      "Center travel": Math.sqrt(50),
      Advance: 5,
      "Cut length": Math.sqrt(50) - 2,
    },
    { T: "2" },
  );
  check("rolling-offset", { Advance: 0, "Cut length": 5 }, { A: "90" });
  assert.throws(
    () => calculate("rolling-offset", inputs("rolling-offset", { T: "8" })),
    /takeout/,
  );
});

test("pulley length for equal circles and angle-dependent sheet allowance", () => {
  check(
    "pulley",
    {
      "Belt pitch length": 36 + 6 * Math.PI,
      "Driven speed": 1200,
      "Small pulley wrap": 180,
    },
    { D: "6", F: "6" },
  );
  check("pulley", { "Driven speed": 600 });
  assert.throws(
    () => calculate("pulley", inputs("pulley", { C: "6" })),
    /distance/,
  );
  check("bend-allowance", {
    "Bend allowance": 0.12 * Math.PI,
    "Developed flat length": 7 + 0.12 * Math.PI,
  });
  for (const id of ["rolling-offset", "bolt-circle", "bend-allowance"]) {
    const d = inputs(id);
    close(
      calculate(id, convert(id, d, "Metric")).amount,
      calculate(id, d).amount * 2.54,
    );
  }
});

test("material tables match selected published dimensions and conversions", () => {
  const lookup = (id: string, key: string) =>
    chartById[id + "-chart"].tables[0].rows.find((row) => row[0] === key);
  assert.equal(lookup("copper-pipe-sizes", "3/4")?.[3], "0.785");
  assert.equal(lookup("pvc-pipe-sizes", "2")?.[3], "2.067");
  assert.equal(lookup("lumber-size", "2x8")?.[2], "7.25");
  assert.equal(lookup("insulation-r-value", "R-19")?.[3], "3.35");
  assert.equal(lookup("plywood-thickness", "23/32")?.[1], "0.71875");
  assert.equal(lookup("drywall-thickness", "5/8")?.[3], "31.75");
  assert.deepEqual(lookup("gravel-size", "Coarse pebble")?.slice(1, 3), [
    "16",
    "32",
  ]);
});
