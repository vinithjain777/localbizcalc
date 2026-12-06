import test from "node:test";
import assert from "node:assert/strict";
import { calculate, convert } from "../lib/calculators";
import { extraCovers } from "../lib/extras";
import { close, inputs, line } from "./helpers";

test("service pricing uses margin on selling price", () => {
  const d = inputs("service-pricing");
  close(line("service-pricing", d, "Estimated service cost"), 150);
  close(line("service-pricing", d, "Suggested service price"), 200);
  close(line("service-pricing", d, "Gross profit"), 50);
  close(line("service-pricing", inputs("service-pricing", { margin: "0" }), "Suggested service price"), 150);
  assert.throws(() => calculate("service-pricing", inputs("service-pricing", { margin: "100" })), /maximum|less/i);
});

test("commercial cleaning bid uses labor hours and matching area units", () => {
  const d = inputs("commercial-cleaning-bid");
  close(line("commercial-cleaning-bid", d, "Labor hours per visit"), 4);
  close(line("commercial-cleaning-bid", d, "Cost per visit"), 130);
  close(line("commercial-cleaning-bid", d, "Bid per visit"), 162.5);
  close(line("commercial-cleaning-bid", d, "Monthly bid"), 1950);
  close(calculate("commercial-cleaning-bid", convert("commercial-cleaning-bid", d, "Metric")).amount, 1950);
  assert.throws(() => calculate("commercial-cleaning-bid", inputs("commercial-cleaning-bid", { productivity: "0" })), /minimum|greater/i);
  assert.throws(() => calculate("commercial-cleaning-bid", inputs("commercial-cleaning-bid", { margin: "100" })), /maximum|less/i);
  assert.throws(() => calculate("commercial-cleaning-bid", inputs("commercial-cleaning-bid", { visits: "1.5" })), /whole number/i);
});

test("labor burden separates employer costs and productive hours", () => {
  const d = inputs("labor-burden");
  close(line("labor-burden", d, "Total employer burden"), 10000);
  close(line("labor-burden", d, "Burden rate"), 20);
  close(line("labor-burden", d, "Total loaded labor cost"), 60000);
  close(line("labor-burden", d, "Cost per productive hour"), 60000 / 1800);
  const zero = inputs("labor-burden", { taxes: "0", insurance: "0", benefits: "0" });
  close(line("labor-burden", zero, "Burden rate"), 0);
  assert.throws(() => calculate("labor-burden", inputs("labor-burden", { wages: "0" })), /greater|minimum/i);
  assert.throws(() => calculate("labor-burden", inputs("labor-burden", { hours: "0" })), /greater|minimum/i);
  assert.throws(() => calculate("labor-burden", inputs("labor-burden", { taxes: "-1" })), /minimum|greater/i);
});

test("cleaning cost counts area and each visit's extras once", () => {
  close(line("cleaning-cost", inputs("cleaning-cost"), "Cost per visit"), 179);
  close(line("cleaning-cost", inputs("cleaning-cost"), "Total for all visits"), 537);
  close(line("cleaning-cost", inputs("cleaning-cost", { visits: "1", supplies: "0", travel: "0" }), "Total for all visits"), 144);
  const metric = convert("cleaning-cost", inputs("cleaning-cost"), "Metric");
  close(calculate("cleaning-cost", metric).amount, 537, 1e-9);
});

test("employee cost separates base wages, burden and benefits", () => {
  const d = inputs("employee-cost");
  close(line("employee-cost", d, "Annual base wages"), 52000);
  close(line("employee-cost", d, "Additional wage burden"), 9360);
  close(line("employee-cost", d, "Annual employer cost"), 67360);
  close(line("employee-cost", inputs("employee-cost", { burden: "0", benefits: "0" }), "Annual employer cost"), 52000);
});

test("job costing distinguishes under-budget and over-budget costs", () => {
  close(line("job-costing", inputs("job-costing"), "Total actual job cost"), 9400);
  close(line("job-costing", inputs("job-costing"), "Budget less actual"), 600);
  close(line("job-costing", inputs("job-costing", { budget: "9000" }), "Budget less actual"), -400);
  close(line("job-costing", inputs("job-costing"), "Budget variance"), 6);
});

test("overhead uses billable hours and rejects a zero denominator", () => {
  close(line("overhead", inputs("overhead"), "Overhead per billable hour"), 28);
  close(line("overhead", inputs("overhead", { hours: "2000" }), "Overhead per billable hour"), 21);
  assert.throws(() => calculate("overhead", inputs("overhead", { hours: "0" })), /minimum|greater/i);
});

test("overtime uses the entered multiplier only on overtime hours", () => {
  close(line("overtime", inputs("overtime"), "Gross pay"), 1187.5);
  close(line("overtime", inputs("overtime", { overtime: "0" }), "Gross pay"), 1000);
  close(line("overtime", inputs("overtime", { multiplier: "2" }), "Overtime pay"), 250);
  assert.throws(() => calculate("overtime", inputs("overtime", { multiplier: "0.5" })), /minimum|greater/i);
});

test("overlapping business names use existing canonical calculators", () => {
  assert.equal(extraCovers["construction-labor-cost"], "labor-cost");
  assert.equal(extraCovers["contractor-hourly-rate"], "hourly-rate");
});
