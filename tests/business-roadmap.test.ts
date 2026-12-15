import test from "node:test";
import assert from "node:assert/strict";
import { calculate, diagramFor } from "../lib/calculators";
import { extraCovers } from "../lib/extras";
import { close, inputs, line } from "./helpers";

test("discount and sales tax use the entered rates", () => {
  close(line("discount", inputs("discount"), "Sale price before tax"), 80);
  close(line("discount", inputs("discount", { rate: "100" }), "Sale price before tax"), 0);
  close(line("sales-tax", inputs("sales-tax"), "Total including tax"), 108.5);
  close(line("sales-tax", inputs("sales-tax", { rate: "0" }), "Total including tax"), 100);
});

test("commission, deposit and gross profit use their stated bases", () => {
  close(line("commission", inputs("commission"), "Revenue after commission"), 900);
  close(line("deposit", inputs("deposit"), "Remaining balance"), 3750);
  close(line("gross-profit", inputs("gross-profit"), "Gross profit"), 400);
  close(line("gross-profit", inputs("gross-profit"), "Gross margin"), 100 / 3);
  close(line("gross-profit", inputs("gross-profit", { cost: "1400" }), "Gross margin"), -100 / 6);
});

test("break-even rounds whole units up and rejects nonpositive contribution", () => {
  const penny = inputs("break-even", { fixed: "1", price: "10", variable: "9.99" });
  assert.equal(calculate("break-even", penny).amount, 100);
  assert.equal(diagramFor("break-even", penny).ratios[1], 1000);
  penny.values.fixed = "1.00001";
  assert.equal(calculate("break-even", penny).amount, 101);
  close(line("break-even", inputs("break-even"), "Whole units to break even"), 50);
  close(line("break-even", inputs("break-even", { variable: "20" }), "Whole units to break even"), 34);
  assert.throws(() => calculate("break-even", inputs("break-even", { variable: "50" })), /must exceed/);
  assert.throws(() => calculate("break-even", inputs("break-even", { variable: "51" })), /must exceed/);
});

test("new business calculations are independent of US and metric display modes", () => {
  for (const id of ["discount", "sales-tax", "commission", "deposit", "gross-profit", "break-even", "revenue", "net-profit", "payback-period", "roi"]) {
    const us = calculate(id, inputs(id));
    const metric = calculate(id, inputs(id, {}, {}, "Metric"));
    close(us.amount, metric.amount);
  }
});

test("revenue, net profit, payback and ROI follow their worked examples", () => {
  close(line("revenue", inputs("revenue"), "Gross sales revenue"), 1500);
  close(line("net-profit", inputs("net-profit"), "Estimated net profit"), 1500);
  close(line("net-profit", inputs("net-profit"), "Net margin"), 30);
  close(line("payback-period", inputs("payback-period"), "Simple payback"), 4);
  close(line("payback-period", inputs("payback-period"), "Approximate payback"), 48);
  close(line("roi", inputs("roi"), "Simple ROI"), 30);
  close(line("roi", inputs("roi", { proceeds: "800" }), "Simple ROI"), -20);
});

test("new business tools validate empty, negative and over-range inputs", () => {
  assert.throws(() => calculate("gross-profit", inputs("gross-profit", { revenue: "0" })), /greater|minimum|positive|zero/i);
  assert.throws(() => calculate("discount", inputs("discount", { price: "-1" })), /minimum|negative|greater/i);
  assert.throws(() => calculate("sales-tax", inputs("sales-tax", { rate: "101" })), /maximum|100/i);
  assert.throws(() => calculate("deposit", inputs("deposit", { contract: "" })), /required|number|enter/i);
});

test("phase-one overlapping roadmap names resolve to their completed calculators", () => {
  assert.equal(extraCovers["deck-board"], "decking");
  assert.equal(extraCovers["paint-cost"], "paint");
});
