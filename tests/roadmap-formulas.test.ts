import test from "node:test";
import assert from "node:assert/strict";
import { formulas } from "../lib/formulas";
import { businessMethods } from "../lib/business-methods";
import { constructionMethods } from "../lib/construction-methods";
import { extraById } from "../lib/extras";
import { close, inputs, line } from "./helpers";

test("published business formula pages use the calculator's equations", () => {
  assert.equal(formulas.length, 20);
  const mapping: Record<string, string> = {
    "return-on-investment": "roi", "deck-board-count": "decking", "fence-post-count": "fence",
    "flooring-waste": "flooring", "paint-coverage": "paint", "paver-quantity": "paver",
    "roof-area": "roofing", "tile-quantity": "tile", "concrete-volume": "concrete",
  };
  for (const guide of formulas) {
    const base = guide.id.replace(/-formula$/, "");
    const calc = mapping[base] || base;
    const method = businessMethods[calc] || constructionMethods[calc] || extraById[calc]?.method;
    assert.ok(method, guide.id);
    assert.deepEqual(guide.equations, method.equations);
    assert.ok(guide.example.length > 70);
  }
});

test("worked business formula examples agree with the engines", () => {
  close(line("break-even", inputs("break-even", { fixed: "1800", price: "80", variable: "35" }), "Whole units to break even"), 40);
  close(line("cost-per-square-foot", inputs("cost-per-square-foot", { area: "600", materials: "18000", labor: "0", other: "0", contingency: "10" }), "Cost per square foot"), 33);
  close(line("discount", inputs("discount", { price: "250", rate: "15" }), "Sale price before tax"), 212.5);
  close(line("hourly-rate", inputs("hourly-rate", { income: "52000", expenses: "13000", weeks: "50", hours: "40", util: "65" }), "Required hourly rate"), 50);
  close(line("labor-cost", inputs("labor-cost", { workers: "2", hours: "40", wage: "30", overtime: "0", employer: "10", benefits: "100", overhead: "200" }), "Total labor cost"), 2940);
  close(line("markup", inputs("markup", { cost: "150", markup: "40" }), "Selling price"), 210);
  close(line("payback-period", inputs("payback-period", { investment: "12000", annual: "3000" }), "Simple payback"), 4);
  close(line("profit-margin", inputs("profit-margin", { revenue: "800", cost: "500", margin: "40" }), "Required selling price"), 500 / 0.6);
  close(line("roi", inputs("roi", { proceeds: "1500", investment: "1200" }), "Simple ROI"), 25);
  close(line("sales-tax", inputs("sales-tax", { subtotal: "250", rate: "6" }), "Total including tax"), 265);
});
