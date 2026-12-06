import test from "node:test";
import assert from "node:assert/strict";
import { calculate, convert } from "../lib/calculators";
import { close, inputs, line } from "./helpers";

test("dew point agrees in Celsius and Fahrenheit and handles saturation", () => {
  const normal = inputs("dew-point");
  close(line("dew-point", normal, "Dew point Celsius"), 9.2551746, 1e-6);
  close(line("dew-point", normal, "Dew point Fahrenheit"), 48.6593143, 1e-6);
  close(line("dew-point", inputs("dew-point", { temperature: "68", unit: "°F" }), "Dew point Celsius"), 9.2551746, 1e-6);
  close(line("dew-point", inputs("dew-point", { humidity: "100" }), "Dew point Celsius"), 20);
  assert.throws(() => calculate("dew-point", inputs("dew-point", { humidity: "0" })), /greater|minimum/i);
  assert.throws(() => calculate("dew-point", inputs("dew-point", { temperature: "70" })), /between/i);
  assert.throws(() => calculate("dew-point", inputs("dew-point", { temperature: "-40", humidity: "10" })), /below.*range/i);
});

test("gear ratio uses driven over driver tooth count", () => {
  const input = inputs("gear-ratio");
  close(line("gear-ratio", input, "Gear ratio"), 2);
  close(line("gear-ratio", input, "Driven speed"), 600);
  close(line("gear-ratio", inputs("gear-ratio", { driver: "40", driven: "20" }), "Driven speed"), 2400);
  assert.throws(() => calculate("gear-ratio", inputs("gear-ratio", { driver: "20.5" })), /whole number/i);
  assert.throws(() => calculate("gear-ratio", inputs("gear-ratio", { driven: "0" })), /minimum|greater/i);
});

test("electricity cost separates energy from a flat unit rate", () => {
  const input = inputs("electricity-cost");
  close(line("electricity-cost", input, "Energy used"), 120);
  close(line("electricity-cost", input, "Estimated energy cost"), 24);
  close(line("electricity-cost", inputs("electricity-cost", { devices: "2" }), "Estimated energy cost"), 48);
  close(line("electricity-cost", inputs("electricity-cost", { hours: "0" }), "Estimated energy cost"), 0);
  assert.throws(() => calculate("electricity-cost", inputs("electricity-cost", { hours: "25" })), /maximum|less/i);
});

test("RPM conversions keep wheel rim speed consistent across units", () => {
  const input = inputs("rpm");
  close(line("rpm", input, "Revolutions per second"), 1);
  close(line("rpm", input, "Angular speed"), 2 * Math.PI);
  close(line("rpm", input, "Seconds per revolution"), 1);
  close(line("rpm", input, "Rim speed"), Math.PI);
  const metric = convert("rpm", input, "Metric");
  close(line("rpm", metric, "Rim speed"), Math.PI);
  assert.throws(() => calculate("rpm", inputs("rpm", { speed: "0" })), /greater|minimum/i);
});

test("watts-to-amps distinguishes DC, single-phase and balanced three-phase", () => {
  close(line("watts-to-amps", inputs("watts-to-amps"), "Estimated current"), 10);
  const single = inputs("watts-to-amps", { mode: "Single-phase AC", pf: "0.8" });
  close(line("watts-to-amps", single, "Estimated current"), 12.5);
  const three = inputs("watts-to-amps", { mode: "Balanced three-phase AC", volts: "208", pf: "1" });
  close(line("watts-to-amps", three, "Estimated current"), 1200 / (Math.sqrt(3) * 208));
  assert.throws(() => calculate("watts-to-amps", inputs("watts-to-amps", { mode: "Single-phase AC", pf: "0" })), /greater|minimum/i);
  assert.throws(() => calculate("watts-to-amps", inputs("watts-to-amps", { volts: "0" })), /greater|minimum/i);
});

test("voltage divider applies a load in parallel with the lower resistor", () => {
  const unloaded = inputs("voltage-divider");
  close(line("voltage-divider", unloaded, "Output voltage"), 6);
  close(line("voltage-divider", unloaded, "Divider current"), 0.006);
  const loaded = inputs("voltage-divider", { mode: "Loaded" });
  close(line("voltage-divider", loaded, "Output voltage"), 4);
  close(line("voltage-divider", loaded, "Load current"), 0.004);
  close(line("voltage-divider", inputs("voltage-divider", { mode: "Loaded", load: "2000" }), "Output voltage"), 4.8);
  assert.throws(() => calculate("voltage-divider", inputs("voltage-divider", { mode: "Loaded", load: "0" })), /greater|minimum/i);
});

test("slope uses horizontal run and keeps signed rises in metric units", () => {
  const input = inputs("slope");
  close(line("slope", input, "Slope grade"), 10);
  close(line("slope", input, "Slope angle"), Math.atan(0.1) * 180 / Math.PI);
  close(line("slope", input, "Sloped length"), Math.hypot(2, 20));
  close(line("slope", inputs("slope", { rise: "-2" }), "Slope grade"), -10);
  const metric = convert("slope", input, "Metric");
  close(line("slope", metric, "Slope grade"), 10);
  close(line("slope", metric, "Sloped length"), Math.hypot(2, 20) * 0.3048);
  assert.throws(() => calculate("slope", inputs("slope", { run: "0" })), /greater|minimum/i);
  assert.equal(line("slope", inputs("slope", { rise: "0" }), "Slope grade"), 0);
});

test("linear interpolation handles reversed points, endpoints, negative values and invalid ranges", () => {
  close(line("linear-interpolation", inputs("linear-interpolation"), "Interpolated value"), 18);
  const reversed = inputs("linear-interpolation", { x1: "10", y1: "30", x2: "0", y2: "10", x: "4" });
  close(line("linear-interpolation", reversed, "Interpolated value"), 18);
  close(line("linear-interpolation", inputs("linear-interpolation", { x: "10" }), "Interpolated value"), 30);
  close(line("linear-interpolation", inputs("linear-interpolation", { x1: "-10", y1: "-20", x2: "10", y2: "20", x: "-5" }), "Interpolated value"), -10);
  assert.throws(() => calculate("linear-interpolation", inputs("linear-interpolation", { x2: "0" })), /different/);
  assert.throws(() => calculate("linear-interpolation", inputs("linear-interpolation", { x: "11" })), /between/);
});
