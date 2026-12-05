import { count, g, n, pos, select, type Group } from "../calc-fields";
import type { Ctx, Diagram } from "../calc-ctx";
import type { Method } from "../method-type";

export const tex = String.raw;
// Every URL below was checked to resolve before it was added.
export const sources = {
  nist: {
    title: "NIST Special Publication 811: Guide for the Use of the International System of Units",
    url: "https://www.nist.gov/pml/special-publication-811",
  },
  nistConversions: {
    title: "NIST: Conversion factors for US customary and SI units",
    url: "https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors",
  },
  board: {
    title: "Board foot: definition and use (Wikipedia)",
    url: "https://en.wikipedia.org/wiki/Board_foot",
  },
  pitch: {
    title: "Roof pitch: slope notation and angles (Wikipedia)",
    url: "https://en.wikipedia.org/wiki/Roof_pitch",
  },
  cmu: {
    title: "Concrete masonry unit: nominal sizes (Wikipedia)",
    url: "https://en.wikipedia.org/wiki/Concrete_masonry_unit",
  },
  cylinder: {
    title: "Cylinder: volume and surface formulas (Wikipedia)",
    url: "https://en.wikipedia.org/wiki/Cylinder",
  },
  ellipse: {
    title: "Ellipse: area formula (Wikipedia)",
    url: "https://en.wikipedia.org/wiki/Ellipse",
  },
  cubicYard: {
    title: "Cubic yard: definition (Wikipedia)",
    url: "https://en.wikipedia.org/wiki/Cubic_yard",
  },
  squareFoot: {
    title: "Square foot: definition (Wikipedia)",
    url: "https://en.wikipedia.org/wiki/Square_foot",
  },
  linearFoot: {
    title: "Linear foot: definition (Wikipedia)",
    url: "https://en.wikipedia.org/wiki/Linear_foot",
  },
  foot: {
    title: "Foot (unit) (Wikipedia)",
    url: "https://en.wikipedia.org/wiki/Foot_(unit)",
  },
  inch: { title: "Inch (Wikipedia)", url: "https://en.wikipedia.org/wiki/Inch" },
  mulch: { title: "Mulch (Wikipedia)", url: "https://en.wikipedia.org/wiki/Mulch" },
  gravel: { title: "Gravel (Wikipedia)", url: "https://en.wikipedia.org/wiki/Gravel" },
  asphalt: {
    title: "Asphalt concrete (Wikipedia)",
    url: "https://en.wikipedia.org/wiki/Asphalt_concrete",
  },
  topsoil: { title: "Topsoil (Wikipedia)", url: "https://en.wikipedia.org/wiki/Topsoil" },
  sod: { title: "Sod (Wikipedia)", url: "https://en.wikipedia.org/wiki/Sod" },
  paver: { title: "Paver (Wikipedia)", url: "https://en.wikipedia.org/wiki/Paver" },
  plywood: { title: "Plywood (Wikipedia)", url: "https://en.wikipedia.org/wiki/Plywood" },
  siding: { title: "Siding (Wikipedia)", url: "https://en.wikipedia.org/wiki/Siding" },
  gutter: {
    title: "Rain gutter (Wikipedia)",
    url: "https://en.wikipedia.org/wiki/Rain_gutter",
  },
  baseboard: {
    title: "Baseboard (Wikipedia)",
    url: "https://en.wikipedia.org/wiki/Baseboard",
  },
  wallpaper: {
    title: "Wallpaper (Wikipedia)",
    url: "https://en.wikipedia.org/wiki/Wallpaper",
  },
  insulation: {
    title: "Thermal insulation (Wikipedia)",
    url: "https://en.wikipedia.org/wiki/Thermal_insulation",
  },
  rvalue: {
    title: "R-value (insulation) (Wikipedia)",
    url: "https://en.wikipedia.org/wiki/R-value_(insulation)",
  },
  cement: { title: "Cement (Wikipedia)", url: "https://en.wikipedia.org/wiki/Cement" },
  concrete: { title: "Concrete (Wikipedia)", url: "https://en.wikipedia.org/wiki/Concrete" },
  pool: {
    title: "Swimming pool (Wikipedia)",
    url: "https://en.wikipedia.org/wiki/Swimming_pool",
  },
};
export const wasteVar: [string, string] = [
  "w",
  "Entered waste percentage divided by 100. A 10% allowance gives w = 0.10.",
];
export const ceilVar: [string, string] = [
  tex`\lceil x\rceil`,
  "Round x upward to the next whole purchasing unit. A whole number stays unchanged.",
];
export const costVar: [string, string] = [
  "C",
  "Estimated material cost in US dollars, using the unit prices you enter.",
];
export type { Method };

export const SHAPES = ["Rectangle", "Circle", "Triangle"];
/** Repeating plan-area group; depth is optional for surface-only tools. */
export function areaGroup(
  opts: {
    label?: string;
    depth?: { label: string; initial: number };
    initial?: number;
  } = {},
): Group {
  const fields = [
    select("shape", "Shape", SHAPES),
    pos("length", "Length or triangle base", 20, "length"),
    pos("width", "Width or triangle height", 10, "length"),
    pos("diameter", "Diameter", 10, "length"),
  ];
  if (opts.depth)
    fields.push(pos("depth", opts.depth.label, opts.depth.initial, "small"));
  fields.push(count("qty", "Identical areas", 1));
  return g("areas", opts.label || "Area", fields, opts.initial ?? 1);
}
export function shapeVisible(key: string, d: Record<string, string>) {
  if (!d.shape) return true;
  if (key === "diameter") return d.shape === "Circle";
  if (key === "length" || key === "width") return d.shape !== "Circle";
  return true;
}
/** Plan area of one areaGroup row in ft², before the identical-area count. */
export function rowArea(c: Ctx, r: Record<string, string>) {
  const u = (k: string) => c.rowUs("areas", r, k);
  if (r.shape === "Circle") return Math.PI * (u("diameter") / 2) ** 2;
  if (r.shape === "Triangle") return 0.5 * u("length") * u("width");
  return u("length") * u("width");
}
/** Total plan area of every areaGroup row in ft², counting repeats. */
export function totalArea(c: Ctx) {
  return c.sum(c.rows.areas, (r) => rowArea(c, r) * +r.qty);
}
export const areaHelp = {
  shape: "Choose the outline that best matches this area. Split irregular areas into several shapes.",
  length: "Length of a rectangle, or the base of a triangle.",
  width: "Width of a rectangle, or the perpendicular height of a triangle.",
  diameter: "Distance across a circular area through its center.",
  depth: "Finished depth or thickness of the material layer.",
  qty: "Number of identical areas with these dimensions.",
};
export const wasteHelp =
  "Extra material for spillage, uneven ground and compaction, entered as a percentage of the base quantity.";
export const wastePct = n("waste", "Waste allowance (%)", 10, undefined, 0, 100);

export function shapeSummary(c: Ctx) {
  return c.rows.areas
    .map((r) =>
      r.shape === "Circle"
        ? "circle ⌀" + r.diameter + " " + c.unit("length")
        : r.shape + " " + r.length + " × " + r.width + " " + c.unit("length"),
    )
    .join("; ");
}
export function prism(
  c: Ctx,
  title: string,
  caption: string,
  depthKey = "depth",
): Diagram {
  const first = c.rows.areas[0];
  const round = first.shape === "Circle";
  const L = round ? +first.diameter : +first.length,
    W = round ? +first.diameter : +first.width;
  return {
    kind: "prism",
    title,
    description:
      "Isometric block showing the length, width and depth of the first entered area.",
    caption,
    labels: [
      (round ? "Diameter " : "Length ") + c.f(L) + " " + c.unit("length"),
      round ? "" : "Width " + c.f(W) + " " + c.unit("length"),
      "Depth " + first[depthKey] + " " + c.unit("small"),
    ],
    // Depth is an in/cm value, so convert it to the length unit for scale.
    ratios: [L, W, +first[depthKey] / (c.metric ? 100 : 12)],
  };
}
