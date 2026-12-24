import {
  wholeUnits,
  readable,
  type CalculationReport,
  type CostRow,
} from "./takeoff-math";
import { fenceTakeoff } from "./fence-takeoff";
import { round } from "./round";
import {
  dimensions,
  fieldBounds,
  n,
  pos,
  count,
  pct,
  select,
  txt,
  g,
  type Data,
  type Field,
  type Group,
  type Inputs,
  type Spec,
  type System,
} from "./calc-fields";
import { makeCtx, type Diagram } from "./calc-ctx";
import { extraById, extras } from "./extras";
export type { Data, Field, Group, Inputs, System };
const length = pos("length", "Length", 16, "length"),
  width = pos("width", "Width", 12, "length"),
  height = pos("height", "Height", 8, "length"),
  waste = pct("waste", "Waste allowance (%)", 10);
const room = [length, width],
  walls = [...room, height];
const openings = g(
  "openings",
  "Opening",
  [
    txt("name", "Opening name", "Door"),
    pos("width", "Width", 3, "length"),
    pos("height", "Height", 7, "length"),
    count("qty", "Count", 1),
  ],
  0,
);
export const specs: Record<string, Spec> = {
  drywall: {
    fields: [
      select("mode", "Wall measurements", [
        "Rectangular room",
        "Individual walls",
      ]),
      ...walls,
      select("ceiling", "Include room ceiling", ["Yes", "No"]),
      pos("sheetW", "Sheet width", 4, "length"),
      pos("sheetL", "Sheet length", 8, "length"),
      waste,
      n("price", "Price per sheet ($)", 16),
    ],
    groups: [g("walls", "Wall", [length, height], 1), openings],
  },
  fence: {
    fields: [
      pos("height", "Fence height", 6, "length"),
      pos("section", "Panel or section length", 8, "length"),
      pos("spacing", "Maximum post spacing", 8, "length"),
      count("rails", "Separately purchased rails per bay", 2, 0),
      pos("picket", "Picket width", 5.5, "small"),
      n("gap", "Picket gap", 0.5, "small"),
      select("style", "Infill material", ["Pickets", "Panels"]),
      n("postPrice", "Price per post ($)", 22),
      n("railPrice", "Price per rail ($)", 8),
      n("picketPrice", "Price per picket ($)", 3),
      n("panelPrice", "Price per panel ($)", 55),
      n("gatePrice", "Price per gate ($)", 100),
      pct("waste", "Spare rails and infill (%)", 0),
    ],
    groups: [
      g("runs", "Straight run", [
        pos("length", "Run length", 48, "length"),
        n("bearing", "Compass bearing (°)", 90, undefined, 0, 360),
        select("end", "Ending post", ["New end post", "Close to first post"]),
        select("shared", "Starting post", [
          "New end post",
          "Share preceding end post",
        ]),
      ]),
      g(
        "gates",
        "Gate",
        [
          count("run", "Run number", 1),
          n("at", "Start distance from run start", 16, "length"),
          pos("width", "Gate width", 4, "length"),
        ],
        0,
      ),
    ],
    tip: "Start a new run at each corner. Gates use their own end posts. Enter stock prices suitable for the selected height.",
  },
  tile: {
    fields: [
      ...room,
      pos("tileL", "Tile length", 12, "small"),
      pos("tileW", "Tile width", 12, "small"),
      count("box", "Tiles per box", 10),
      waste,
      select("basis", "Purchase by", ["Box", "Tile"]),
      n("price", "Price per selected unit ($)", 20),
    ],
  },
  flooring: {
    fields: [
      select("surface", "Flooring material", [
        "Luxury vinyl",
        "Laminate",
        "Engineered wood",
        "Hardwood",
      ]),
      pos("box", "Box coverage", 24, "area"),
      waste,
      n("price", "Material price", 3, "areaPrice"),
      n("install", "Installation rate", 2, "areaPrice"),
    ],
    groups: [
      g("rooms", "Room", [txt("name", "Room name", "Living room"), ...room]),
    ],
  },
  decking: {
    fields: [
      ...room,
      pos("boardL", "Board length", 12, "length"),
      pos("boardW", "Board face width", 5.5, "small"),
      n("gap", "Gap between boards", 0.125, "small"),
      waste,
      n("price", "Price per board ($)", 18),
    ],
    tip: "Material estimate only. Boards run parallel to the deck length. Confirm spans, fasteners and structural design separately.",
  },
  concrete: {
    fields: [
      waste,
      pos("yield", "Manufacturer’s yield per bag", 0.6, "volume"),
      select("basis", "Pricing method", ["Per bag", "Per unit volume"]),
      n("price", "Price per bag ($)", 6),
      n("volumePrice", "Bulk concrete price", 5, "volumePrice"),
    ],
    groups: [
      g("sections", "Concrete section", [
        select("shape", "Shape", [
          "Rectangular slab",
          "Circular slab",
          "Footing",
          "Cylindrical column",
        ]),
        length,
        width,
        pos("diameter", "Diameter", 3, "length"),
        pos("depth", "Thickness or depth", 4, "small"),
        count("qty", "Identical sections", 1),
      ]),
    ],
  },
  roofing: {
    fields: [
      waste,
      pos("coverage", "Coverage per bundle", 33.33, "area"),
      n("price", "Price per bundle ($)", 38),
    ],
    groups: [
      g("sections", "Roof footprint", [
        ...room,
        n("pitch", "Rise per 12 units of run", 6),
        n("overhang", "Overhang on each side", 1, "length"),
      ]),
    ],
  },
  paint: {
    fields: [
      ...walls,
      count("coats", "Coats", 2),
      pos("coverage", "Manufacturer’s paint coverage", 350, "coverage"),
      n("price", "Paint price", 40, "liquidPrice"),
    ],
    groups: [openings],
  },
  carpet: {
    fields: [
      ...room,
      pos("roll", "Roll width", 12, "length"),
      waste,
      n("price", "Carpet price", 3, "areaPrice"),
      n("install", "Installation rate", 2, "areaPrice"),
    ],
  },
  "material-cost": {
    fields: [
      n("shipping", "Shipping ($)", 0),
      pct("tax", "Material tax (%)", 0),
    ],
    groups: [
      g("items", "Material", [
        txt("name", "Description", "Drywall sheets"),
        pos("qty", "Quantity", 10),
        txt("unit", "Unit", "sheets"),
        n("price", "Unit price ($)", 16),
        waste,
      ]),
    ],
  },
  markup: {
    fields: [
      select("mode", "Calculate from", [
        "Cost and markup",
        "Cost and selling price",
      ]),
      n("cost", "Cost ($)", 100),
      pct("markup", "Desired markup (%)", 25, 100000),
      n("selling", "Selling price ($)", 125),
    ],
  },
  "profit-margin": {
    fields: [
      n("revenue", "Revenue ($)", 125),
      n("cost", "Cost ($)", 100),
      pct("margin", "Desired profit margin (%)", 20, 99.99999),
    ],
  },
  "labor-cost": {
    fields: [
      count("workers", "Workers", 2),
      n("hours", "Regular hours per worker", 40),
      n("overtime", "Overtime hours per worker", 0),
      n("wage", "Hourly wage ($)", 25),
      n("multiplier", "Overtime multiplier", 1.5),
      pct("employer", "Employer costs (% of wages)", 8),
      n("benefits", "Team benefits for period ($)", 100),
      n("overhead", "Allocated overhead ($)", 75),
    ],
  },
  "hourly-rate": {
    fields: [
      n("income", "Annual income goal ($)", 60000),
      n("expenses", "Annual expenses ($)", 12000),
      n("weeks", "Working weeks per year", 48, undefined, 1, 52),
      pos("hours", "Working hours per week", 40),
      n("util", "Billable utilization (%)", 75, undefined, 0.001, 100),
    ],
  },
  "freelance-rate": {
    fields: [
      n("income", "Annual income target ($)", 60000),
      n("expenses", "Annual business expenses ($)", 12000),
      pos("hours", "Weekly billable hours", 30),
      n("vacation", "Vacation weeks", 4, undefined, 0, 51.99),
      pct("tax", "Tax reserve (% of revenue)", 20),
      pct("profit", "Target profit (% of revenue)", 10),
      pos("day", "Billable hours per day", 8),
    ],
  },
  "project-cost": {
    fields: [
      n("materials", "Materials ($)", 3000),
      n("labor", "Labor ($)", 2000),
      n("equipment", "Equipment ($)", 250),
      n("subs", "Subcontractors ($)", 0),
      n("transport", "Transportation ($)", 100),
      pct("overhead", "Overhead (% of direct costs)", 10),
      pct("contingency", "Contingency (%)", 5),
      pct("markup", "Markup (%)", 20, 100000),
    ],
  },
};
export const coreIds = Object.keys(specs);
for (const x of extras) specs[x.id] = x.spec;
export function unit(f: Field, sys: System) {
  return f.dim ? dimensions[f.dim][sys === "US" ? 0 : 1] : "";
}
export const rowDefaults = (fs: Field[]) =>
  Object.fromEntries(fs.map((f) => [f.key, f.initial]));
export function defaults(id: string): Inputs {
  const s = specs[id];
  return {
    system: "US",
    values: rowDefaults(s.fields),
    rows: Object.fromEntries(
      (s.groups || []).map((g) => [
        g.key,
        Array.from({ length: g.initial }, () => rowDefaults(g.fields)),
      ]),
    ),
  };
}
export function convert(id: string, input: Inputs, system: System): Inputs {
  if (input.system === system) return input;
  function change(fs: Field[], d: Data) {
    const v = { ...d };
    for (const f of fs)
      if (f.dim && v[f.key] !== "" && Number.isFinite(+v[f.key])) {
        const factor = dimensions[f.dim][2];
          const raw = +v[f.key];
          const source = fieldBounds(f, input.system);
          const target = fieldBounds(f, system);
          // Multiplication followed by division can cross a validation limit by one ULP.
          v[f.key] = String(
            raw === source.min ? target.min :
            raw === source.max ? target.max :
            system === "Metric" ? raw * factor : raw / factor,
          );
      }
    return v;
  }
  const s = specs[id];
  return {
    system,
    values: change(s.fields, input.values),
    rows: Object.fromEntries(
      (s.groups || []).map((g) => [
        g.key,
        input.rows[g.key].map((r) => change(g.fields, r)),
      ]),
    ),
  };
}
export function visible(id: string, key: string, d: Data) {
  const extra = extraById[id];
  if (extra) return extra.visible ? extra.visible(key, d) : true;
  if (id === "fence" && d.style) {
    if (["picket", "gap", "picketPrice"].includes(key))
      return d.style === "Pickets";
    if (key === "panelPrice") return d.style === "Panels";
  }
  if (id === "labor-cost" && key === "multiplier")
    return Number(d.overtime) > 0;
  if (id === "markup")
    return key !== (d.mode === "Cost and selling price" ? "markup" : "selling");
  if (id === "concrete") {
    if (key === "price") return d.basis === "Per bag";
    if (key === "volumePrice") return d.basis === "Per unit volume";
    if (d.shape) {
      const round = ["Circular slab", "Cylindrical column"].includes(d.shape);
      if (key === "diameter") return round;
      if (["width", "length"].includes(key)) return !round;
    }
  }
  if (id === "drywall" && d.mode === "Individual walls")
    return (
      key !== "height" &&
      (!["length", "width"].includes(key) || d.ceiling === "Yes")
    );
  return true;
}
export function activeGroups(id: string, v: Data) {
  const extra = extraById[id];
  return (specs[id].groups || []).filter((g) =>
    extra
      ? !extra.activeGroup || extra.activeGroup(g.key, v)
      : id !== "drywall" || g.key !== "walls" || v.mode === "Individual walls",
  );
}
export type Result = CalculationReport["lines"][number];
export function calculate(id: string, input: Inputs): CalculationReport {
  const spec = specs[id],
    v = input.values,
    rows = input.rows;
  function check(fs: Field[], d: Data, prefix = "") {
    for (const f of fs) {
      if (!visible(id, f.key, d)) continue;
      const { min, max } = fieldBounds(f, input.system);
      const raw =
          d[f.key] ??
          (id === "fence" && ["bearing", "end", "waste"].includes(f.key)
            ? f.initial
            : ""),
        x = Number(raw);
      if (
        f.choices
          ? !f.choices.includes(raw)
          : f.text
            ? !raw.trim()
            : raw.trim() === "" ||
              !Number.isFinite(x) ||
              x < min ||
              x > max ||
              (f.integer && !Number.isInteger(x))
      )
        throw Error(
          prefix +
            f.label +
            ": " +
            (f.choices
              ? "select a listed option."
              : f.text
                ? "enter a description."
                : raw.trim() === ""
                  ? "enter a value."
                  : f.integer && !Number.isInteger(x)
                    ? "enter a whole number."
                    : x < min
                      ? f.min === 1e-9 && x <= 0
                        ? "enter a value greater than zero."
                        : "minimum is " + readable(min) + "."
                      : x > max
                        ? "maximum is " + readable(max) + "."
                        : "enter a finite number."),
        );
    }
  }
  check(spec.fields, v);
  for (const g of activeGroups(id, v)) {
    if (g.initial > 0 && !rows[g.key]?.length)
      throw Error("Add at least one " + g.label.toLowerCase() + ".");
    (rows[g.key] || []).forEach((row, i) =>
      check(g.fields, row, g.label + " " + (i + 1) + " · "),
    );
  }
  const extra = extraById[id];
  if (extra) {
    const run = makeCtx(spec, input);
    extra.compute(run.ctx);
    return run.finish();
  }
  const metric = input.system === "Metric",
    area = metric ? "m²" : "ft²",
    vol = metric ? "m³" : "ft³",
    liquid = metric ? "L" : "gal",
    small = metric ? 100 : 12;
  const a = (k: string) => Number(v[k]),
    sum = (rs: Data[], fn: (r: Data) => number) =>
      rs.reduce((t, r) => t + fn(r), 0),
    ceil = wholeUnits,
    up = 1 + a("waste") / 100;
  const lines: Result[] = [];
  let amount = 0,
    primary = "";
  const steps: string[] = [],
    costs: CostRow[] = [];
  const detail = (name: string, quantity: number, unit: string, rate: number) =>
    costs.push({ name, quantity, unit, rate, amount: quantity * rate });
  const step = (text: string) => steps.push(text);
  const f = readable;
  const line = (label: string, value: number | null, unit = "") =>
      lines.push({ label, value, unit }),
    money = (label: string, x: number) => line(label, x, "$"),
    total = (label: string, x: number) => {
      amount = x;
      primary = label;
      money(label, x);
    };
  const openings = () =>
    sum(rows.openings || [], (r) => +r.width * +r.height * +r.qty);
  const net = (gross: number) => {
    if (openings() - gross > 8 * Number.EPSILON * Math.max(gross, openings()))
      throw Error("Openings exceed the measured wall area.");
    return Math.max(0, gross - openings());
  };
  const L = a("length"),
    W = a("width"),
    H = a("height"),
    P = a("price"),
    A = L * W;
  switch (id) {
    case "drywall": {
      const wall = net(
          v.mode === "Rectangular room"
            ? 2 * (L + W) * H
            : sum(rows.walls, (r) => +r.length * +r.height),
        ),
        ceiling = v.ceiling === "Yes" ? A : 0,
        adjusted = (wall + ceiling) * up,
        sheets = ceil(adjusted / (a("sheetW") * a("sheetL")));
      step(
        "Subtract " +
          f(openings()) +
          " " +
          area +
          " of openings from " +
          f(wall + openings()) +
          " " +
          area +
          " of walls. Add " +
          f(ceiling) +
          " " +
          area +
          " of ceiling.",
      );
      step(
        "Allow " +
          v.waste +
          "% for cuts: " +
          f(wall + ceiling) +
          " × " +
          f(up) +
          " = " +
          f(adjusted) +
          " " +
          area +
          ".",
      );
      step(
        "Divide by " +
          f(a("sheetW") * a("sheetL")) +
          " " +
          area +
          " per sheet and round up to " +
          sheets +
          " sheets.",
      );
      detail("Drywall sheets", sheets, "sheet", P);
      line("Net wall area", wall, area);
      line("Ceiling area", ceiling, area);
      line("Area with waste", adjusted, area);
      line("Drywall sheets", sheets);
      total("Material cost", sheets * P);
      break;
    }
    case "fence": {
      const t = fenceTakeoff(input),
        panels = v.style === "Panels",
        infill = panels ? t.bays : t.pickets,
        spares = 1 + Number(v.waste ?? 0) / 100;
      const boughtInfill = ceil(infill * spares),
        boughtRails = ceil(t.rails * spares);
      line("Fence height", H, metric ? "m" : "ft");
      line("Posts", t.posts);
      line("Fence sections", t.bays);
      line(panels ? "Panels" : "Pickets", infill);
      line("Rails", t.rails);
      line("Gates", rows.gates.length);
      for (const note of t.notes) step(note);
      step(
        t.newStarts +
          " starting posts + " +
          t.bays +
          " bays + " +
          rows.gates.length +
          " gates − " +
          t.closures +
          " closed ends = " +
          t.posts +
          " posts. " +
          t.shared +
          " shared joints reuse the preceding end.",
      );
      step(
        "Order " +
          boughtInfill +
          " " +
          (panels ? "panels" : "pickets") +
          " and " +
          boughtRails +
          " rails after " +
          (v.waste ?? 0) +
          "% spares, rounding each stock item up independently.",
      );
      detail("Posts", t.posts, "post", a("postPrice"));
      detail(
        panels ? "Panels" : "Pickets",
        boughtInfill,
        panels ? "panel" : "picket",
        a(panels ? "panelPrice" : "picketPrice"),
      );
      detail("Rails", boughtRails, "rail", a("railPrice"));
      detail("Gate assemblies", rows.gates.length, "gate", a("gatePrice"));
      total(
        "Material cost",
        costs.reduce((sum, row) => sum + row.amount, 0),
      );
      break;
    }
    case "tile": {
      const tiles = ceil((A * up) / ((a("tileL") * a("tileW")) / small ** 2)),
        boxes = ceil(tiles / a("box"));
      step(
        f(L) +
          " × " +
          f(W) +
          " = " +
          f(A) +
          " " +
          area +
          " measured. With " +
          v.waste +
          "% waste, cover " +
          f(A * up) +
          " " +
          area +
          ".",
      );
      step(
        "One tile covers " +
          f((a("tileL") * a("tileW")) / small ** 2) +
          " " +
          area +
          ". Round up to " +
          tiles +
          " tiles, or " +
          boxes +
          " complete boxes of " +
          v.box +
          ".",
      );
      detail(
        "Tile purchase",
        v.basis === "Box" ? boxes : tiles,
        v.basis.toLowerCase(),
        P,
      );
      line("Surface area", A, area);
      line("Tiles including waste", tiles);
      line("Boxes required", boxes);
      total("Material cost", P * (v.basis === "Box" ? boxes : tiles));
      break;
    }
    case "flooring": {
      const net = sum(rows.rooms, (r) => +r.length * +r.width),
        boxes = ceil((net * up) / a("box")),
        material = boxes * a("box") * P;
      for (const r of rows.rooms)
        step(
          r.name +
            ": " +
            f(+r.length) +
            " × " +
            f(+r.width) +
            " = " +
            f(+r.length * +r.width) +
            " " +
            area +
            ".",
        );
      step(
        f(net) +
          " × " +
          f(up) +
          " ÷ " +
          v.box +
          " = " +
          f((net * up) / a("box")) +
          " boxes; order " +
          boxes +
          ". Price installation on the measured area.",
      );
      detail(v.surface + " flooring", boxes * a("box"), area, P);
      detail("Installation", net, area, a("install"));
      line("Floor area", net, area);
      line("Area with waste", net * up, area);
      line("Boxes required", boxes);
      money("Material cost", material);
      money("Installation", net * a("install"));
      total("Estimated total", material + net * a("install"));
      break;
    }
    case "decking": {
      const runs = ceil((W * small + a("gap")) / (a("boardW") + a("gap"))),
        boards = ceil(runs * ceil(L / a("boardL")) * up);
      step(
        "Across the deck, (" +
          f(W * small) +
          " + " +
          v.gap +
          ") ÷ (" +
          v.boardW +
          " + " +
          v.gap +
          ") rounds up to " +
          runs +
          " rows.",
      );
      step(
        "Each row uses " +
          ceil(L / a("boardL")) +
          " stock lengths. Apply " +
          v.waste +
          "% waste and round up to " +
          boards +
          " boards.",
      );
      detail("Deck boards", boards, "board", P);
      line("Deck area", A, area);
      line("Board rows", runs);
      line("Boards with waste", boards);
      line("Purchased board length", boards * a("boardL"), metric ? "m" : "ft");
      total("Material cost", boards * P);
      break;
    }
    case "concrete": {
      const volume =
          sum(
            rows.sections,
            (r) =>
              (((["Circular slab", "Cylindrical column"].includes(r.shape)
                ? Math.PI * (+r.diameter / 2) ** 2
                : +r.length * +r.width) *
                +r.depth) /
                small) *
              +r.qty,
          ) * up,
        ft = metric ? volume / 0.028316846592 : volume,
        bags = ceil(volume / a("yield"));
      step(
        "Add " +
          rows.sections.length +
          " section volumes (including repeats): " +
          f(volume / up) +
          " " +
          vol +
          " before waste.",
      );
      step(
        "Allow " +
          v.waste +
          "%: " +
          f(volume) +
          " " +
          vol +
          ". Divide by " +
          f(a("yield")) +
          " " +
          vol +
          " per bag and round up to " +
          bags +
          " bags.",
      );
      detail(
        "Concrete mix",
        v.basis === "Per bag" ? bags : volume,
        v.basis === "Per bag" ? "bag" : vol,
        v.basis === "Per bag" ? P : a("volumePrice"),
      );
      line("Volume with waste", volume, vol);
      line("Cubic feet", ft, "ft³");
      line("Cubic yards", ft / 27, "yd³");
      line("Cubic meters", ft * 0.028316846592, "m³");
      line("Bags required", bags);
      total(
        "Estimated cost",
        v.basis === "Per bag" ? bags * P : volume * a("volumePrice"),
      );
      break;
    }
    case "roofing": {
      const net = sum(
          rows.sections,
          (r) =>
            (+r.length + 2 * +r.overhang) *
            (+r.width + 2 * +r.overhang) *
            Math.hypot(1, +r.pitch / 12),
        ),
        bundles = ceil((net * up) / a("coverage"));
      rows.sections.forEach((r, i) =>
        step(
          "Section " +
            (i + 1) +
            ": " +
            f((+r.length + 2 * +r.overhang) * (+r.width + 2 * +r.overhang)) +
            " " +
            area +
            " horizontal projection × " +
            f(Math.hypot(1, +r.pitch / 12)) +
            " pitch factor.",
        ),
      );
      step(
        f(net) +
          " × " +
          f(up) +
          " ÷ " +
          v.coverage +
          " = " +
          f((net * up) / a("coverage")) +
          " bundles; order " +
          bundles +
          ".",
      );
      detail("Roofing bundles", bundles, "bundle", P);
      line("Roof surface", net, area);
      line("Roofing squares", net / (metric ? 9.290304 : 100));
      line("Bundles with waste", bundles);
      total("Material cost", bundles * P);
      break;
    }
    case "paint": {
      const walls = net(2 * (L + W) * H),
        qty = (walls * a("coats")) / a("coverage");
      step(
        f(walls + openings()) +
          " " +
          area +
          " of walls − " +
          f(openings()) +
          " " +
          area +
          " of openings = " +
          f(walls) +
          " " +
          area +
          ".",
      );
      step(
        f(walls) +
          " × " +
          v.coats +
          " coats ÷ " +
          v.coverage +
          " coverage = " +
          f(qty) +
          " " +
          liquid +
          ". Price the exact volume before container rounding.",
      );
      detail("Finish paint", qty, liquid, P);
      line("Paintable wall area", walls, area);
      line("Paint required", qty, liquid);
      total("Estimated paint cost", qty * P);
      break;
    }
    case "carpet": {
      const qty =
        Math.min(ceil(W / a("roll")) * L, ceil(L / a("roll")) * W) *
        a("roll") *
        up;
      step(
        "Compare cut plans: " +
          ceil(W / a("roll")) +
          " strips × " +
          f(L) +
          " length or " +
          ceil(L / a("roll")) +
          " strips × " +
          f(W) +
          " length. Use the shorter total run.",
      );
      step(
        "Roll width × purchased run gives " +
          f(qty / up) +
          " " +
          area +
          " before " +
          v.waste +
          "% waste. Installation covers " +
          f(A) +
          " " +
          area +
          ".",
      );
      detail("Carpet rolls", qty, area, P);
      detail("Installation", A, area, a("install"));
      line("Floor area", A, area);
      line("Roll material with waste", qty, area);
      money("Material cost", qty * P);
      money("Installation", A * a("install"));
      total("Estimated total", qty * P + A * a("install"));
      break;
    }
    case "material-cost": {
      const subtotal = sum(rows.items, (r) => {
        const qty = +r.qty * (1 + +r.waste / 100);
          const cost = qty * +r.price;
        detail(r.name, qty, r.unit, +r.price);
        step(
          r.name +
            ": " +
            r.qty +
            " × (1 + " +
            r.waste +
            "/100) = " +
            f(qty) +
            " " +
            r.unit +
            " at $" +
            f(+r.price) +
            " each.",
        );
        money(r.name + " (" + r.qty + " " + r.unit + ")", cost);
        return cost;
      });
      detail("Tax on materials", 1, "charge", (subtotal * a("tax")) / 100);
      detail("Shipping", 1, "shipment", a("shipping"));
      step(
        "Apply " +
          v.tax +
          "% tax to $" +
          f(subtotal) +
          " of materials, then add $" +
          f(a("shipping")) +
          " freight.",
      );
      money("Materials subtotal", subtotal);
      money("Shipping", a("shipping"));
      money("Tax on materials", (subtotal * a("tax")) / 100);
      total(
        "Total material cost",
        subtotal * (1 + a("tax") / 100) + a("shipping"),
      );
      break;
    }
    case "markup":
    case "profit-margin": {
      const cost = a("cost"),
        rev =
          id === "profit-margin"
            ? a("revenue")
            : v.mode === "Cost and selling price"
              ? a("selling")
              : cost * (1 + a("markup") / 100),
        profit = rev - cost;
      if (id === "markup" && v.mode !== "Cost and selling price")
        step(
          "$" +
            f(cost) +
            " cost × (1 + " +
            v.markup +
            "/100) = $" +
            f(rev) +
            " selling price.",
        );
      detail("Cost basis", 1, "lot", cost);
      detail("Gross profit at entered price", 1, "lot", profit);
      step(
        "Selling price $" +
          f(rev) +
          " − cost $" +
          f(cost) +
          " = gross profit $" +
          f(profit) +
          ".",
      );
      step(
        "Divide profit by cost for markup (" +
          (cost ? f((profit / cost) * 100) + "%" : "undefined at zero cost") +
          ") and by revenue for margin (" +
          (rev ? f((profit / rev) * 100) + "%" : "undefined at zero revenue") +
          ").",
      );
      if (id === "profit-margin")
        step(
          "To retain " +
            v.margin +
            "% of sales, divide $" +
            f(cost) +
            " by " +
            f(1 - a("margin") / 100) +
            ".",
        );
      total(id === "markup" ? "Selling price" : "Revenue", rev);
      money("Gross profit", profit);
      line("Markup", cost ? (profit / cost) * 100 : null, "%");
      line("Profit margin", rev ? (profit / rev) * 100 : null, "%");
      if (id === "profit-margin")
        total("Required selling price", cost / (1 - a("margin") / 100));
      break;
    }
    case "labor-cost": {
      const wages =
          a("workers") *
          a("wage") *
          (a("hours") + (a("overtime") ? a("overtime") * a("multiplier") : 0)),
        extra = (wages * a("employer")) / 100 + a("benefits"),
        hours = a("workers") * (a("hours") + a("overtime"));
      detail(
        "Regular wages",
        a("hours") * a("workers"),
        "crew-hour",
        a("wage"),
      );
      if (a("overtime"))
        detail(
          "Overtime wages",
          a("overtime") * a("workers"),
          "crew-hour",
          a("wage") * a("multiplier"),
        );
      detail("Employer costs", 1, "period", (wages * a("employer")) / 100);
      detail("Team benefits", 1, "period", a("benefits"));
      detail("Overhead", 1, "period", a("overhead"));
      step(
        v.workers +
          " workers log " +
          f(hours) +
          " combined hours for $" +
          f(wages) +
          " in wages.",
      );
      step(
        "Add $" +
          f(extra) +
          " employment costs and $" +
          f(a("overhead")) +
          " overhead, then divide by crew-hours for the effective hourly rate.",
      );
      money("Direct wages", wages);
      money("Additional employment costs", extra);
      total("Total labor cost", wages + extra + a("overhead"));
      line("Effective hourly cost", hours ? amount / hours : null, "$");
      break;
    }
    case "hourly-rate": {
      const annual = a("income") + a("expenses");
      detail("Income goal", 1, "year", a("income"));
      detail("Operating expenses", 1, "year", a("expenses"));
      step(
        "Annual revenue needed: $" +
          f(a("income")) +
          " + $" +
          f(a("expenses")) +
          " = $" +
          f(annual) +
          ".",
      );
      step(
        v.weeks +
          " weeks × " +
          v.hours +
          " hours × " +
          v.util +
          "% = " +
          f((a("weeks") * a("hours") * a("util")) / 100) +
          " billable hours. Divide annual revenue by those hours.",
      );
      total(
        "Required hourly rate",
        annual / ((a("weeks") * a("hours") * a("util")) / 100),
      );
      money("Weekly revenue target", annual / a("weeks"));
      money("Monthly revenue target", annual / 12);
      break;
    }
    case "freelance-rate": {
      if (a("tax") + a("profit") >= 100)
        throw Error("Tax and profit reserves together must be below 100%.");
      const annual =
        (a("income") + a("expenses")) / (1 - (a("tax") + a("profit")) / 100);
      detail("Income target", 1, "year", a("income"));
      detail("Expenses", 1, "year", a("expenses"));
      detail("Tax reserve", 1, "year", (annual * a("tax")) / 100);
      detail("Profit reserve", 1, "year", (annual * a("profit")) / 100);
      step(
        "Keep " +
          f(100 - a("tax") - a("profit")) +
          "% of revenue for income and expenses. Gross up to $" +
          f(annual) +
          " per year.",
      );
      step(
        "Spread revenue over " +
          f(52 - a("vacation")) +
          " working weeks × " +
          v.hours +
          " billable hours, then multiply the hourly rate by " +
          v.day +
          " for a billable day.",
      );
      total(
        "Minimum hourly rate",
        annual / ((52 - a("vacation")) * a("hours")),
      );
      money("Daily rate", amount * a("day"));
      money("Monthly revenue target", annual / 12);
      break;
    }
    case "project-cost": {
      const direct = [
          "materials",
          "labor",
          "equipment",
          "subs",
          "transport",
        ].reduce((t, k) => t + a(k), 0),
        cost =
          direct * (1 + a("overhead") / 100) * (1 + a("contingency") / 100),
        sell = cost * (1 + a("markup") / 100);
      for (const k of ["materials", "labor", "equipment", "subs", "transport"])
        detail(
          spec.fields.find((f) => f.key === k)!.label.replace(" ($)", ""),
          1,
          "job",
          a(k),
        );
      detail("Overhead", 1, "job", (direct * a("overhead")) / 100);
      detail(
        "Contingency",
        1,
        "job",
        (direct * (1 + a("overhead") / 100) * a("contingency")) / 100,
      );
      detail("Markup", 1, "job", sell - cost);
      step(
        "Direct costs $" +
          f(direct) +
          " × " +
          f(1 + a("overhead") / 100) +
          " for overhead × " +
          f(1 + a("contingency") / 100) +
          " for contingency = $" +
          f(cost) +
          ".",
      );
      step(
        "Apply " +
          v.markup +
          "% markup to project cost for a price of $" +
          f(sell) +
          " and $" +
          f(sell - cost) +
          " estimated profit.",
      );
      money("Direct costs", direct);
      money("Total project cost", cost);
      total("Suggested selling price", sell);
      money("Estimated profit", sell - cost);
      line("Profit margin", sell ? ((sell - cost) / sell) * 100 : null, "%");
      break;
    }
    default:
      throw Error("Unknown calculator.");
  }
  if (lines.some((l) => l.value !== null && !Number.isFinite(l.value)))
    throw Error("Values exceed the calculator range.");
  if (costs.some((c) => ![c.amount, c.quantity, c.rate].every(Number.isFinite)))
    throw Error("Entered quantities exceed the report range.");
  if (id === "hourly-rate" || id === "freelance-rate")
    step(
      "Required rate: $" +
        f(amount) +
        " per billable hour, before rounding the displayed currency.",
    );
  else if (id !== "profit-margin" && id !== "markup")
    step(
      "The priced line items sum to $" +
        f(amount) +
        " for this estimate. Displayed unit prices and totals are rounded for reading.",
    );
  return { lines, amount, primary, steps, costs };
}
export function diagramFor(id: string, input: Inputs): Diagram {
  return extraById[id].diagram(makeCtx(specs[id], input).ctx);
}
export function formatResult(r: Result) {
  if (r.display !== undefined) return r.display;
  if (r.value === null) return "Undefined";
  if (r.unit !== "$" && Math.abs(r.value) > 0 && Math.abs(r.value) < 0.1) {
    return readable(r.value) + (r.unit ? " " + r.unit : "");
  }
  const formatted = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: r.unit === "$" ? 2 : 3,
    ...(r.unit === "$" ? { style: "currency", currency: "USD" } : {}),
  }).format(r.unit === "$" ? round(r.value) : r.value);
  return formatted + (r.unit && r.unit !== "$" ? " " + r.unit : "");
}
