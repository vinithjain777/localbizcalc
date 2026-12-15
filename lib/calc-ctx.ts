import {
  dimensions,
  type Data,
  type Dimension,
  type Field,
  type Inputs,
  type Spec,
} from "./calc-fields";
import {
  readable,
  wholeUnits,
  type CalculationReport,
  type CostRow,
} from "./takeoff-math";

export type DiagramKind =
  | "tank"
  | "bolt-circle"
  | "prism"
  | "plan"
  | "wall"
  | "roof"
  | "pipe"
  | "pool"
  | "ruler"
  | "gutter"
  | "bars";
// Plain data that the SVG component draws. ratios set the proportions (all in
// one length unit unless noted) and labels are the captions printed beside the
// shape. Empty label strings hide that caption.
//   prism : ratios [length, width, depth]   labels [length, width, depth]
//   tank  : ratios [depth fraction, volume fraction]  labels [depth, volume filled]
//   plan  : ratios [length, width]          labels [length, width, inside text]
//   wall  : ratios [length, height, stud/column spacing (0 none), course height (0 none)]
//           labels [length, height, spacing note]
//   roof  : ratios [run, rise]              labels [run, rise, slope text]
//   pipe  : ratios [length, diameter]       labels [length, diameter, volume text]
//   pool  : ratios [length, width, shallow depth, deep depth] labels [length, width, depth text]
//           variant "rectangle" | "oval" | "round"
//   ruler : ratios [total inches]           labels [measurement text]
//   gutter: ratios [run length, downspouts, sections] labels [length, downspouts, sections]
//   bars  : ratios [value per bar, up to 6]  labels [one caption per bar, same order]
export type Diagram = {
  kind: DiagramKind;
  variant?: string;
  title: string;
  description: string;
  caption: string;
  labels: string[];
  ratios: number[];
};
export type Ctx = {
  v: Data;
  rows: Record<string, Data[]>;
  metric: boolean;
  num: (key: string) => number;
  /** Top-level field value converted to US units. */
  us: (key: string) => number;
  /** Grouped-row field value converted to US units. */
  rowUs: (group: string, row: Data, key: string) => number;
  /** Convert a US value to the selected measurement system. */
  out: (dim: Dimension, usValue: number) => number;
  unit: (dim: Dimension) => string;
  up: number;
  ceil: (x: number) => number;
  sum: (rows: Data[], fn: (row: Data) => number) => number;
  f: (x: number) => string;
  line: (label: string, value: number | null, unit?: string, display?: string) => void;
  money: (label: string, value: number) => void;
  /** Money line that becomes the headline result and the estimate amount. */
  total: (label: string, value: number) => void;
  /** Non-money headline result for measurement tools. */
  main: (label: string, value: number, unit?: string, display?: string) => void;
  detail: (name: string, quantity: number, unit: string, rate: number) => void;
  step: (text: string) => void;
};

export function makeCtx(spec: Spec, input: Inputs) {
  const v = input.values,
    rows = input.rows,
    metric = input.system === "Metric";
  const find = (fields: Field[], key: string) => {
    const field = fields.find((f) => f.key === key);
    if (!field) throw Error("Unknown field " + key);
    return field;
  };
  const toUs = (f: Field, x: number) =>
    metric && f.dim ? x / dimensions[f.dim][2] : x;
  const lines: CalculationReport["lines"] = [],
    steps: string[] = [],
    costs: CostRow[] = [];
  let amount = 0,
    primary = "";
  const line: Ctx["line"] = (label, value, unit = "", display) =>
    void lines.push(display === undefined ? { label, value, unit } : { label, value, unit, display });
  const ctx: Ctx = {
    v,
    rows,
    metric,
    num: (k) => Number(v[k]),
    us: (k) => toUs(find(spec.fields, k), Number(v[k])),
    rowUs: (group, row, k) =>
      toUs(
        find(spec.groups!.find((x) => x.key === group)!.fields, k),
        Number(row[k]),
      ),
    out: (dim, x) => (metric ? x * dimensions[dim][2] : x),
    unit: (dim) => dimensions[dim][metric ? 1 : 0],
    up: spec.fields.some((f) => f.key === "waste")
      ? 1 + Number(v.waste) / 100
      : 1,
    ceil: wholeUnits,
    sum: (rs, fn) => rs.reduce((t, r) => t + fn(r), 0),
    f: readable,
    line,
    money: (label, x) => line(label, x, "$"),
    total: (label, x) => {
      line(label, x, "$");
      amount = x;
      primary = label;
    },
    main: (label, x, unit = "", display) => {
      line(label, x, unit, display);
      amount = x;
      primary = label;
    },
    detail: (name, quantity, unit, rate) =>
      void costs.push({ name, quantity, unit, rate, amount: quantity * rate }),
    step: (text) => void steps.push(text),
  };
  function finish(): CalculationReport {
    if (!primary && lines.length) primary = lines[0].label;
    if (lines.some((l) => l.value !== null && !Number.isFinite(l.value)))
      throw Error("Values exceed the calculator range.");
    if (
      costs.some((c) => ![c.amount, c.quantity, c.rate].every(Number.isFinite))
    )
      throw Error("Entered quantities exceed the report range.");
    return { lines, amount, primary, steps, costs };
  }
  return { ctx, finish };
}
