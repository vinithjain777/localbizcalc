import test from "node:test";
import assert from "node:assert/strict";
import { calculate, convert, defaults, formatResult, specs, visible } from "../lib/calculators";
import { settings } from "../lib/calculator-settings";

test("displayed dollars agree with estimate transfers at half cents", () => {
  for (const sign of [1, -1]) {
    const value = sign * (1.15 * 0.9);
    assert.equal(formatResult({ label: "Cost", unit: "$", value }), sign < 0 ? "-$1.04" : "$1.04");
  }
});

test("a valid maximum price survives conversion without admitting excessive inputs", () => {
  const input = defaults("flooring");
  input.values.price = "1000000000000";
  const back = convert("flooring", convert("flooring", input, "Metric"), "US");
  assert.equal(back.values.price, input.values.price);
  assert.equal(calculate("flooring", back).amount, calculate("flooring", input).amount);
  input.values.price = "1000000000001";
  assert.throws(() => calculate("flooring", input), /maximum/);
});

for (const [id, spec] of Object.entries(specs)) {
  test(id + " validates visible numeric fields and preserves report values across unit changes", () => {
    const input = defaults(id);
    const original = calculate(id, input);
    const primary = original.lines.findLast(line => line.label === original.primary);
    assert.ok(primary);
    if (settings[id].estimate !== false) assert.equal(primary.unit, "$");
    const back = calculate(id, convert(id, convert(id, input, "Metric"), "US"));
    assert.equal(back.lines.length, original.lines.length);
    original.lines.forEach(({ label, unit, value }, i) => {
      const other = back.lines[i];
      assert.equal(other.label, label);
      assert.equal(other.unit, unit);
      if (value === null) return assert.equal(other.value, null);
      assert.ok(other.value !== null && Math.abs(other.value - value) <= 1e-9 * Math.max(1, Math.abs(value)), label);
    });
    for (const field of spec.fields) {
      if (field.text || field.choices || !visible(id, field.key, input.values)) continue;
      for (const raw of ["", "NaN", "Infinity", String((field.min ?? 0) - 1)]) {
        const bad = defaults(id);
        bad.values[field.key] = raw;
        assert.throws(() => calculate(id, bad), field.key);
      }
    }
  });
}
