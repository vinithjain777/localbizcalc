import assert from "node:assert/strict";
import {
  calculate,
  defaults,
  convert,
  type Data,
  type Inputs,
} from "../lib/calculators";

export function close(actual: number, expected: number, tol = 1e-9) {
  assert.ok(
    Math.abs(actual - expected) <= Math.max(1, Math.abs(expected)) * tol,
    actual + " differs from " + expected,
  );
}
/** Defaults with top-level overrides and optional replacement group rows. */
export function inputs(
  id: string,
  values: Data = {},
  rows: Record<string, Data[]> = {},
  system: "US" | "Metric" = "US",
): Inputs {
  const d = defaults(id);
  d.values = { ...d.values, ...values };
  for (const [k, list] of Object.entries(rows))
    d.rows[k] = list.map((r) => ({ ...d.rows[k][0], ...r }));
  return system === "US" ? d : convert(id, d, system);
}
export function line(id: string, input: Inputs, label: string) {
  const r = calculate(id, input).lines.find((l) => l.label === label);
  assert.ok(r, "missing result line " + label);
  assert.notEqual(r.value, null, label + " is undefined");
  return r.value as number;
}
