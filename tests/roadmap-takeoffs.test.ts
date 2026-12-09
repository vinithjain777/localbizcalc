import test from "node:test";
import assert from "node:assert/strict";
import { calculate } from "../lib/calculators";
import { chartById } from "../lib/charts";
import { close, inputs, line } from "./helpers";

test("straight stair flights round up risers and reserve the last step for the landing", () => {
  close(line("stair-stringer", inputs("stair-stringer"), "Riser height"), 7);
  close(line("stair-stringer", inputs("stair-stringer"), "Tread count"), 7);
  close(line("stair-stringer", inputs("stair-stringer"), "Total horizontal run"), 70);
  close(line("stair-stringer", inputs("stair-stringer", {}, {}, "Metric"), "Total horizontal run"), 177.8);
  close(line("stair-stringer", inputs("stair-stringer", { height: "56.01" }), "Riser count"), 9);
});

test("brick takeoff deducts openings and rounds the waste-adjusted count", () => {
  close(line("brick", inputs("brick"), "Bricks to purchase"), 604);
  close(line("brick", inputs("brick", {}, {}, "Metric"), "Estimated brick cost"), 453);
  close(line("brick", inputs("brick", { waste: "0" }), "Bricks to purchase"), 549);
  assert.throws(() => calculate("brick", inputs("brick", { openings: "96" })), /smaller/);
});

test("rebar purchase estimates count usable pieces per stock bar", () => {
  close(line("rebar", inputs("rebar"), "Stock bars to purchase"), 8);
  close(line("rebar", inputs("rebar"), "Purchased bar weight"), 106.88);
  close(line("rebar", inputs("rebar"), "Unused purchased length"), 16);
  close(line("rebar", inputs("rebar", { cut: "10", qty: "2" }, {}, "Metric"), "Cuts per stock bar"), 2);
  close(line("rebar", inputs("rebar", { cut: "12", qty: "4" }), "Stock bars to purchase"), 4);
  assert.throws(() => calculate("rebar", inputs("rebar", { cut: "20.01" })), /must fit/);
  assert.deepEqual(chartById["rebar-size-chart"].tables[0].rows.find(([size]) => size === "#4"), ["#4", "0.500", "12.70", "0.668", "0.994"]);
});

test("steel weight uses actual cross-sectional dimensions and excludes a tube's void", () => {
  const plate = inputs("steel-weight", {}, {}, "Metric");
  Object.assign(plate.values, { length: "2", width: "50", thickness: "1", density: "7850" });
  close(line("steel-weight", plate, "Weight per piece"), 78.5);
  close(line("steel-weight", plate, "Total steel weight"), 157);
  const tube = inputs("steel-weight", { shape: "Round tube", diameter: "4", wall: "0.5", length: "1", qty: "1", density: "490" });
  close(line("steel-weight", tube, "Total steel weight"), 18.707747919814217);
  tube.values.wall = "2";
  assert.throws(() => calculate("steel-weight", tube), /less than half/);
});

test("motion examples handle signed velocities, unit switching and zero speed", () => {
  const cart = inputs("kinetic-energy", {}, {}, "Metric");
  Object.assign(cart.values, { mass: "10", speed: "2" });
  close(line("kinetic-energy", cart, "Kinetic energy"), 20);
  close(line("kinetic-energy", cart, "Representative energy at double speed"), 80);
  close(line("kinetic-energy", inputs("kinetic-energy", { speed: "0" }), "Kinetic energy"), 0);
  const slowed = inputs("acceleration", {}, {}, "Metric");
  Object.assign(slowed.values, { initial: "2", final: "0.5", seconds: "3" });
  close(line("acceleration", slowed, "Average acceleration"), -0.5);
  close(line("acceleration", inputs("acceleration", { initial: "-3", final: "1", seconds: "2" }), "Average acceleration"), 2);
  assert.throws(() => calculate("acceleration", inputs("acceleration", { seconds: "0" })), /greater than zero/);
});

test("reference tables distinguish penny-size families and machine thread series", () => {
  const [common, box] = chartById["nail-size-chart"].tables;
  assert.equal(common.rows.find(([size]) => size === "8d")?.[2], "0.131");
  assert.equal(box.rows.find(([size]) => size === "8d")?.[2], "0.113");
  const [inch, metric] = chartById["screw-size-chart"].tables;
  assert.deepEqual(inch.rows.find(([size]) => size === "#8"), ["#8", "0.164", "4.166", "32"]);
  assert.deepEqual(metric.rows.find(([size]) => size === "M4"), ["M4", "4", "0.7"]);
});
