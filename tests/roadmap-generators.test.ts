import test from "node:test";
import assert from "node:assert/strict";
import { roadmapGenerators } from "../lib/doc-generator-packs";
import { docPresets } from "../lib/doc-presets";
import { newDoc, totals, validateDoc } from "../lib/documents";
import { quantityOnlyKinds } from "../lib/documents";
import { findTool } from "../lib/registry";

const expected: Record<string, number> = {
  "credit-note-generator": 57,
  "expense-report-generator": 76,
  "material-list-generator": 873,
  "payment-request-generator": 1950,
  "timesheet-generator": 1187.5,
  "delivery-note-generator": 0,
  "packing-slip-generator": 0,
  "job-completion-certificate-generator": 0,
  "progress-report-generator": 0,
  "project-schedule-generator": 0,
};

test("roadmap document generators have unique editable presets and accurate examples", () => {
  assert.equal(Object.keys(roadmapGenerators).length, 10);
  for (const [slug, preset] of Object.entries(roadmapGenerators)) {
    assert.equal(docPresets[slug], preset);
    assert.ok(findTool(slug)?.related.length);
    assert.ok(preset.fields.length >= 3 && preset.items.length >= 2);
    assert.ok(preset.steps.length >= 3 && preset.faq.length >= 2);
    const doc = newDoc(preset);
    doc.date = "2026-12-05";
    assert.equal(validateDoc(doc, preset.kind), "", slug);
    assert.equal(totals(doc, preset.kind).find(([label]) => label === "Total")?.[1], expected[slug], slug);
    if (!quantityOnlyKinds.has(preset.kind))
      assert.match(preset.example, new RegExp(expected[slug].toLocaleString("en-US").replace(".", "\\.")));
  }
});

test("quantity-only documents list delivered or completed work without a price", () => {
  assert.equal(quantityOnlyKinds.size, 5);
  for (const [slug, preset] of Object.entries(roadmapGenerators)) {
    if (!quantityOnlyKinds.has(preset.kind)) continue;
    assert.equal(totals(newDoc(preset), preset.kind).at(-1)?.[1], 0, slug);
    assert.ok(preset.items.every((item) => item.price === 0), slug);
  }
});

test("a credit note is a positive adjustment linked to an original invoice", () => {
  const preset = roadmapGenerators["credit-note-generator"];
  const doc = newDoc(preset);
  assert.ok(doc.fields.some((f) => f.label === "Original invoice reference"));
  assert.ok(doc.items.every((i) => i.price >= 0));
  assert.equal(totals(doc, preset.kind).at(-1)?.[1], 57);
});
