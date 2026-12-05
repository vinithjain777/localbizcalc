import type { CalculationReport } from "./takeoff-math";
import { readable } from "./takeoff-math";
import { formatResult } from "./calculators";
export type ReportData = {
  title: string;
  slug: string;
  scope: string;
  system: string;
  inputs: [string, string][];
  result: CalculationReport;
};
export function reportSections(d: ReportData) {
  return [
    {
      heading: "Results",
      headers: ["Measure", "Value"],
      rows: d.result.lines.map((r) => [r.label, formatResult(r)]),
    },
    {
      heading: "Cost breakdown (USD)",
      headers: ["Item", "Quantity", "Unit", "Unit price", "Amount"],
      rows: d.result.costs.map((r) => [
        r.name,
        readable(r.quantity),
        r.unit,
        "$" + readable(r.rate),
        formatResult({ label: "", value: r.amount, unit: "$" }),
      ]),
    },
    {
      heading: "Calculation steps",
      headers: ["Step", "Working"],
      rows: d.result.steps.map((s, i) => [String(i + 1), s]),
    },
    {
      heading: "Inputs and assumptions",
      headers: ["Input", "Value"],
      rows: d.inputs,
    },
    { heading: "Scope", headers: ["Included and excluded"], rows: [[d.scope]] },
  ].filter((s) => s.rows.length);
}
export function reportText(d: ReportData) {
  return [
    d.title,
    d.system,
    ...reportSections(d).flatMap((s) => [
      s.heading,
      s.headers.join(" | "),
      ...s.rows.map((r) => r.join(" | ")),
    ]),
  ].join("\n");
}
