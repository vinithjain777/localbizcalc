import {
  dimensions,
  n,
  pct,
  type Dimension,
  type Field,
} from "../../calc-fields";
import type { Ctx, Diagram } from "../../calc-ctx";
import type { ExtraCalc } from "../types";
import { sources } from "../shared";

type Pair = [string, string];
type Job = {
  id: string;
  name: string;
  group: string;
  description: string;
  related: string[];
  fields: [Field, string][];
  advanced?: string[];
  secondary: string;
  measurementOnly?: boolean;
  formula: string;
  equations: Pair[];
  example: string;
  reference: [string, string, Pair[]];
  limits: string;
  interpretation: string;
  mistakes: string[];
  faq: Pair[];
  source?: { title: string; url: string };
  solve: (c: Ctx) => Diagram;
};

export const waste: [Field, string] = [
  pct("waste", "Extra material (%)", 10),
  "Add a percentage for cuts or spares before rounding the order.",
];

export function price(
  label: string,
  value: number,
  dim?: Dimension,
  key = "price",
): [Field, string] {
  return [
    n(key, label + (dim ? "" : " ($)"), value, dim),
    "Enter the supplier rate in USD for the stated unit. Use zero for a quantity-only estimate.",
  ];
}

export function cost(c: Ctx, ...items: [string, number, string, number][]) {
  let total = 0;
  for (const item of items) {
    c.detail(...item);
    total += item[1] * item[3];
    c.step(
      `${item[0]} costs ${c.f(item[1])} ${item[2]} × $${c.f(item[3])} = $${c.f(item[1] * item[3])}.`,
    );
  }
  c.total("Estimated cost", total);
}

export function bars(
  title: string,
  caption: string,
  ...items: [string, number][]
): Diagram {
  return {
    kind: "bars",
    title,
    caption,
    description: caption,
    labels: items.map(([label]) => label),
    ratios: items.map(([, value]) => value),
  };
}

export function job(j: Job): ExtraCalc {
  const name = j.name + " Calculator";
  const fields = j.fields.map(([field]) => field);
  const advanced = fields
    .filter(
      (f) =>
        f.key === "waste" ||
        /price$/i.test(f.key) ||
        j.advanced?.includes(f.key),
    )
    .map((f) => f.key);
  const instructions = j.fields
    .filter(([f]) => !advanced.includes(f.key))
    .map(([, tip]) => tip);
  return {
    id: j.id,
    name,
    group: j.group,
    category: "construction-calculators",
    keyword: name.toLowerCase(),
    description: j.description,
    snippet: j.description,
    related: j.related,
    spec: { fields },
    help: Object.fromEntries(j.fields.map(([f, tip]) => [f.key, tip])),
    settings: {
      advanced,
      secondary: j.secondary,
      scope: j.limits,
      measure: instructions[0],
      estimate: !j.measurementOnly,
    },
    compute(c) {
      j.solve(c);
    },
    diagram: j.solve,
    guide: {
      formula: j.formula,
      example: j.example,
      limits: j.limits,
      steps: [
        ...instructions,
        ...(advanced.length
          ? [
              "Open advanced inputs and pricing to check " +
                fields
                  .filter((f) => advanced.includes(f.key))
                  .map((f) => f.label.toLowerCase())
                  .join(", ") +
                ".",
            ]
          : []),
        j.interpretation,
      ],
      faq: j.faq,
    },
    method: {
      equations: j.equations,
      variables: fields.map((f) => [
        f.key === "waste" ? "w" : "\\mathrm{" + f.key + "}",
        f.key === "waste"
          ? "Extra material as a decimal, e.g. 10% = 0.10."
          : f.label +
            (f.dim
              ? " (" + dimensions[f.dim].slice(0, 2).join(" or ") + ")"
              : ""),
      ]),
      interpretation: j.interpretation,
      referenceTitle: j.name + " examples",
      referenceHeaders: [j.reference[0], j.reference[1]],
      referenceRows: j.reference[2],
      mistakes: j.mistakes,
      sources: j.source
        ? [j.source, sources.nistConversions]
        : [sources.nistConversions],
    },
  };
}
