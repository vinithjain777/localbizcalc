import test from "node:test";
import assert from "node:assert/strict";
import katex from "katex";
import { charts } from "../lib/charts";
import { formulas } from "../lib/formulas";
import { findTool, tools } from "../lib/registry";

test("chart ids are unique, slugged and registered", () => {
  assert.equal(new Set(charts.map((c) => c.id)).size, charts.length);
  for (const c of charts) {
    assert.match(c.id, /^[a-z0-9]+(-[a-z0-9]+)*-chart$/);
    const t = findTool(c.id);
    assert.ok(t && t.path === "/charts/" + c.id, c.id);
    assert.ok(c.snippet.length >= 80 && c.snippet.length <= 200, c.id);
    assert.ok(t.related.length >= 1, c.id + " needs a related tool");
  }
});
for (const c of charts)
  test(c.id + " tables are complete, unique and sourced", () => {
    assert.ok(c.tables.length >= 1);
    for (const field of Object.values(c.scope))
      assert.ok(field.trim().length > 3, c.id + " scope");
    for (const t of c.tables) {
      assert.ok(t.rows.length >= 3, c.id + " " + t.title);
      const keys = new Set<string>();
      for (const r of t.rows) {
        assert.equal(r.length, t.headers.length, c.id + " row " + r[0]);
        assert.ok(r.every((x) => x.trim() !== ""), c.id + " empty cell " + r[0]);
        const k = r.join("|");
        assert.ok(!keys.has(k), c.id + " duplicate row " + k);
        keys.add(k);
      }
    }
    assert.ok(c.howTo.length >= 2 && c.faq.length >= 2);
    assert.ok(c.sources.length >= 1);
    assert.ok(c.sources.every((s) => s.url.startsWith("https://")));
  });

test("formula guide ids are unique, slugged and registered", () => {
  assert.equal(new Set(formulas.map((f) => f.id)).size, formulas.length);
  for (const f of formulas) {
    assert.match(f.id, /^[a-z0-9]+(-[a-z0-9]+)*-formula$/);
    const t = findTool(f.id);
    assert.ok(t && t.path === "/formulas/" + f.id, f.id);
    assert.ok(f.snippet.length >= 80 && f.snippet.length <= 200, f.id);
    assert.ok(
      t.related.some((s) => s.endsWith("-calculator")),
      f.id + " should link to a calculator",
    );
  }
});
for (const f of formulas)
  test(f.id + " renders valid math and is complete", () => {
    assert.ok(f.equations.length >= 1 && f.variables.length >= 2);
    for (const [, tex] of f.equations)
      assert.match(katex.renderToString(tex, { output: "mathml" }), /<math/);
    for (const [symbol] of f.variables)
      assert.match(katex.renderToString(symbol, { output: "mathml" }), /<math/);
    assert.ok(f.example.length > 40 && /\d/.test(f.example));
    assert.ok(f.applications.length >= 2 && f.mistakes.length >= 2);
    assert.ok(f.faq.length >= 2);
    assert.ok(f.sources.every((s) => s.url.startsWith("https://")));
  });

test("every tool path is unique", () => {
  assert.equal(new Set(tools.map((t) => t.path)).size, tools.length);
  assert.equal(new Set(tools.map((t) => t.slug)).size, tools.length);
});
