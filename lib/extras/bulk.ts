import { n, pos, select, type Field } from "../calc-fields";
import type { Ctx } from "../calc-ctx";
import type { Method } from "../method-type";
import type { CalcGuide, ExtraCalc } from "./types";
import {
  areaGroup,
  areaHelp,
  prism,
  rowArea,
  shapeSummary,
  shapeVisible,
  totalArea,
  wasteHelp,
} from "./shared";

export type Basis = "Per ton" | "Per cubic yard" | "Per bag";
type BulkCfg = {
  id: string;
  name: string;
  keyword: string;
  description: string;
  snippet: string;
  related: string[];
  noun: string;
  depth: number;
  wasteLabel: string;
  waste: number;
  bases: Basis[];
  /** Planning density in lb/ft³. Omit for materials sold only by volume. */
  density?: number;
  tonPrice?: number;
  yardPrice?: number;
  bagVol?: number;
  bagPrice?: number;
  secondary?: string;
  measure: string;
  scope: string;
  tip?: string;
  help?: Record<string, string>;
  guide: CalcGuide;
  method: Method;
};

export function bulk(cfg: BulkCfg): ExtraCalc {
  const multi = cfg.bases.length > 1,
    has = (b: Basis) => cfg.bases.includes(b);
  const fields: Field[] = [
    n("waste", cfg.wasteLabel, cfg.waste, undefined, 0, 100),
  ];
  if (multi) fields.push(select("basis", "Pricing method", cfg.bases));
  if (cfg.density)
    fields.push(
      pos("density", "Planning density of the " + cfg.noun, cfg.density, "density"),
    );
  if (has("Per ton"))
    fields.push(n("tonPrice", "Price per ton", cfg.tonPrice ?? 0, "tonPrice"));
  if (has("Per cubic yard"))
    fields.push(
      n("yardPrice", "Price per cubic yard", cfg.yardPrice ?? 0, "yardPrice"),
    );
  if (has("Per bag")) {
    fields.push(pos("bagVol", "Volume of one bag", cfg.bagVol ?? 2, "volume"));
    fields.push(n("bagPrice", "Price per bag ($)", cfg.bagPrice ?? 0));
  }
  fields.push(n("delivery", "Delivery or hauling fee ($)", 0));
  return {
    id: cfg.id,
    name: cfg.name,
    group: "Landscaping & earthworks",
    category: "construction-calculators",
    keyword: cfg.keyword,
    description: cfg.description,
    snippet: cfg.snippet,
    related: cfg.related,
    spec: {
      fields,
      groups: [areaGroup({ depth: { label: "Layer depth", initial: cfg.depth } })],
      tip: cfg.tip,
    },
    help: {
      ...areaHelp,
      waste: wasteHelp,
      basis: "Choose how your supplier prices the " + cfg.noun + ".",
      density:
        "Weight of one cubic unit of loose " +
        cfg.noun +
        ". The default is a planning value, so replace it with your supplier's figure.",
      tonPrice: "Delivered or pickup price for one ton (metric: one tonne).",
      yardPrice: "Delivered or pickup price for one cubic yard (metric: m³).",
      bagVol: "Volume printed on the bag label.",
      bagPrice: "Price for one bag.",
      delivery: "One-time delivery, hauling or minimum-load charge for the order.",
      ...cfg.help,
    },
    settings: {
      advanced: [
        "density",
        "tonPrice",
        "yardPrice",
        "bagVol",
        "bagPrice",
        "delivery",
      ],
      secondary: cfg.secondary ?? "Volume to order",
      measure: cfg.measure,
      scope: cfg.scope,
    },
    visible: (key, d) => {
      if (!shapeVisible(key, d)) return false;
      if (!multi) return true;
      if (key === "tonPrice") return d.basis === "Per ton";
      if (key === "yardPrice") return d.basis === "Per cubic yard";
      if (key === "bagVol" || key === "bagPrice") return d.basis === "Per bag";
      return true;
    },
    compute: (c: Ctx) => {
      const rows = c.rows.areas;
      const area = totalArea(c);
      const ft3 = c.sum(
        rows,
        (r) => (rowArea(c, r) * c.rowUs("areas", r, "depth") * +r.qty) / 12,
      );
      const order = ft3 * c.up,
        yd = order / 27,
        m3 = order * 0.028316846592;
      const basis = multi ? c.v.basis : cfg.bases[0];
      const lb = cfg.density ? order * c.us("density") : 0,
        tons = lb / 2000,
        tonnes = (lb * 0.45359237) / 1000;
      c.step(
        "Add the plan area times layer depth for " +
          rows.length +
          " area" +
          (rows.length > 1 ? "s" : "") +
          " (" +
          shapeSummary(c) +
          "): " +
          c.f(ft3) +
          " ft³ before the allowance.",
      );
      c.step(
        "Apply " +
          c.v.waste +
          "%: " +
          c.f(ft3) +
          " × " +
          c.f(c.up) +
          " = " +
          c.f(order) +
          " ft³, which is " +
          c.f(yd) +
          " yd³ or " +
          c.f(m3) +
          " m³.",
      );
      let material = 0;
      if (basis === "Per ton") {
        const q = c.out("tonnage", tons);
        material = tons * c.us("tonPrice");
        c.step(
          c.f(order) +
            " ft³ × " +
            c.f(c.us("density")) +
            " lb/ft³ ÷ 2,000 = " +
            c.f(tons) +
            " US tons (" +
            c.f(tonnes) +
            " metric tonnes). Price by weight.",
        );
        c.detail(cfg.noun, q, c.unit("tonnage"), c.num("tonPrice"));
      } else if (basis === "Per cubic yard") {
        material = yd * c.us("yardPrice");
        c.step("Price " + c.f(yd) + " yd³ at the quoted cubic-yard rate.");
        c.detail(
          cfg.noun,
          c.out("yard", yd),
          c.unit("yard"),
          c.num("yardPrice"),
        );
      } else {
        const bags = c.ceil(order / c.us("bagVol"));
        material = bags * c.num("bagPrice");
        c.step(
          c.f(order) +
            " ft³ ÷ " +
            c.f(c.us("bagVol")) +
            " ft³ per bag rounds up to " +
            bags +
            " bags.",
        );
        c.detail(cfg.noun + " bags", bags, "bag", c.num("bagPrice"));
        c.line("Bags required", bags);
      }
      c.detail("Delivery or hauling", 1, "order", c.num("delivery"));
      c.line("Area covered", c.out("area", area), c.unit("area"));
      c.line("Volume to order", c.out("yard", yd), c.unit("yard"));
      c.line("Cubic feet", ft3 * c.up, "ft³");
      c.line("Cubic yards", yd, "yd³");
      c.line("Cubic meters", m3, "m³");
      if (cfg.density) {
        c.line("Weight (US tons)", tons, "ton");
        c.line("Weight (metric tonnes)", tonnes, "tonne");
      }
      c.money("Material cost", material);
      c.total("Estimated total", material + c.num("delivery"));
    },
    diagram: (c) =>
      prism(
        c,
        cfg.name.replace(" Calculator", "") + " layer",
        "Plan size and depth of the first entered area.",
      ),
    guide: cfg.guide,
    method: cfg.method,
  };
}
