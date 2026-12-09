import test from "node:test";
import assert from "node:assert/strict";
import katex from "katex";
import {
  calculate,
  convert,
  defaults,
  diagramFor,
  specs,
  visible,
  activeGroups,
  rowDefaults,
} from "../lib/calculators";
import { extras } from "../lib/extras";
import { calcGuides } from "../lib/calc-guides";
import { settings } from "../lib/calculator-settings";
import { findTool, tools } from "../lib/registry";
import { reportText } from "../lib/report-export";
import { close } from "./helpers";

test("extra calculators have unique ids, registry entries and guides", () => {
  assert.equal(new Set(extras.map((x) => x.id)).size, extras.length);
  for (const x of extras) {
    assert.ok(x.name.endsWith(" Calculator"), x.name);
    const t = findTool(x.id + "-calculator");
    assert.ok(t, x.id);
    assert.ok(calcGuides[t.slug] && settings[x.id], x.id);
    for (const r of x.related)
      assert.ok(r !== x.id, x.id + " relates to itself");
    assert.ok(
      t.related.filter((s) => s !== "estimate-generator").length >= 1,
      x.id + " needs at least one resolvable related tool",
    );
    assert.ok(t.seoDescription.length > 60 && t.seoDescription.length < 200);
  }
});

for (const x of extras)
  test(x.id + " defaults, formulas, help text and validation", () => {
    const d = defaults(x.id),
      r = calculate(x.id, d);
    assert.ok(r.lines.length >= 2 && r.steps.length >= 2);
    assert.ok(r.lines.some((l) => l.label === r.primary));
    assert.ok(r.lines.some((l) => l.label === x.settings.secondary));
    if (x.settings.estimate !== false) {
      assert.ok(r.costs.length && r.amount > 0, "needs a priced result");
      close(
        r.costs.reduce((s, c) => s + c.amount, 0),
        r.amount,
        1e-9,
      );
    }
    assert.match(reportText({ title: x.name, slug: x.id, scope: "", system: "", inputs: [], result: r }), /Results/);
    // Every input has its own help text and the report mentions it in sources.
    const all = [...x.spec.fields, ...(x.spec.groups || []).flatMap((g) => g.fields)];
    for (const f of all) assert.ok(x.help[f.key], x.id + " lacks help for " + f.key);
    const m = x.method;
    assert.ok(m.equations.length >= 2 && m.referenceRows.length >= 3);
    assert.ok(m.mistakes.length >= 3 && m.sources.length >= 1);
    assert.ok(m.sources.every((s) => s.url.startsWith("https://")));
    for (const [, tex] of m.equations)
      assert.match(katex.renderToString(tex, { output: "mathml" }), /<math/);
    for (const [symbol] of m.variables)
      assert.match(katex.renderToString(symbol, { output: "mathml" }), /<math/);
    assert.ok(x.guide.faq.length >= 2 && x.guide.steps.length >= 3);
    // Round trip through metric preserves the result, and a metric run agrees.
    const metric = convert(x.id, d, "Metric"),
      back = convert(x.id, metric, "US");
    close(calculate(x.id, back).amount, r.amount, 1e-9);
    if (x.settings.estimate !== false)
      close(calculate(x.id, metric).amount, r.amount, 1e-9);
    // Diagrams draw from the inputs in both systems.
    for (const input of [d, metric]) {
      const g = diagramFor(x.id, input);
      assert.ok(g.labels.length && g.ratios.length);
      assert.ok(g.ratios.every((n) => Number.isFinite(n)), x.id + " ratios");
    }
  });

for (const x of extras)
  test(x.id + " rejects blank, below-minimum and non-numeric inputs", () => {
    const d = defaults(x.id);
    const targets: [string, (i: typeof d, v: string) => typeof d, number][] = [];
    for (const f of x.spec.fields)
      if (!f.choices && !f.text && visible(x.id, f.key, d.values))
        targets.push([
          f.label,
          (i, v) => ({ ...i, values: { ...i.values, [f.key]: v } }),
          f.min ?? 0,
        ]);
    for (const g of activeGroups(x.id, d.values)) {
      const initialRows = d.rows[g.key].length ? d.rows[g.key] : [rowDefaults(g.fields)];
      for (const f of g.fields)
        if (!f.choices && !f.text && visible(x.id, f.key, initialRows[0]))
          targets.push([
            g.label + " " + f.label,
            (i, v) => ({
              ...i,
              rows: {
                ...i.rows,
                [g.key]: initialRows.map((row, n) =>
                  n ? row : { ...row, [f.key]: v },
                ),
              },
            }),
            f.min ?? 0,
          ]);
    }
    assert.ok(targets.length);
    for (const [label, set, min] of targets)
      for (const bad of ["", String(Math.min(-1, min - 1)), "abc"])
        assert.throws(
          () => calculate(x.id, set(d, bad)),
          Error,
          label + " accepted '" + bad + "'",
        );
  });

test("specs registry includes every extra spec", () => {
  for (const x of extras) assert.equal(specs[x.id], x.spec);
});
