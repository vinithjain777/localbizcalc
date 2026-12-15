import test from "node:test";
import assert from "node:assert/strict";
import { calculate } from "../lib/calculators";
import { close, inputs, line } from "./helpers";

test("unit converters retain defined factors and reverse correctly", () => {
  const feet = calculate("length-conversion", inputs("length-conversion", { value: "1" }));
  assert.equal(feet.lines.find(row => row.label === "Converted value")?.display, "0.3048 m");
  assert.equal(feet.lines.find(row => row.label === "Conversion factor")?.display, "0.3048 m/ft");
  close(line("length-conversion", inputs("length-conversion"), "Converted value"), 3.048);
  close(line("length-conversion", inputs("length-conversion", { value: "3.048", from: "m", to: "ft" }), "Converted value"), 10);
  close(line("weight-conversion", inputs("weight-conversion"), "Converted value"), 4.5359237);
  close(line("pressure-conversion", inputs("pressure-conversion"), "Converted value"), 30 * 6.894757293168);
  close(line("speed-conversion", inputs("speed-conversion"), "Converted value"), 96.56064);
  close(line("flow-rate-conversion", inputs("flow-rate-conversion"), "Converted value"), 37.85411784);
  close(line("angle-conversion", inputs("angle-conversion"), "Converted value"), Math.PI / 2);
  close(line("angle-conversion", inputs("angle-conversion", { value: String(Math.PI), from: "radian", to: "degree" }), "Converted value"), 180);
});

test("temperature scale offsets and absolute zero are handled explicitly", () => {
  assert.equal(line("temperature-conversion", inputs("temperature-conversion", { value: "-459.67", from: "°F", to: "K" }), "Converted value"), 0);
  assert.throws(() => calculate("temperature-conversion", inputs("temperature-conversion", { value: "-1e-10", from: "K" })), /absolute zero/i);
  close(line("temperature-conversion", inputs("temperature-conversion"), "Converted value"), 20);
  close(line("temperature-conversion", inputs("temperature-conversion", { value: "32", to: "K" }), "Converted value"), 273.15);
  close(line("temperature-conversion", inputs("temperature-conversion", { value: "-40" }), "Converted value"), -40);
  close(line("temperature-conversion", inputs("temperature-conversion", { value: "0", from: "K", to: "°C" }), "Converted value"), -273.15);
  assert.throws(() => calculate("temperature-conversion", inputs("temperature-conversion", { value: "-1", from: "K" })), /absolute zero/i);
  assert.throws(() => calculate("temperature-conversion", inputs("temperature-conversion", { value: "-274", from: "°C" })), /absolute zero/i);
});

test("unit selector choices and display mode do not silently change fixed source units", () => {
  assert.throws(() => calculate("length-conversion", inputs("length-conversion", { from: "yard" })), /select a listed option/);
  const us = line("flow-rate-conversion", inputs("flow-rate-conversion"), "Converted value");
  close(line("flow-rate-conversion", inputs("flow-rate-conversion", {}, {}, "Metric"), "Converted value"), us);
});
