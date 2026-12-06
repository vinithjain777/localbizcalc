import test from "node:test";
import assert from "node:assert/strict";
import { calculate, convert } from "../lib/calculators";
import { inputs, line, close } from "./helpers";

test("grass seed uses label rate, whole bags, and matching US and metric units", () => {
  const d = inputs("grass-seed", {}, { areas: [{ length: "100", width: "50" }] });
  close(line("grass-seed", d, "Seed needed"), 30);
  assert.equal(line("grass-seed", d, "Bags to purchase"), 3);
  close(calculate("grass-seed", d).amount, 105);
  const m = convert("grass-seed", d, "Metric");
  close(line("grass-seed", m, "Seed needed"), 30 * 0.45359237);
  assert.equal(line("grass-seed", m, "Bags to purchase"), 3);
  close(calculate("grass-seed", m).amount, 105);
  const extra = inputs("grass-seed", { waste: "10" }, { areas: [{ length: "100", width: "50" }] });
  assert.equal(line("grass-seed", extra, "Bags to purchase"), 4);
  assert.throws(() => calculate("grass-seed", inputs("grass-seed", { bag: "0" })), /greater|minimum/i);
});
