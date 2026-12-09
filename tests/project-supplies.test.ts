import test from "node:test";
import assert from "node:assert/strict";
import { calculate, type Data } from "../lib/calculators";
import { chartById } from "../lib/charts";
import { close, inputs, line } from "./helpers";

test("framing groups convert to metric and account for opening cuts", () => {
  close(line("framing", inputs("framing"), "Total stock boards"), 19);
  const members = [{ memberName: "Opening jacks", pieces: "2", cut: "6.75", stock: "8", price: "4" }];
  const metric = inputs("framing", {}, { members }, "Metric");
  close(line("framing", metric, "Total stock boards"), 21);
  close(line("framing", metric, "Estimated lumber cost"), 108);
  const bad = inputs("framing");
  bad.rows.walls[0].omitted = "13";
  assert.throws(() => calculate("framing", bad), /wall ends/);
  members[0].cut = "9";
  assert.throws(() => calculate("framing", inputs("framing", {}, { members })), /fit the selected stock/);
});

test("mortar supports product yield and solid joint geometry", () => {
  close(line("mortar", inputs("mortar"), "Mortar bags to purchase"), 6);
  close(line("mortar", inputs("mortar"), "Estimated mortar cost"), 72);
  const volume = inputs("mortar", {
    mode: "Solid masonry joints", units: "100", unitLength: "8", unitHeight: "2", depth: "4",
    bed: "0.5", head: "0.5", volumeYield: "0.5", waste: "0", yield: "",
  });
  close(line("mortar", volume, "Joint volume before allowance"), 1.2152777777777777);
  close(line("mortar", volume, "Mortar bags to purchase"), 3);
  const metric = inputs("mortar", volume.values, {}, "Metric");
  close(line("mortar", metric, "Joint volume before allowance"), 0.0344128344);
  close(line("mortar", metric, "Mortar bags to purchase"), 3);
});

test("footing volume supports tapered, rectangular and round plan dimensions", () => {
  close(line("concrete-footing", inputs("concrete-footing"), "Bags to purchase"), 33);
  close(line("concrete-footing", inputs("concrete-footing", {}, {}, "Metric"), "Bags to purchase"), 33);
  const footings: Data[] = [
    { shape: "Tapered rectangular pad", length: "4", width: "3", topLength: "2", topWidth: "1", height: "1", qty: "1" },
    { shape: "Round pier", diameter: "2", height: "1", qty: "1" },
  ];
  close(line("concrete-footing", inputs("concrete-footing", { waste: "0" }, { footings }), "Concrete before allowance"), 9.474925986923126);
});

test("paver sand keeps bedding and joint counts separate and ignores inactive fields", () => {
  const same = inputs("paver-sand", {}, {}, "Metric");
  close(line("paver-sand", same, "Bedding sand bags"), 44);
  close(line("paver-sand", same, "Joint sand bags"), 5);
  close(line("paver-sand", same, "Estimated sand cost"), 350);
  const joints = inputs("paver-sand", { mode: "Joints only", depth: "", bagVolume: "", beddingPrice: "" });
  close(line("paver-sand", joints, "Estimated sand cost"), 130);
});

test("drywall compound only multiplies by coats in the measured sample mode", () => {
  const panel = inputs("drywall-mud", { coats: "" });
  close(line("drywall-mud", panel, "Compound with allowance"), 10.34);
  close(line("drywall-mud", panel, "Pails to purchase"), 3);
  const sample = inputs("drywall-mud", { mode: "Measured joint length and passes", area: "", coverage: "" });
  close(line("drywall-mud", sample, "Compound before allowance"), 9);
  const metric = inputs("drywall-mud", {}, {}, "Metric");
  close(line("drywall-mud", metric, "Compound with allowance"), 39.14115784656);
});

test("steel schedule chart derives distinct bores at the same diameter", () => {
  const [light, standard, heavy] = chartById["pipe-size-chart"].tables;
  assert.equal(light.rows.length, 15);
  assert.deepEqual(standard.rows.find(([nps]) => nps === "2"), ["2", "2.375", "0.154", "2.067", "60.325", "3.912", "52.502"]);
  assert.deepEqual(heavy.rows.find(([nps]) => nps === "12")?.slice(0, 4), ["12", "12.750", "0.688", "11.374"]);
});
