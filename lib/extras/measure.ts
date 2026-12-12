import { count, g, n, pos, select } from "../calc-fields";
import type { Ctx } from "../calc-ctx";
import type { ExtraCalc } from "./types";
import {
  areaGroup,
  areaHelp,
  ceilVar,
  costVar,
  prism,
  rowArea,
  shapeVisible,
  sources,
  tex,
  wasteHelp,
  wasteVar,
} from "./shared";

// Measurement calculators: square-footage, cubic-feet, cubic-yards,
// linear-feet, feet-and-inches, board-foot, pool-volume, roof-pitch,
// pipe-volume and cost-per-square-foot.

const GROUP = "Measurements & conversions";
const FT2_M2 = 0.09290304,
  FT3_M3 = 0.028316846592,
  GAL_FT3 = 231 / 1728,
  GAL_L = 3.785411784;
const pi = Math.PI;

const sourceGallon = {
  title: "Gallon: US liquid gallon definition (Wikipedia)",
  url: "https://en.wikipedia.org/wiki/Gallon",
};
const sourceSphere = {
  title: "Sphere: volume formula (Wikipedia)",
  url: "https://en.wikipedia.org/wiki/Sphere",
};
const sourceCone = {
  title: "Cone: volume formula (Wikipedia)",
  url: "https://en.wikipedia.org/wiki/Cone",
};
const sourceAcre = {
  title: "Acre: definition (Wikipedia)",
  url: "https://en.wikipedia.org/wiki/Acre",
};
const sourceSlope = {
  title: "Slope: gradient, angle and percent (Wikipedia)",
  url: "https://en.wikipedia.org/wiki/Slope",
};
const sourceWater = {
  title: "Properties of water: density (Wikipedia)",
  url: "https://en.wikipedia.org/wiki/Properties_of_water",
};
const sourcePipe = {
  title: "Pipe (fluid conveyance): inside and outside diameter (Wikipedia)",
  url: "https://en.wikipedia.org/wiki/Pipe_(fluid_conveyance)",
};
const sourceLumber = {
  title: "Dimensional lumber: nominal and actual sizes (Wikipedia)",
  url: "https://en.wikipedia.org/wiki/Dimensional_lumber",
};
const sourceCost = {
  title: "Cost estimate: methods and contingency (Wikipedia)",
  url: "https://en.wikipedia.org/wiki/Cost_estimate",
};

/* ---------------------------------------------------------------- square-footage */

const ADDED_ONLY = "Added shapes only (ignore Subtract rows)",
  NET_AREA = "Net area (added minus subtracted)";

function squareGroup() {
  const base = areaGroup({ label: "Shape" });
  return {
    ...base,
    fields: [
      base.fields[0],
      select("effect", "Effect on total", ["Add", "Subtract"]),
      ...base.fields.slice(1),
    ],
  };
}
function areaTotals(c: Ctx) {
  const part = (effect: boolean) =>
    c.sum(c.rows.areas, (r) =>
      (r.effect === "Subtract") === effect ? rowArea(c, r) * +r.qty : 0,
    );
  const added = part(false),
    cut = part(true),
    gross = c.v.basis === ADDED_ONLY;
  return { added, cut, net: gross ? added : added - cut, gross };
}
function describeShape(c: Ctx, r: Record<string, string>) {
  const sign = r.effect === "Subtract" ? "−" : "+",
    u = " " + c.unit("length"),
    size =
      r.shape === "Circle"
        ? "circle ⌀" + r.diameter + u
        : r.shape.toLowerCase() + " " + r.length + " × " + r.width + u;
  return sign + " " + (+r.qty > 1 ? r.qty + " × " : "") + size;
}

const squareFootage: ExtraCalc = {
  id: "square-footage",
  name: "Square Footage Calculator",
  group: GROUP,
  category: "construction-calculators",
  keyword: "square footage calculator",
  description:
    "Add rectangles, circles and triangles, subtract cut-outs, and read the total area in square feet, square yards, square meters and acres.",
  snippet:
    "Find the square footage of any room, lot or surface from rectangles, circles and triangles. Subtract openings and see yd², m² and acres, in US or metric.",
  related: ["cubic-feet", "linear-feet", "cost-per-square-foot"],
  spec: {
    fields: [select("basis", "Area to report", [NET_AREA, ADDED_ONLY])],
    groups: [squareGroup()],
    tip: "Split an irregular outline into rectangles, circles and triangles, then mark any hole or cut-out as Subtract.",
  },
  help: {
    ...areaHelp,
    basis:
      "Net area subtracts every Subtract row from the added shapes. Added shapes only ignores the Subtract rows, which gives the gross footprint.",
    effect:
      "Choose Add for a shape that counts toward the total, or Subtract for an opening, island or cut-out that must be removed from it.",
  },
  settings: {
    advanced: [],
    secondary: "Square feet",
    scope:
      "Includes the plan area of the entered shapes only. It does not add waste, material, slope or labor.",
    measure:
      "Measure each shape in the large unit shown beside the input. For a triangle, enter the base and its perpendicular height, not the slanted side.",
    estimate: false,
  },
  visible: shapeVisible,
  compute: (c) => {
    const t = areaTotals(c),
      rows = c.rows.areas;
    if (t.net <= 1e-9)
      throw Error(
        t.gross
          ? "Add at least one shape with the Add effect."
          : "The subtracted area must be smaller than the added area.",
      );
    const ft2 = t.net;
    c.step(
      "Area of each shape: " +
        rows.map((r) => describeShape(c, r)).join("; ") +
        ". Added " +
        c.f(c.out("area", t.added)) +
        " " +
        c.unit("area") +
        ", subtracted " +
        c.f(c.out("area", t.cut)) +
        " " +
        c.unit("area") +
        (t.gross ? " (ignored)." : "."),
    );
    c.step(
      (t.gross ? "Added area" : "Added minus subtracted") +
        " = " +
        c.f(ft2) +
        " ft², which is " +
        c.f(ft2 / 9) +
        " yd², " +
        c.f(ft2 * FT2_M2) +
        " m² and " +
        c.f(ft2 / 43560) +
        " acres.",
    );
    c.main("Total area", c.out("area", ft2), c.unit("area"));
    c.line("Added area", c.out("area", t.added), c.unit("area"));
    c.line("Subtracted area", c.out("area", t.cut), c.unit("area"));
    c.line("Square feet", ft2, "ft²");
    c.line("Square yards", ft2 / 9, "yd²");
    c.line("Square meters", ft2 * FT2_M2, "m²");
    c.line("Acres", ft2 / 43560, "acres");
  },
  diagram: (c) => {
    const r =
        c.rows.areas.find((x) => x.effect !== "Subtract") || c.rows.areas[0],
      round = r.shape === "Circle",
      L = round ? +r.diameter : +r.length,
      W = round ? +r.diameter : +r.width,
      u = c.unit("length");
    return {
      kind: "plan",
      title: "Plan of the first shape",
      description:
        "Rectangle drawn to the proportions of the first added shape, with its length and width and the total area.",
      caption:
        "The first added shape is drawn; the total counts every shape you entered.",
      labels: [
        (round ? "Diameter " : "Length ") + c.f(L) + " " + u,
        round ? "" : "Width " + c.f(W) + " " + u,
        "Total " + c.f(c.out("area", areaTotals(c).net)) + " " + c.unit("area"),
      ],
      ratios: [L, W],
    };
  },
  guide: {
    formula:
      "Find the area of each shape (length × width for a rectangle, π × (diameter ÷ 2)² for a circle, ½ × base × height for a triangle), multiply by the number of identical shapes, add the Add shapes and subtract the Subtract shapes. Divide square feet by 9 for square yards, by 43,560 for acres, or multiply by 0.09290304 for square meters.",
    example:
      "One 20 × 10 ft rectangle is 200 ft². That equals 22.22 yd², 18.58 m² and 0.0046 acres.",
    steps: [
      "Pick US or metric units, then enter each shape's dimensions and how many identical copies it has.",
      "Set the effect to Subtract for any opening, island or cut-out that should be removed from the total.",
      "Read the net area in your system plus the ft², yd², m² and acre equivalents.",
    ],
    limits:
      "The result is a flat plan area. It does not account for slope, wall height, curves other than a full circle, or any waste. Irregular outlines are only as accurate as the shapes you split them into.",
    faq: [
      [
        "How do I measure an L-shaped room?",
        "Split it into two rectangles, enter both as Add shapes and the sum is the room's area. Alternatively enter the enclosing rectangle and subtract the missing corner.",
      ],
      [
        "Should I subtract doors and windows?",
        "Only for wall or surface area you plan to cover. For a floor plan, closets and alcoves normally count, while a stair opening or a kitchen island is entered as Subtract.",
      ],
    ],
  },
  method: {
    equations: [
      [
        "Area of each shape",
        tex`A_{\text{rect}}=L\,W,\qquad A_{\text{circle}}=\pi\left(\frac{d}{2}\right)^{2},\qquad A_{\text{tri}}=\tfrac12\,b\,h`,
      ],
      [
        "Net area",
        tex`A_{\text{net}}=\sum_{i\in\text{add}} n_i\,A_i-\sum_{j\in\text{subtract}} n_j\,A_j`,
      ],
      [
        "Unit conversions",
        tex`A_{\text{yd}^2}=\frac{A}{9},\qquad A_{\text{m}^2}=0.09290304\,A,\qquad A_{\text{acre}}=\frac{A}{43{,}560}`,
      ],
    ],
    variables: [
      ["A_i", "Area of one shape in square feet before the repeat count."],
      ["L,W", "Length and width of a rectangle."],
      ["d", "Diameter of a circle, measured through its center."],
      ["b,h", "Base of a triangle and its perpendicular height."],
      ["n_i", "Number of identical copies of the shape."],
      [tex`A_{\text{net}}`, "Net area: the added shapes minus the subtracted shapes."],
    ],
    interpretation:
      "Use the net area for flooring, paint coverage or sod beds only after adding the waste factor your material needs. The yd², m² and acre lines let you compare the same area against supplier and survey units.",
    referenceTitle: "Common area conversions",
    referenceHeaders: ["Unit", "Equivalent"],
    referenceRows: [
      ["1 ft²", "0.09290304 m²"],
      ["1 yd²", "9 ft² = 0.83612736 m²"],
      ["1 m²", "10.7639 ft²"],
      ["1 acre", "43,560 ft² = 4,046.8564 m²"],
    ],
    mistakes: [
      "Measuring a triangle's slanted side instead of its perpendicular height.",
      "Entering a radius where the diameter is requested, which gives one quarter of the correct circle area.",
      "Forgetting to subtract openings or islands, so the net area is overstated.",
      "Mixing feet and inches in one input. Convert everything to the unit shown beside the field.",
    ],
    sources: [sources.squareFoot, sources.nistConversions, sourceAcre],
  },
};

/* ---------------------------------------------------------------- cubic-feet */

const SOLIDS = ["Box", "Cylinder", "Cone", "Sphere"];
function solidVolume(c: Ctx, r: Record<string, string>) {
  const u = (k: string) => c.rowUs("items", r, k);
  const disc = () => pi * (u("diameter") / 2) ** 2;
  if (r.shape === "Cylinder") return disc() * u("height");
  if (r.shape === "Cone") return (disc() * u("height")) / 3;
  if (r.shape === "Sphere") return (4 / 3) * pi * (u("diameter") / 2) ** 3;
  return u("length") * u("width") * u("height");
}
function totalSolids(c: Ctx) {
  return c.sum(c.rows.items, (r) => solidVolume(c, r) * +r.qty);
}

const cubicFeet: ExtraCalc = {
  id: "cubic-feet",
  name: "Cubic Feet Calculator",
  group: GROUP,
  category: "construction-calculators",
  keyword: "cubic feet calculator",
  description:
    "Find the volume of boxes, cylinders, cones and spheres in cubic feet, with cubic yard, cubic meter, liter and gallon equivalents.",
  snippet:
    "Calculate cubic feet for a box, cylinder, cone or sphere from its dimensions. See cubic yards, cubic meters, liters and US gallons, in US or metric units.",
  related: ["cubic-yards", "square-footage", "pool-volume"],
  spec: {
    fields: [
      n("fill", "Filled to (% of capacity)", 100, undefined, 0.001, 100),
    ],
    groups: [
      g(
        "items",
        "Item",
        [
          select("shape", "Shape", SOLIDS),
          pos("length", "Length", 10, "length"),
          pos("width", "Width", 4, "length"),
          pos("height", "Height", 3, "length"),
          pos("diameter", "Diameter", 4, "length"),
          count("qty", "Identical items", 1),
        ],
        1,
      ),
    ],
    tip: "Enter the percentage of total capacity occupied, not the percentage of tank height. The two differ for many shapes.",
  },
  help: {
    fill: "Percentage of full volume occupied, not liquid height. Use 100 for full capacity; the percentage scales every item equally.",
    shape: "Pick the solid that best matches the container or space. A cone has a flat circular base and comes to a point.",
    length: "Length of a box.",
    width: "Width of a box, measured at right angles to its length.",
    height:
      "Height of a box, or the height of a cylinder or cone measured along its axis.",
    diameter: "Distance across a cylinder, cone base or sphere through its center.",
    qty: "Number of identical items with these dimensions.",
  },
  settings: {
    advanced: [],
    secondary: "Cubic yards",
    scope:
      "Includes the geometric volume of the entered solids. Wall thickness, material allowances and contents density are separate.",
    measure:
      "Measure the inside dimensions if you want the capacity of a container, or the outside dimensions for the space it occupies.",
    estimate: false,
  },
  visible: (key, d) => {
    if (!d.shape) return true;
    if (key === "length" || key === "width") return d.shape === "Box";
    if (key === "height") return d.shape !== "Sphere";
    if (key === "diameter") return d.shape !== "Box";
    return true;
  },
  compute: (c) => {
    const rows = c.rows.items,
      full = totalSolids(c),
      ft3 = (full * +c.v.fill) / 100;
    c.step(
      "Volume of each item: " +
        rows
          .map(
            (r) =>
              (+r.qty > 1 ? r.qty + " × " : "") +
              r.shape.toLowerCase() +
              " " +
              c.f(solidVolume(c, r)) +
              " ft³",
          )
          .join("; ") +
        ". Full capacity " +
        c.f(full) +
        " ft³.",
    );
    c.step(
      "At " +
        c.f(+c.v.fill) +
        "% full the volume is " +
        c.f(ft3) +
        " ft³, which is " +
        c.f(ft3 / 27) +
        " yd³, " +
        c.f(ft3 * FT3_M3) +
        " m³ and " +
        c.f(ft3 / GAL_FT3) +
        " US gallons.",
    );
    c.main("Volume", c.out("volume", ft3), c.unit("volume"));
    c.line("Full capacity", c.out("volume", full), c.unit("volume"));
    c.line("Cubic feet", ft3, "ft³");
    c.line("Cubic yards", ft3 / 27, "yd³");
    c.line("Cubic meters", ft3 * FT3_M3, "m³");
    c.line("Liters", ft3 * FT3_M3 * 1000, "L");
    c.line("US gallons", ft3 / GAL_FT3, "gal");
  },
  diagram: (c) => {
    const r = c.rows.items[0],
      u = c.unit("length"),
      ft3 = c.out("volume", (totalSolids(c) * +c.v.fill) / 100),
      vol = c.f(ft3) + " " + c.unit("volume");
    if (r.shape === "Box")
      return {
        kind: "prism",
        title: "Box volume",
        description:
          "Isometric block showing the length, width and height of the first item.",
        caption: "The first item is drawn; the volume adds every item.",
        labels: [
          "Length " + r.length + " " + u,
          "Width " + r.width + " " + u,
          "Height " + r.height + " " + u,
        ],
        ratios: [+r.length, +r.width, +r.height],
      };
    const sphere = r.shape === "Sphere",
      d = +r.diameter;
    return {
      kind: "pipe",
      title: r.shape + " volume",
      description:
        "Side view of the first item as a cylinder-style outline with its height and diameter." +
        (r.shape === "Cylinder"
          ? ""
          : " The " + r.shape.toLowerCase() + " is shown as its bounding cylinder."),
      caption: "The first item is drawn; the volume adds every item.",
      labels: [
        (sphere ? "" : "Height " + r.height + " " + u),
        "Diameter " + r.diameter + " " + u,
        vol,
      ],
      ratios: [sphere ? d : +r.height, d],
    };
  },
  guide: {
    formula:
      "A box is length × width × height. A cylinder is π × (diameter ÷ 2)² × height, a cone is one third of the matching cylinder, and a sphere is 4⁄3 × π × (diameter ÷ 2)³. Multiply by the number of identical items and by the fill percentage. Divide cubic feet by 27 for cubic yards.",
    example:
      "A box 10 ft long, 4 ft wide and 3 ft high holds 10 × 4 × 3 = 120 ft³. That is 4.44 yd³, 3.40 m³, 3,398 liters or 897.66 US gallons.",
    steps: [
      "Choose the shape for each item and enter its dimensions in the unit shown beside each input.",
      "Add the number of identical items and, for a partly filled container, the fill percentage.",
      "Read the volume in cubic feet and the yard, meter, liter and gallon equivalents.",
    ],
    limits:
      "The result is the geometric volume of ideal shapes. Fill is a percentage of full volume, not liquid depth: these percentages differ for a sphere, cone or horizontal cylinder. Wall thickness and irregular containers change real capacity.",
    faq: [
      [
        "How many cubic feet are in a cubic yard?",
        "A cubic yard is 3 ft × 3 ft × 3 ft, so it holds exactly 27 cubic feet. Divide cubic feet by 27 to convert.",
      ],
      [
        "Why is a cone one third of a cylinder?",
        "A cone with the same base and height as a cylinder fills exactly one third of it. That is why the cone formula divides the cylinder volume by three.",
      ],
    ],
  },
  method: {
    equations: [
      [
        "Volume of each solid",
        tex`V_{\text{box}}=LWH,\quad V_{\text{cyl}}=\pi\left(\frac d2\right)^{2}H,\quad V_{\text{cone}}=\frac13\pi\left(\frac d2\right)^{2}H,\quad V_{\text{sphere}}=\frac43\pi\left(\frac d2\right)^{3}`,
      ],
      [
        "Filled volume",
        tex`V=\frac{f}{100}\sum_i n_i\,V_i`,
      ],
      [
        "Conversions",
        tex`V_{\text{yd}^3}=\frac{V}{27},\quad V_{\text{m}^3}=0.028316846592\,V,\quad V_{\text{gal}}=\frac{1728\,V}{231}`,
      ],
    ],
    variables: [
      ["L,W,H", "Length, width and height in feet."],
      ["d", "Diameter in feet."],
      ["n_i", "Number of identical copies of item i."],
      ["f", "Fill level as a percentage of the full capacity."],
      ["V", "Volume in cubic feet."],
    ],
    interpretation:
      "The liter and gallon lines turn the cubic volume into a liquid capacity, which suits tanks and barrels. For bulk material, compare the cubic-yard line against the supplier's unit.",
    referenceTitle: "Cubic conversions",
    referenceHeaders: ["Volume", "Equivalent"],
    referenceRows: [
      ["1 ft³", "0.0370 yd³ = 28.3168 L"],
      ["1 yd³", "27 ft³ = 764.5549 L"],
      ["1 ft³", "7.4805 US gallons (231 in³ per gallon)"],
      ["1 m³", "1,000 L = 35.3147 ft³"],
    ],
    mistakes: [
      "Using the outside size of a tank when you need its inside capacity.",
      "Entering a radius where the diameter is expected, which cuts a round volume by a factor of four or eight.",
      "Forgetting to enter the height of a cylinder or cone separately from its diameter.",
    ],
    sources: [
      sources.cubicYard,
      sources.cylinder,
      sourceCone,
      sourceSphere,
      sourceGallon,
    ],
  },
};

/* ---------------------------------------------------------------- cubic-yards */

const cubicYards: ExtraCalc = {
  id: "cubic-yards",
  name: "Cubic Yards Calculator",
  group: GROUP,
  category: "construction-calculators",
  keyword: "cubic yards calculator",
  description:
    "Turn area and depth into cubic yards with an allowance, then count truck loads and price the delivered material.",
  snippet:
    "Calculate cubic yards from area and depth, add waste, count truck loads and estimate the cost with a per-yard price and delivery fee, in US or metric.",
  related: ["cubic-feet", "concrete", "gravel"],
  spec: {
    fields: [
      n("waste", "Waste allowance (%)", 5, undefined, 0, 100),
      pos("capacity", "Truck or trailer capacity", 10, "yard"),
      n("price", "Price per cubic yard", 45, "yardPrice"),
      n("deliveryLoad", "Delivery fee per load ($)", 0),
    ],
    groups: [areaGroup({ depth: { label: "Depth", initial: 4 } })],
    tip: "Ask the supplier how many yards one truck carries. Many deliveries are priced per load, which is why the load count matters.",
  },
  help: {
    ...areaHelp,
    depth: "Depth of material over the area, in inches (centimeters in metric).",
    waste: wasteHelp,
    capacity:
      "Volume one truck or trailer load carries. The default of 10 yd³ is a planning figure, so replace it with your supplier's load size.",
    price:
      "Price for one cubic yard (metric: one cubic meter) of the material before any delivery fee.",
    deliveryLoad:
      "Flat delivery charge applied to every load. Leave at 0 if delivery is included in the price.",
  },
  settings: {
    advanced: ["capacity", "price", "deliveryLoad"],
    secondary: "Cubic yards to order",
    scope:
      "Includes the volume with your allowance, the number of loads and the quoted material and delivery prices. Sales tax, spreading and labor are separate.",
    measure:
      "Measure each area's footprint in the large unit and enter its depth in the small unit. Split irregular areas into several shapes.",
  },
  visible: shapeVisible,
  compute: (c) => {
    const rows = c.rows.areas,
      ft3 = c.sum(
        rows,
        (r) => (rowArea(c, r) * c.rowUs("areas", r, "depth") * +r.qty) / 12,
      ),
      order = ft3 * c.up,
      yd = order / 27,
      loads = c.ceil(yd / c.us("capacity")),
      material = yd * c.us("price"),
      delivery = loads * c.num("deliveryLoad");
    c.step(
      "Sum area × depth for " +
        rows.length +
        " area" +
        (rows.length > 1 ? "s" : "") +
        ": " +
        c.f(ft3) +
        " ft³. With a " +
        c.f(+c.v.waste) +
        "% allowance that is " +
        c.f(order) +
        " ft³, or " +
        c.f(yd) +
        " yd³ (" +
        c.f(order * FT3_M3) +
        " m³).",
    );
    c.step(
      c.f(yd) +
        " yd³ ÷ " +
        c.f(c.us("capacity")) +
        " yd³ per load rounds up to " +
        loads +
        " load" +
        (loads === 1 ? "" : "s") +
        ". Material is " +
        c.f(yd) +
        " yd³ × the price per yard, plus " +
        loads +
        " × the fee per load.",
    );
    c.detail("Material", c.out("yard", yd), c.unit("yard"), c.num("price"));
    c.detail("Delivery", loads, "load", c.num("deliveryLoad"));
    c.line("Cubic feet before allowance", ft3, "ft³");
    c.line("Cubic feet to order", order, "ft³");
    c.line("Cubic yards to order", yd, "yd³");
    c.line("Cubic meters to order", order * FT3_M3, "m³");
    c.line("Loads required", loads);
    c.money("Material cost", material);
    c.money("Delivery cost", delivery);
    c.total("Estimated total", material + delivery);
  },
  diagram: (c) =>
    prism(
      c,
      "Material layer",
      "Plan size and depth of the first entered area.",
    ),
  guide: {
    formula:
      "Multiply each area by its depth in feet to get cubic feet, add the waste allowance, then divide by 27 to get cubic yards. Divide the yards by the truck capacity and round up for the number of loads. Cost is yards × price per yard plus loads × the delivery fee.",
    example:
      "A 20 × 10 ft area at 4 in deep holds 200 × (4 ÷ 12) = 66.67 ft³. A 5% allowance makes 70 ft³, or 2.59 yd³. That fits in 1 load of 10 yd³ and costs 2.59 × $45 = $116.67 before delivery.",
    steps: [
      "Enter the shape, size and depth of each area, plus an allowance for waste and settling.",
      "Enter your truck capacity and the price per cubic yard, and any delivery fee per load.",
      "Read the cubic yards to order, the load count and the estimated total.",
    ],
    limits:
      "Loose material compacts after spreading, so the allowance matters. Load sizes and prices are planning values, and suppliers may sell by weight rather than volume.",
    faq: [
      [
        "How do I convert cubic feet to cubic yards?",
        "Divide by 27, because a cubic yard is 3 ft × 3 ft × 3 ft. For example 70 ft³ is about 2.59 yd³.",
      ],
      [
        "Why does the calculator round the loads up?",
        "A partly filled truck still has to make the trip, so any fraction of a load counts as a whole load for delivery fees.",
      ],
    ],
  },
  method: {
    equations: [
      [
        "Volume to order",
        tex`V=\sum_i n_i\,A_i\,\frac{d_i}{12},\qquad Y=\frac{V(1+w)}{27}`,
      ],
      ["Loads", tex`N=\left\lceil \frac{Y}{K}\right\rceil`],
      ["Cost", tex`C=Y\,p+N\,F`],
    ],
    variables: [
      ["A_i", "Plan area of shape i in square feet."],
      ["d_i", "Depth of material in inches."],
      ["n_i", "Number of identical areas."],
      ["Y", "Cubic yards to order, including the allowance."],
      ["K", "Capacity of one truck or trailer load in cubic yards."],
      ["N", "Number of loads after rounding up."],
      ["p", "Price per cubic yard."],
      ["F", "Delivery fee per load."],
      wasteVar,
      ceilVar,
      costVar,
    ],
    interpretation:
      "Compare the load count with what you can place and spread in a day. If the last load is mostly empty, a slightly deeper layer or a second small area may use it efficiently.",
    referenceTitle: "Cubic yards needed for 1,000 ft² at a given depth",
    referenceHeaders: ["Depth", "Volume"],
    referenceRows: [
      ["1 in", "3.09 yd³"],
      ["2 in", "6.17 yd³"],
      ["3 in", "9.26 yd³"],
      ["4 in", "12.35 yd³"],
      ["6 in", "18.52 yd³"],
    ],
    mistakes: [
      "Entering the depth in feet when the field expects inches.",
      "Ordering the exact volume and forgetting that loose material settles.",
      "Assuming every delivery truck carries the default load size.",
    ],
    sources: [sources.cubicYard, sources.nistConversions, sources.squareFoot],
  },
};

/* ---------------------------------------------------------------- linear-feet */

const LF_ADD = "Add up lengths",
  LF_TO_LINEAR = "Square feet to linear feet",
  LF_TO_AREA = "Linear feet to square feet";

const linearFeet: ExtraCalc = {
  id: "linear-feet",
  name: "Linear Feet Calculator",
  group: GROUP,
  category: "construction-calculators",
  keyword: "linear feet calculator",
  description:
    "Add up piece lengths or convert between square feet and linear feet for a strip width, then count the stock pieces to buy.",
  snippet:
    "Add lengths, convert square feet to linear feet (or back) from a board width, and count stock pieces with waste. See feet, meters and cost, in US or metric.",
  related: ["square-footage", "baseboard", "feet-and-inches"],
  spec: {
    fields: [
      select("mode", "Calculation", [LF_ADD, LF_TO_LINEAR, LF_TO_AREA]),
      pos("area", "Area to cover", 200, "area"),
      pos("linear", "Linear length", 100, "length"),
      pos("strip", "Board or strip width", 5.5, "small"),
      pos("stock", "Stock length", 8, "length"),
      n("waste", "Waste allowance (%)", 5, undefined, 0, 100),
      n("price", "Price per linear foot", 1.25, "linearPrice"),
    ],
    groups: [
      g(
        "pieces",
        "Piece",
        [
          pos("length", "Piece length", 12, "length"),
          count("qty", "Number of pieces", 5),
        ],
        1,
      ),
    ],
    tip: "Linear feet measure length only. To turn a surface into linear feet you also need the width each piece covers.",
  },
  help: {
    mode: "Add up lengths totals a list of pieces. The other two modes convert between a covered area and the length of boards or strips needed for it.",
    area: "Surface area the strips or boards must cover.",
    linear: "Total length of material you already have or plan to buy.",
    strip:
      "Exposed face width of one board or strip, such as a 5.5 in plank. Use the width that actually shows, not the nominal size.",
    stock: "Length of one piece as sold, such as an 8 ft board.",
    waste: wasteHelp,
    price: "Price for one linear foot (metric: one meter) of the material.",
    length: "Length of one piece.",
    qty: "Number of pieces with this length.",
  },
  settings: {
    advanced: ["stock", "waste", "price"],
    secondary: "Stock pieces to buy",
    scope:
      "Stock count and cost are a length-based minimum: they assume usable offcuts and permit joins. Cutting layout, kerf and unjoinable pieces can require more stock. Fasteners, trim, tax and labor are separate.",
    measure:
      "Measure each run along its length. For coverage, use the exposed width of one board, not its full width including any overlap.",
  },
  visible: (key, d) => {
    if (key === "area") return d.mode === LF_TO_LINEAR;
    if (key === "linear") return d.mode === LF_TO_AREA;
    if (key === "strip") return d.mode !== LF_ADD;
    return true;
  },
  activeGroup: (group, v) => group !== "pieces" || v.mode === LF_ADD,
  compute: (c) => {
    const mode = c.v.mode,
      w = c.us("strip") / 12;
    let linear = 0,
      covered: number | null = null;
    if (mode === LF_ADD) {
      linear = c.sum(
        c.rows.pieces,
        (r) => c.rowUs("pieces", r, "length") * +r.qty,
      );
      c.step(
        "Add every piece: " +
          c.rows.pieces.map((r) => r.qty + " × " + r.length + " " + c.unit("length")).join(" + ") +
          " = " +
          c.f(linear) +
          " ft.",
      );
    } else if (mode === LF_TO_LINEAR) {
      covered = c.us("area");
      linear = covered / w;
      c.step(
        "A strip " +
          c.f(w * 12) +
          " in wide covers " +
          c.f(w) +
          " ft² per linear foot, so " +
          c.f(covered) +
          " ft² ÷ " +
          c.f(w) +
          " = " +
          c.f(linear) +
          " ft.",
      );
    } else {
      linear = c.us("linear");
      covered = linear * w;
      c.step(
        c.f(linear) +
          " ft of a " +
          c.f(w * 12) +
          " in wide strip covers " +
          c.f(linear) +
          " × " +
          c.f(w) +
          " = " +
          c.f(covered) +
          " ft².",
      );
    }
    const stock = c.us("stock"),
      pieces = c.ceil((linear * c.up) / stock),
      bought = pieces * stock,
      cost = bought * c.us("price");
    c.step(
      c.f(linear) +
        " ft with a " +
        c.f(+c.v.waste) +
        "% allowance is " +
        c.f(linear * c.up) +
        " ft, which needs " +
        pieces +
        " piece" +
        (pieces === 1 ? "" : "s") +
        " of " +
        c.f(stock) +
        " ft (" +
        c.f(bought) +
        " ft bought). This is a length-based minimum, not a cut plan; allow for unusable offcuts, kerf and any required splices.",
    );
    c.detail("Stock lengths", c.out("length", bought), c.unit("length"), c.num("price"));
    c.line("Linear feet", linear, "ft");
    c.line("Linear meters", linear * 0.3048, "m");
    c.line("Linear yards", linear / 3, "yd");
    c.line("Stock pieces to buy", pieces);
    c.line("Length purchased", c.out("length", bought), c.unit("length"));
    if (covered !== null) c.line("Square feet covered", covered, "ft²");
    c.money("Material cost", cost);
    c.total("Estimated total", cost);
  },
  diagram: (c) => {
    const mode = c.v.mode;
    let linear = 0;
    if (mode === LF_ADD)
      linear = c.sum(c.rows.pieces, (r) => c.rowUs("pieces", r, "length") * +r.qty);
    else if (mode === LF_TO_LINEAR)
      linear = c.us("area") / (c.us("strip") / 12);
    else linear = c.us("linear");
    return {
      kind: "ruler",
      title: "Total linear length",
      description: "Ruler bar scaled to the total linear length.",
      caption: "Bar length shows the total run of material.",
      labels: [
        c.f(c.out("length", linear)) + " " + c.unit("length") + " of material",
      ],
      ratios: [linear * 12],
    };
  },
  guide: {
    formula:
      "To add lengths, multiply each piece length by its count and sum. To convert area to linear feet, divide the area by the strip width in feet (width in inches ÷ 12). To go back, multiply linear feet by that same width. Then divide the length plus waste by the stock length and round up for pieces.",
    example:
      "Five 12 ft pieces total 60 linear feet, which is 18.29 m or 20 yd. With a 5% allowance you need 63 ft, so 8 boards of 8 ft (64 ft bought) at $1.25 per foot costs $80.00.",
    steps: [
      "Choose whether you are adding lengths or converting between area and length.",
      "Enter the pieces, or the area or length and the exposed strip width.",
      "Set the stock length, waste and price, then read the linear feet, pieces to buy and cost.",
    ],
    limits:
      "Linear feet ignore thickness and width. The stock count is a length-based minimum, not a cut plan: unusable offcuts, saw kerf and pieces longer than stock may require more boards or splices. Coverage assumes constant exposed width and excludes gaps.",
    faq: [
      [
        "How do I convert square feet to linear feet?",
        "Divide the square feet by the width of the board in feet. A 6 in board is 0.5 ft wide, so 100 ft² needs 200 linear feet.",
      ],
      [
        "Why is the number of boards higher than length divided by stock length?",
        "The calculator adds your waste allowance and then rounds up, because boards are sold whole and offcuts are rarely reusable.",
      ],
    ],
  },
  method: {
    equations: [
      ["Total length", tex`\ell=\sum_i n_i\,\ell_i`],
      ["Area and length", tex`\ell=\frac{A}{w/12},\qquad A=\ell\,\frac{w}{12}`],
      ["Pieces and cost", tex`N=\left\lceil\frac{\ell(1+w_a)}{s}\right\rceil,\qquad C=N\,s\,p`],
    ],
    variables: [
      [tex`\ell_i`, "Length of piece i in feet."],
      ["n_i", "Number of pieces with that length."],
      ["A", "Area in square feet."],
      ["w", "Exposed strip width in inches."],
      ["s", "Stock length in feet."],
      [tex`w_a`, "Waste allowance divided by 100."],
      ["p", "Price per linear foot."],
      ceilVar,
      costVar,
    ],
    interpretation:
      "The purchased length and cost are minimums based on aggregate length. Check an actual cut layout and whether joints are allowed before ordering; offcuts and saw kerf can increase the order.",
    referenceTitle: "Linear feet to cover 100 ft² with strips of a given width",
    referenceHeaders: ["Strip width", "Linear feet"],
    referenceRows: [
      ["2 in", "600 ft"],
      ["3 in", "400 ft"],
      ["4 in", "300 ft"],
      ["6 in", "200 ft"],
      ["12 in", "100 ft"],
    ],
    mistakes: [
      "Using the nominal board width instead of the exposed width.",
      "Comparing prices per piece without converting them to a price per linear foot.",
      "Rounding the board count down, which leaves the last run short.",
    ],
    sources: [sources.linearFoot, sources.foot, sources.nistConversions],
  },
};

/* ---------------------------------------------------------------- feet-and-inches */

const FRACTIONS = [
  "0", "1/16", "1/8", "3/16", "1/4", "5/16", "3/8", "7/16",
  "1/2", "9/16", "5/8", "11/16", "3/4", "13/16", "7/8", "15/16",
];
const FI_ADD = "Add",
  FI_SUB = "Subtract",
  FI_MUL = "Multiply by a number",
  FI_DIV = "Divide by a number",
  FI_CONVERT = "Convert one measurement",
  FI_RATIO = "Divide A by B (ratio)";
const fraction = (s: string) => {
  const [a, b] = s.split("/");
  return b ? +a / +b : 0;
};
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
// Inches of measurement A or B: whole feet, decimal inches and the fraction.
const inchesOf = (c: Ctx, k: string) =>
  12 * +c.v["ft" + k] + +c.v["in" + k] + fraction(c.v["frac" + k]);
function formatSixteenths(s: number) {
  const a = Math.abs(s),
    ft = Math.floor(a / 192),
    rest = a - ft * 192,
    inch = Math.floor(rest / 16),
    x = rest % 16,
    parts: string[] = [];
  if (ft) parts.push(ft + " ft");
  if (inch || x || !ft) {
    const d = x ? gcd(x, 16) : 1,
      fr = x ? x / d + "/" + 16 / d : "";
    parts.push((inch || !x ? inch : "") + (inch && x ? " " : "") + fr + " in");
  }
  return (s < 0 ? "-" : "") + parts.join(" ");
}
const toSixteenths = (inches: number) => {
  const r = Math.round(Math.abs(inches) * 16);
  if (!Number.isSafeInteger(r)) throw Error("Result is too large to show accurately in sixteenths of an inch.");
  return (inches < 0 ? -r : r) || 0;
};
function lengthResult(c: Ctx) {
  const a = inchesOf(c, "A"),
    op = c.v.op;
  if (op === FI_RATIO || op === FI_CONVERT) return a;
  if (op === FI_ADD) return a + inchesOf(c, "B");
  if (op === FI_SUB) return a - inchesOf(c, "B");
  if (op === FI_MUL) return a * +c.v.factor;
  return a / +c.v.factor;
}

const feetAndInches: ExtraCalc = {
  id: "feet-and-inches",
  name: "Feet and Inches Calculator",
  group: GROUP,
  category: "construction-calculators",
  keyword: "feet and inches calculator",
  description:
    "Add, subtract, scale or convert measurements. Read the answer in feet and fractional inches, decimal feet and metric units.",
  snippet:
    "Add, subtract, scale or convert feet and inches. Get a tape-measure result to the nearest 1/16 inch and decimal and metric conversions before rounding.",
  related: ["linear-feet", "square-footage", "board-foot"],
  spec: {
    fields: [
      select("op", "Operation", [FI_ADD, FI_SUB, FI_MUL, FI_DIV, FI_RATIO, FI_CONVERT]),
      count("ftA", "Feet (A)", 5, 0),
      n("inA", "Inches (A)", 3, undefined, 0, 120_000_000),
      { ...select("fracA", "Fraction (A)", FRACTIONS), initial: "1/2" },
      count("ftB", "Feet (B)", 2, 0),
      n("inB", "Inches (B)", 6, undefined, 0, 120_000_000),
      { ...select("fracB", "Fraction (B)", FRACTIONS), initial: "1/4" },
      pos("factor", "Number to multiply or divide by", 2),
    ],
    tip: "Enter decimal inches or use the fraction picker. The tape-measure answer rounds to the nearest 1/16 inch. Conversions use the length before that rounding.",
  },
  help: {
    op: "Select Convert one measurement for unit conversions. Use Add or Subtract for two lengths, or choose a division or multiplication operation.",
    ftA: "Whole feet of measurement A.",
    inA: "Enter inches of measurement A, including a total inches value such as 68.25. Keep the fraction at 0 if you already entered it as a decimal.",
    fracA: "Fraction of an inch added to A, in sixteenths.",
    ftB: "Whole feet of measurement B.",
    inB: "Enter inches of measurement B, including decimal or total inches.",
    fracB: "Fraction of an inch added to B, in sixteenths.",
    factor:
      "The plain number that measurement A is multiplied or divided by, such as 3 to split a length into thirds.",
  },
  settings: {
    advanced: [],
    secondary: "Decimal feet",
    scope:
      "Shows feet and inches to the nearest 1/16 inch. Decimal and metric conversions use the measurement before tape rounding. Allow separately for saw kerf and waste.",
    measure:
      "Enter whole feet, then inches and the nearest fraction from your tape. There is no unit switch because the inputs are feet and inches.",
    estimate: false,
  },
  visible: (key, d) => {
    if (["ftB", "inB", "fracB"].includes(key))
      return [FI_ADD, FI_SUB, FI_RATIO].includes(d.op);
    if (key === "factor") return d.op === FI_MUL || d.op === FI_DIV;
    return true;
  },
  compute: (c) => {
    const op = c.v.op,
      a = inchesOf(c, "A"),
      aStep = "A = " + c.f(a) + " in";
    if (op === FI_RATIO) {
      const b = inchesOf(c, "B");
      if (b <= 0)
        throw Error("Measurement B must be longer than zero to divide by it.");
      const ratio = a / b;
      if (ratio >= Number.MAX_SAFE_INTEGER) throw Error("The piece count is too large to calculate accurately.");
      const nearest = Math.round(ratio);
      const whole = Math.abs(ratio - nearest) <= 2 * Number.EPSILON * ratio
        ? nearest
        : Math.floor(ratio);
      c.step(
        aStep + " and B = " + c.f(b) + " in.",
      );
      c.step(
        "A ÷ B = " + c.f(a) + " ÷ " + c.f(b) + " = " + c.f(ratio) + ", so B fits " + whole + " whole time" + (whole === 1 ? "" : "s") + " in A.",
      );
      c.main("Ratio (A ÷ B)", ratio);
      c.line("Whole pieces of B in A", whole);
      c.line("Remainder", Math.max(0, a - whole * b), "in");
      c.line("A in inches", a, "in");
      c.line("B in inches", b, "in");
      return;
    }
    const inches = lengthResult(c),
      s = toSixteenths(inches),
      abs = Math.abs(s),
      text = formatSixteenths(s),
      symbol = { [FI_ADD]: "+", [FI_SUB]: "−", [FI_MUL]: "×", [FI_DIV]: "÷" }[op];
    const right =
      op === FI_ADD || op === FI_SUB
        ? "B = " + c.f(inchesOf(c, "B")) + " in"
        : "the number is " + c.f(+c.v.factor);
    c.step(op === FI_CONVERT ? aStep + "." : aStep + " and " + right + ".");
    c.step(
      (op === FI_CONVERT ? "A" : "A " +
        symbol +
        (op === FI_ADD || op === FI_SUB ? " B" : " " + c.f(+c.v.factor))) +
        " = " +
        c.f(lengthResult(c)) +
        " in, rounded to the nearest 1/16 in: " +
        c.f(s / 16) +
        " in = " +
        text +
        ".",
    );
    c.step(
      "In metric that is " +
        c.f(inches * 25.4) +
        " mm, " +
        c.f(inches * 2.54) +
        " cm or " +
        c.f(inches * 0.0254) +
        " m.",
    );
    c.main("Feet and inches (nearest 1/16)", s / 16, "in", text);
    c.line("Total inches", inches, "in", c.f(inches) + " in");
    c.line("Decimal feet", inches / 12, "ft", c.f(inches / 12) + " ft");
    c.line("Whole feet", Math.floor(abs / 192), "ft");
    c.line("Remaining whole inches", Math.floor((abs % 192) / 16), "in");
    c.line("Fraction of an inch", (abs % 16) / 16, "in");
    c.line("Millimeters", inches * 25.4, "mm");
    c.line("Centimeters", inches * 2.54, "cm");
    c.line("Meters", inches * 0.0254, "m");
  },
  diagram: (c) => {
    const inches = Math.abs(toSixteenths(lengthResult(c)) / 16),
      finite = Number.isFinite(inches) ? inches : 0;
    return {
      kind: "ruler",
      title: "Resulting length",
      description: "Ruler bar scaled to the absolute length of the result.",
      caption:
        c.v.op === FI_RATIO
          ? "Bar length shows measurement A."
          : "Bar length shows the size of the answer, ignoring its sign.",
      labels: [formatSixteenths(Math.round(finite * 16))],
      ratios: [finite],
    };
  },
  guide: {
    formula:
      "Convert each measurement to total inches and perform the arithmetic. Use that result for conversions with 1 inch = 25.4 mm. Round separately to the nearest 1/16 inch for the feet-and-inches display.",
    example:
      "5 ft 3 1/2 in is 63.5 in and 2 ft 6 1/4 in is 30.25 in. Added together they make 93.75 in, which is 7 ft 9 3/4 in, 7.8125 ft or 2,381.25 mm.",
    steps: [
      "Choose the operation and enter measurement A in feet, inches and a fraction.",
      "Enter measurement B, or the number to multiply or divide by, depending on the operation.",
      "Read the tape-measure answer at the top of the results. Use the decimal and metric rows for conversions.",
    ],
    limits:
      "The tape answer rounds to the nearest 1/16 inch. A negative subtraction keeps its minus sign in the headline and conversions. The whole-feet, whole-inches and fraction rows show the magnitude.",
    faq: [
      [
        "How do I add feet and inches by hand?",
        "Add the feet, add the inches, and if the inches reach 12 or more carry 12 of them into one foot. Fractions work the same way, with 16 sixteenths carrying one inch.",
      ],
      [
        "Why is there no US or metric switch?",
        "The inputs are feet, inches and fractions, so they are always imperial. The result also lists millimeters, centimeters and meters for conversion.",
      ],
    ],
  },
  method: {
    equations: [
      ["To inches", tex`m=12\,F+I+\frac{q}{16}`],
      ["Length operations", tex`r=m_A\pm m_B,\qquad r=m_A\,k,\qquad r=\frac{m_A}{k},\qquad r=m_A`],
      ["Ratio", tex`\text{ratio}=\frac{m_A}{m_B}`],
      ["Back to feet and inches", tex`s=\operatorname{round}(16\,|r|),\qquad F=\left\lfloor\frac{s}{192}\right\rfloor,\quad I=\left\lfloor\frac{s \bmod 192}{16}\right\rfloor,\quad q=s \bmod 16`],
    ],
    variables: [
      ["F", "Whole feet."],
      ["I", "Inches, which may be a decimal."],
      ["q", "Sixteenths of an inch, from 0 to 15."],
      [tex`m_A,m_B`, "Measurements A and B in inches."],
      ["k", "The plain number used to multiply or divide."],
      ["r", "Result in inches before rounding."],
      ["s", "Result in whole sixteenths of an inch after rounding."],
    ],
    interpretation:
      "Use the nearest-sixteenth result for tape measurements and the decimal rows when carrying the length into another calculation. Halfway results round away from zero.",
    referenceTitle: "Fractions of an inch in decimals and millimeters",
    referenceHeaders: ["Length", "Decimal and metric"],
    referenceRows: [
      ["1/16 in", "0.0625 in = 1.5875 mm"],
      ["1/8 in", "0.125 in = 3.175 mm"],
      ["1/4 in", "0.25 in = 6.35 mm"],
      ["1/2 in", "0.5 in = 12.7 mm"],
      ["1 ft", "12 in = 304.8 mm"],
    ],
    mistakes: [
      "Typing 6 3/4 into the inches box as 6.34 instead of choosing 3/4 in the fraction list.",
      "Entering the same fractional part in both the decimal inches field and the fraction picker.",
      "Forgetting that a subtraction can go below zero when B is longer than A.",
    ],
    sources: [sources.inch, sources.foot, sources.nist],
  },
};

/* ---------------------------------------------------------------- board-foot */

const boardFoot: ExtraCalc = {
  id: "board-foot",
  name: "Board Foot Calculator",
  group: "Framing, drywall & lumber",
  category: "construction-calculators",
  keyword: "board foot calculator",
  description:
    "Convert board thickness, width, length and quantity into board feet, cubic volume and a lumber cost.",
  snippet:
    "Calculate board feet from thickness, width and length, add a waste allowance, and price the lumber per board foot. See cubic feet and cubic meters too.",
  related: ["linear-feet", "stud", "decking"],
  spec: {
    fields: [
      n("waste", "Waste allowance (%)", 10, undefined, 0, 100),
      n("price", "Price per board foot ($/bf)", 4),
    ],
    groups: [
      g(
        "boards",
        "Board",
        [
          pos("thickness", "Thickness", 2, "small"),
          pos("width", "Width", 6, "small"),
          pos("length", "Length", 8, "length"),
          count("qty", "Number of boards", 10),
        ],
        1,
      ),
    ],
    tip: "Lumber sold by the board foot is priced on nominal size. A 2×6 is billed as 2 in × 6 in even though it measures about 1½ in × 5½ in.",
  },
  help: {
    waste: wasteHelp,
    price:
      "Price for one board foot, a volume of 144 in³ of nominal lumber. Hardwood is often quoted this way.",
    thickness:
      "Thickness used for pricing. Enter the nominal thickness if the supplier bills by nominal size, or the actual size for rough or surfaced stock measured exactly.",
    width: "Width used for pricing, nominal or actual to match how the supplier bills.",
    length: "Length of each board.",
    qty: "Number of boards with these dimensions.",
  },
  settings: {
    advanced: ["price"],
    secondary: "Board feet to buy",
    scope:
      "Includes board feet from the entered sizes, your allowance and the price per board foot. Delivery, tax, kiln-drying surcharges and labor are separate.",
    measure:
      "Enter thickness and width in the small unit and length in the large unit. Match how your supplier bills: nominal or actual size.",
  },
  compute: (c) => {
    const rows = c.rows.boards,
      pieces = c.sum(rows, (r) => +r.qty),
      bf = c.sum(
        rows,
        (r) =>
          ((c.rowUs("boards", r, "thickness") *
            c.rowUs("boards", r, "width") *
            c.rowUs("boards", r, "length")) /
            12) *
          +r.qty,
      ),
      buy = bf * c.up,
      cost = buy * c.num("price");
    c.step(
      "Board feet per piece = thickness (in) × width (in) × length (ft) ÷ 12. " +
        rows
          .map(
            (r) =>
              r.qty +
              " × " +
              c.f(
                (c.rowUs("boards", r, "thickness") *
                  c.rowUs("boards", r, "width") *
                  c.rowUs("boards", r, "length")) /
                  12,
              ) +
              " bf",
          )
          .join(" + ") +
        " = " +
        c.f(bf) +
        " bf.",
    );
    c.step(
      "With a " +
        c.f(+c.v.waste) +
        "% allowance that is " +
        c.f(buy) +
        " bf (" +
        c.f(buy / 12) +
        " ft³ or " +
        c.f((buy / 12) * FT3_M3) +
        " m³), costing " +
        c.f(buy) +
        " × $" +
        c.f(c.num("price")) +
        " per bf.",
    );
    c.detail("Lumber", buy, "board feet", c.num("price"));
    c.line("Board feet before allowance", bf, "bf");
    c.line("Board feet to buy", buy, "bf");
    c.line("Boards", pieces);
    c.line("Cubic feet to buy", buy / 12, "ft³");
    c.line("Cubic meters to buy", (buy / 12) * FT3_M3, "m³");
    c.money("Material cost", cost);
    c.total("Estimated total", cost);
  },
  diagram: (c) => {
    const r = c.rows.boards[0],
      small = c.unit("small"),
      long = c.unit("length");
    return {
      kind: "prism",
      title: "First board",
      description:
        "Isometric block showing the length, width and thickness of the first board.",
      caption: "The first board is drawn; the totals add every row.",
      labels: [
        "Length " + r.length + " " + long,
        "Width " + r.width + " " + small,
        "Thickness " + r.thickness + " " + small,
      ],
      ratios: [
        c.rowUs("boards", r, "length"),
        c.rowUs("boards", r, "width") / 12,
        c.rowUs("boards", r, "thickness") / 12,
      ],
    };
  },
  guide: {
    formula:
      "One board foot is 144 cubic inches. Multiply thickness in inches by width in inches by length in feet and divide by 12 to get board feet per piece. Multiply by the number of boards, add your waste allowance and multiply by the price per board foot.",
    example:
      "A 2 in × 6 in board 8 ft long is 2 × 6 × 8 ÷ 12 = 8 bf. Ten of them are 80 bf; a 10% allowance gives 88 bf, which is 7.33 ft³ or 0.2077 m³ and costs 88 × $4 = $352.00.",
    steps: [
      "Enter the thickness, width, length and number of boards for each row.",
      "Add a waste allowance and the price per board foot.",
      "Read the board feet to buy, the cubic volume and the estimated cost.",
    ],
    limits:
      "Nominal and actual sizes differ. A supplier may bill a 2×6 as 2 in × 6 in even though the board measures less, so enter the sizes the quote is based on. The price per board foot is an input you must replace with a real quote.",
    faq: [
      [
        "What is a board foot?",
        "A board foot is the volume of a board 1 ft long, 1 ft wide and 1 in thick, which is 144 cubic inches. It is used mainly to price lumber, especially hardwood.",
      ],
      [
        "Should I use nominal or actual sizes?",
        "Use whichever your supplier bills by, which is nominal size for most framing lumber. Use actual measured sizes only if the quote is based on them.",
      ],
    ],
  },
  method: {
    equations: [
      ["Board feet per piece", tex`\mathrm{bf}=\frac{T\,W\,L}{12}\quad(T,W\text{ in inches},\ L\text{ in feet})`],
      ["Board feet to buy", tex`B=(1+w)\sum_i n_i\,\mathrm{bf}_i`],
      ["Cost and volume", tex`C=B\,p,\qquad V=\frac{B}{12}\ \text{ft}^3`],
    ],
    variables: [
      ["T", "Board thickness in inches."],
      ["W", "Board width in inches."],
      ["L", "Board length in feet."],
      ["n_i", "Number of boards with those dimensions."],
      ["B", "Board feet to buy, after the allowance."],
      ["p", "Price per board foot."],
      ["V", "Volume in cubic feet. Twelve board feet fill one cubic foot."],
      wasteVar,
      costVar,
    ],
    interpretation:
      "Compare quotes by price per board foot rather than per piece. Because nominal sizes overstate the wood in a board, the cubic volume line shows the pricing volume, not the actual wood you receive.",
    referenceTitle: "Board feet in common nominal sizes",
    referenceHeaders: ["Nominal size", "Board feet"],
    referenceRows: [
      ["1 × 6 × 8 ft", "4 bf"],
      ["2 × 4 × 8 ft", "5.33 bf"],
      ["2 × 6 × 8 ft", "8 bf"],
      ["4 × 4 × 8 ft", "10.67 bf"],
      ["2 × 10 × 12 ft", "20 bf"],
    ],
    mistakes: [
      "Using the actual size when the supplier prices by nominal size, or the reverse.",
      "Entering length in inches in the feet field, which multiplies the result by twelve.",
      "Comparing a price per board foot with a price per linear foot.",
    ],
    sources: [sources.board, sourceLumber, sources.nistConversions],
  },
};

/* ---------------------------------------------------------------- pool-volume */

const POOL_SHAPES = ["Rectangle", "Oval", "Round"];
function poolArea(c: Ctx) {
  const shape = c.v.shape;
  if (shape === "Round") return pi * (c.us("diameter") / 2) ** 2;
  if (shape === "Oval") return (pi / 4) * c.us("length") * c.us("width");
  return c.us("length") * c.us("width");
}

const poolVolume: ExtraCalc = {
  id: "pool-volume",
  name: "Pool Volume Calculator",
  group: "Fencing, decking & outdoor",
  category: "construction-calculators",
  keyword: "pool volume calculator",
  description:
    "Estimate the water volume of a rectangular, oval or round pool from its size and average depth, with fill time and water cost.",
  snippet:
    "Calculate pool volume in gallons, liters and cubic feet for rectangle, oval or round pools. Estimate fill time from your flow rate and the water cost.",
  related: ["cubic-feet", "pipe-volume", "concrete"],
  spec: {
    fields: [
      select("shape", "Pool shape", POOL_SHAPES),
      pos("length", "Length", 24, "length"),
      pos("width", "Width", 16, "length"),
      pos("diameter", "Diameter", 18, "length"),
      pos("shallow", "Shallow-end depth", 3.5, "length"),
      pos("deep", "Deep-end depth", 6, "length"),
      pos("flow", "Fill flow rate", 10, "flow"),
      n("waterPrice", "Water price", 5, "thousandGalPrice"),
    ],
    tip: "For a pool with a uniform depth, enter the same value for the shallow and deep ends.",
  },
  help: {
    shape:
      "Rectangle uses length × width, Oval uses π ÷ 4 × length × width, and Round uses the diameter.",
    length: "Length of the pool measured at the waterline.",
    width: "Width of the pool measured at the waterline.",
    diameter: "Diameter of a round pool at the waterline.",
    shallow: "Water depth at the shallow end.",
    deep:
      "Water depth at the deep end. The average depth assumes the floor slopes uniformly between the two ends, so enter the same value for a flat floor.",
    flow: "Flow rate of the hose or fill line. The default of 10 gal/min is a planning figure; measure your own flow with a bucket and timer.",
    waterPrice:
      "Price of water per 1,000 US gallons (metric: per cubic meter). Check your utility bill, and add sewer charges only if they apply to fill water.",
  },
  settings: {
    advanced: ["flow", "waterPrice"],
    secondary: "US gallons",
    scope:
      "Includes the water volume at the entered depths, the fill time at your flow rate and the water charge. Chemicals, heating, evaporation and labor are separate.",
    measure:
      "Measure the pool at the waterline. Use the real water depth at each end rather than the depth of the shell.",
  },
  visible: (key, d) => {
    if (key === "diameter") return d.shape === "Round";
    if (key === "length" || key === "width") return d.shape !== "Round";
    return true;
  },
  compute: (c) => {
    const area = poolArea(c),
      avg = (c.us("shallow") + c.us("deep")) / 2,
      ft3 = area * avg,
      gal = ft3 / GAL_FT3,
      liters = gal * GAL_L,
      hours = gal / c.us("flow") / 60,
      cost = (gal / 1000) * c.us("waterPrice");
    c.step(
      c.v.shape +
        " surface area = " +
        c.f(area) +
        " ft². Average depth = (" +
        c.f(c.us("shallow")) +
        " + " +
        c.f(c.us("deep")) +
        ") ÷ 2 = " +
        c.f(avg) +
        " ft.",
    );
    c.step(
      "Volume = " +
        c.f(area) +
        " × " +
        c.f(avg) +
        " = " +
        c.f(ft3) +
        " ft³, which is " +
        c.f(gal) +
        " US gallons or " +
        c.f(liters) +
        " L.",
    );
    c.step(
      "Filling at " +
        c.f(c.us("flow")) +
        " gal/min takes " +
        c.f(gal) +
        " ÷ " +
        c.f(c.us("flow")) +
        " ÷ 60 = " +
        c.f(hours) +
        " hours. Water at the quoted rate costs " +
        c.f(cost) +
        " dollars.",
    );
    c.detail(
      "Water",
      c.metric ? liters / 1000 : gal / 1000,
      c.metric ? "m³" : "1,000 gal",
      c.num("waterPrice"),
    );
    c.line("Surface area", c.out("area", area), c.unit("area"));
    c.line("Average depth", c.out("length", avg), c.unit("length"));
    c.line("US gallons", gal, "gal");
    c.line("Liters", liters, "L");
    c.line("Cubic feet", ft3, "ft³");
    c.line("Cubic meters", ft3 * FT3_M3, "m³");
    c.line("Fill time", hours, "hours");
    c.money("Water cost", cost);
    c.total("Estimated total", cost);
  },
  diagram: (c) => {
    const round = c.v.shape === "Round",
      L = +(round ? c.v.diameter : c.v.length),
      W = +(round ? c.v.diameter : c.v.width),
      u = c.unit("length");
    return {
      kind: "pool",
      variant: round ? "round" : c.v.shape === "Oval" ? "oval" : "rectangle",
      title: "Pool outline and depth",
      description:
        "Plan outline of the pool with a side profile showing the sloping floor from the shallow end to the deep end.",
      caption: "Volume uses the average of the shallow and deep depths.",
      labels: [
        round ? "Diameter " + c.v.diameter + " " + u : "Length " + c.v.length + " " + u,
        round ? "" : "Width " + c.v.width + " " + u,
        "Depth " + c.v.shallow + " to " + c.v.deep + " " + u,
      ],
      ratios: [L, W, +c.v.shallow, +c.v.deep],
    };
  },
  guide: {
    formula:
      "Find the surface area (length × width for a rectangle, π ÷ 4 × length × width for an oval, π × (diameter ÷ 2)² for a round pool). Multiply by the average of the shallow and deep depths to get cubic feet, then multiply by 7.4805 for US gallons. Divide gallons by the flow rate for minutes to fill.",
    example:
      "A 24 × 16 ft rectangle is 384 ft². With depths of 3.5 ft and 6 ft the average is 4.75 ft, so the volume is 1,824 ft³ or 13,644 US gallons (51,650 L). At 10 gal/min filling takes 22.74 hours, and at $5 per 1,000 gal the water costs $68.22.",
    steps: [
      "Choose the shape and enter its length and width, or its diameter.",
      "Enter the water depth at the shallow and deep ends.",
      "Enter your fill flow rate and water price, then read the gallons, fill time and cost.",
    ],
    limits:
      "The average depth assumes the floor slopes evenly between the two ends. Real pools with a flat shallow shelf, a sudden drop-off, curved corners or steps hold a different volume, and the oval formula assumes a true ellipse.",
    faq: [
      [
        "How do I find the average depth of a pool?",
        "Add the shallow and deep depths and divide by two, which is exact when the floor slopes evenly. Pools with a drop-off should be split into sections by volume.",
      ],
      [
        "Should I fill the pool to the top?",
        "Water level is normally kept below the rim, so enter the depth at the real waterline. The calculator uses exactly the depths you provide.",
      ],
    ],
  },
  method: {
    equations: [
      [
        "Surface area",
        tex`A_{\text{rect}}=LW,\qquad A_{\text{oval}}=\frac{\pi}{4}LW,\qquad A_{\text{round}}=\pi\left(\frac d2\right)^{2}`,
      ],
      ["Volume", tex`V=A\,\frac{h_s+h_d}{2},\qquad V_{\text{gal}}=\frac{1728\,V}{231}`],
      ["Fill time and cost", tex`t=\frac{V_{\text{gal}}}{60\,q},\qquad C=\frac{V_{\text{gal}}}{1000}\,p`],
    ],
    variables: [
      ["L,W", "Pool length and width at the waterline in feet."],
      ["d", "Diameter of a round pool in feet."],
      [tex`h_s,h_d`, "Shallow-end and deep-end water depth in feet."],
      ["V", "Volume in cubic feet."],
      [tex`V_{\text{gal}}`, "Volume in US gallons. One US gallon is 231 cubic inches."],
      ["q", "Fill flow rate in gallons per minute."],
      ["t", "Fill time in hours."],
      ["p", "Water price per 1,000 gallons."],
      costVar,
    ],
    interpretation:
      "Use the gallon figure to dose chemicals and size pumps, and the fill time to plan the day. If the fill time is longer than you expect, check whether the flow rate you entered matches your real hose.",
    referenceTitle: "Gallons per foot of average depth",
    referenceHeaders: ["Pool size", "US gallons per ft of depth"],
    referenceRows: [
      ["Rectangle 10 × 20 ft (200 ft²)", "1,496.1"],
      ["Rectangle 24 × 16 ft (384 ft²)", "2,872.5"],
      ["Oval 16 × 32 ft (402.1 ft²)", "3,008.1"],
      ["Round 18 ft diameter (254.5 ft²)", "1,903.6"],
    ],
    mistakes: [
      "Using the deep-end depth as the average depth, which overstates the volume.",
      "Measuring the outside of the shell instead of the water surface.",
      "Entering a flow rate in gallons per hour in a gallons-per-minute field.",
    ],
    sources: [sources.pool, sources.ellipse, sourceGallon, sources.nistConversions],
  },
};

/* ---------------------------------------------------------------- roof-pitch */

const RP_RR = "Rise and run",
  RP_PITCH = "Pitch (rise per 12)",
  RP_ANGLE = "Angle";
// Slope as rise divided by run for whichever input mode is selected.
function roofSlope(c: Ctx) {
  if (c.v.mode === RP_PITCH) return +c.v.pitch / 12;
  if (c.v.mode === RP_ANGLE) return Math.tan((+c.v.angle * pi) / 180);
  return c.us("rise") / c.us("run");
}

const roofPitch: ExtraCalc = {
  id: "roof-pitch",
  name: "Roof Pitch Calculator",
  group: "Roofing & exterior",
  category: "construction-calculators",
  keyword: "roof pitch calculator",
  description:
    "Convert rise and run, pitch or angle into the other forms, and find the total rise and rafter length for a given run.",
  snippet:
    "Convert roof pitch between rise and run, rise per 12, angle and percent slope. Get the slope factor, total rise and rafter length, in US or metric units.",
  related: ["roofing", "gutter", "square-footage"],
  spec: {
    fields: [
      select("mode", "Known measurement", [RP_RR, RP_PITCH, RP_ANGLE]),
      pos("rise", "Rise", 6, "length"),
      pos("run", "Run", 12, "length"),
      pos("pitch", "Pitch (inches of rise per 12 in of run)", 6),
      n("angle", "Roof angle (degrees)", 30, undefined, 0.000000001, 89.99),
      pos("half", "Horizontal run of one slope (half the span)", 12, "length"),
    ],
    tip: "Rise and run only need the same unit; the ratio is what sets the pitch.",
  },
  help: {
    mode: "Choose the measurement you know: a rise and run, a pitch such as 6 in 12, or the angle in degrees.",
    rise: "Vertical height gained over the run, in the same unit as the run.",
    run: "Horizontal distance over which the rise is measured.",
    pitch: "Inches the roof rises for every 12 inches of horizontal run, such as 6 for a 6:12 roof.",
    angle: "Angle of the roof from horizontal, between 0 and 89.99 degrees.",
    half:
      "Horizontal distance of one roof slope, which is half the building span for a symmetrical gable. It sets the total rise and the rafter length, without any overhang.",
  },
  settings: {
    advanced: ["half"],
    secondary: "Roof angle",
    scope:
      "Includes the pitch conversions and the rafter length along the slope for the run you enter. Overhangs, ridge boards, birdsmouth cuts and structural sizing are separate.",
    measure:
      "Take the rise and run from plans or a level and tape. Enter half the building span as the horizontal run of one slope.",
    estimate: false,
  },
  visible: (key, d) => {
    if (key === "rise" || key === "run") return d.mode === RP_RR;
    if (key === "pitch") return d.mode === RP_PITCH;
    if (key === "angle") return d.mode === RP_ANGLE;
    return true;
  },
  compute: (c) => {
    const slope = roofSlope(c),
      p12 = slope * 12,
      angle = (Math.atan(slope) * 180) / pi,
      factor = Math.sqrt(1 + slope * slope),
      half = c.us("half"),
      rise = slope * half,
      rafter = half * factor;
    c.step(
      "Slope = rise ÷ run = " +
        c.f(slope) +
        ", which is a pitch of " +
        c.f(p12) +
        " in 12, an angle of " +
        c.f(angle) +
        "° and a " +
        c.f(slope * 100) +
        "% grade.",
    );
    c.step(
      "Slope factor = √(1 + " +
        c.f(slope) +
        "²) = " +
        c.f(factor) +
        ". Over a " +
        c.f(c.out("length", half)) +
        " " +
        c.unit("length") +
        " run the rise is " +
        c.f(c.out("length", rise)) +
        " " +
        c.unit("length") +
        " and the rafter is " +
        c.f(c.out("length", rafter)) +
        " " +
        c.unit("length") +
        ".",
    );
    c.main("Pitch (rise per 12)", p12, "in per 12");
    c.line("Roof angle", angle, "°");
    c.line("Slope percent", slope * 100, "%");
    c.line("Slope factor", factor);
    c.line("Total rise", c.out("length", rise), c.unit("length"));
    c.line("Rafter length", c.out("length", rafter), c.unit("length"));
  },
  diagram: (c) => {
    const slope = roofSlope(c),
      half = c.out("length", c.us("half")),
      u = c.unit("length"),
      p12 = slope * 12;
    return {
      kind: "roof",
      title: "Roof slope triangle",
      description:
        "Right triangle showing the horizontal run of one slope, the total rise and the slope.",
      caption: "Pitch compares the rise with a 12-unit run.",
      labels: [
        "Run " + c.f(half) + " " + u,
        "Rise " + c.f(half * slope) + " " + u,
        c.f(p12) + ":12 · " + c.f(Math.round(((Math.atan(slope) * 180) / pi) * 100) / 100) + "°",
      ],
      ratios: [half, half * slope],
    };
  },
  guide: {
    formula:
      "Pitch is rise divided by run, usually written as inches of rise per 12 inches of run. The angle is the arctangent of that ratio, the percent slope is the ratio × 100, and the slope factor √(1 + ratio²) turns a horizontal run into the length along the slope.",
    example:
      "A rise of 6 over a run of 12 is a 6:12 pitch, 26.57°, or a 50% slope. The slope factor is 1.118, so a 12 ft run gives a 6 ft rise and a rafter 13.42 ft long.",
    steps: [
      "Pick whether you know the rise and run, the pitch in inches per 12, or the angle.",
      "Enter that measurement, plus the horizontal run of one slope (half the building span).",
      "Read the pitch, angle, percent slope, slope factor, total rise and rafter length.",
    ],
    limits:
      "The rafter length is the straight length along the slope for the run you enter, without overhang, birdsmouth or ridge deductions. Roof framing needs structural design and local code checks that this tool does not provide.",
    faq: [
      [
        "How do I read a 6:12 roof pitch?",
        "It means the roof rises 6 inches for every 12 inches of horizontal run. The angle is about 26.6° and the slope is 50%.",
      ],
      [
        "What is the slope factor used for?",
        "Multiply a horizontal run or plan area by the slope factor to get the length along the roof. Roofing area uses the same idea.",
      ],
    ],
  },
  method: {
    equations: [
      ["Slope and angle", tex`m=\frac{\text{rise}}{\text{run}}=\frac{P}{12}=\tan\theta,\qquad \theta=\arctan m`],
      ["Slope factor", tex`f=\sqrt{1+m^{2}}=\frac{1}{\cos\theta}`],
      ["Total rise and rafter", tex`H=m\,R,\qquad \ell=f\,R=\sqrt{R^{2}+H^{2}}`],
    ],
    variables: [
      ["m", "Slope as a plain ratio of rise to run."],
      ["P", "Pitch in inches of rise per 12 inches of run."],
      [tex`\theta`, "Roof angle from horizontal."],
      ["f", "Slope factor, the length along the slope per unit of run."],
      ["R", "Horizontal run of one slope, such as half the span."],
      ["H", "Total rise over that run."],
      [tex`\ell`, "Length along the slope (rafter length without overhang)."],
    ],
    interpretation:
      "Steeper roofs shed water faster but use more roofing, because the slope factor grows with the pitch. Check the minimum pitch that your roofing product allows against the manufacturer's instructions.",
    referenceTitle: "Common pitches",
    referenceHeaders: ["Pitch", "Angle · percent · slope factor"],
    referenceRows: [
      ["3:12", "14.04° · 25% · 1.0308"],
      ["4:12", "18.43° · 33.33% · 1.0541"],
      ["6:12", "26.57° · 50% · 1.1180"],
      ["8:12", "33.69° · 66.67% · 1.2019"],
      ["12:12", "45° · 100% · 1.4142"],
    ],
    mistakes: [
      "Entering the full building span as the run of one slope instead of half the span.",
      "Using degrees where the pitch in inches per 12 is expected.",
      "Treating the rafter length as the horizontal run, which ignores the slope factor.",
    ],
    sources: [sources.pitch, sourceSlope, sources.nistConversions],
  },
};

/* ---------------------------------------------------------------- pipe-volume */

const PIPE_ID = "Inside diameter",
  PIPE_OD = "Outside diameter and wall";
function insideDiameter(c: Ctx, r: Record<string, string>) {
  const d = c.rowUs("pipes", r, "diameter");
  return r.basis === PIPE_OD ? d - 2 * c.rowUs("pipes", r, "wall") : d;
}
function pipeVolume(c: Ctx, r: Record<string, string>) {
  const d = insideDiameter(c, r);
  if (d <= 1e-9)
    throw Error("The outside diameter must be larger than twice the wall thickness.");
  return pi * (d / 24) ** 2 * c.rowUs("pipes", r, "length") * +r.qty;
}

const pipeVolumeCalc: ExtraCalc = {
  id: "pipe-volume",
  name: "Pipe Volume Calculator",
  group: "Plumbing, water & drainage",
  category: "construction-calculators",
  keyword: "pipe volume calculator",
  description:
    "Find how much water a run of pipe holds in gallons, liters and cubic feet, and what that water weighs.",
  snippet:
    "Calculate the volume of water inside a pipe from its diameter and length. See US gallons, liters, cubic feet, cubic meters and the weight of the water.",
  related: ["pipe-size-chart", "pipe-volume-formula", "water-flow", "cubic-feet", "pool-volume", "linear-feet"],
  spec: {
    fields: [pos("density", "Density of the contents", 62.43, "density")],
    groups: [
      g(
        "pipes",
        "Pipe run",
        [
          select("basis", "Diameter basis", [PIPE_ID, PIPE_OD]),
          pos("diameter", "Diameter", 4, "small"),
          pos("wall", "Wall thickness", 0.25, "small"),
          pos("length", "Length", 100, "length"),
          count("qty", "Identical runs", 1),
        ],
        1,
      ),
    ],
    tip: "Only the inside of the pipe holds liquid. If you measured the outside, switch the basis and enter the wall thickness.",
  },
  help: {
    density:
      "Weight per unit volume of the liquid. The default 62.43 lb/ft³ is water at about 4 °C and equals roughly 1,000 kg/m³; warmer water or other liquids differ.",
    basis:
      "Choose Inside diameter if you know the bore. Choose Outside diameter and wall if you measured around the pipe and know its wall thickness.",
    diameter: "Inside diameter of the bore, or the outside diameter if the basis is set that way.",
    wall: "Thickness of the pipe wall. The inside diameter is the outside diameter minus twice this value.",
    length: "Length of the pipe run.",
    qty: "Number of identical runs with these dimensions.",
  },
  settings: {
    advanced: [],
    secondary: "US gallons",
    scope:
      "Includes the volume of the bore and the weight of the contents at the entered density. Fittings, pressure rating, flow and pipe material weight are separate.",
    measure:
      "Measure the inside diameter with calipers, or the outside diameter and the wall thickness. Measure length along the pipe, not in a straight line between ends.",
    estimate: false,
  },
  visible: (key, d) => (key === "wall" ? d.basis === PIPE_OD : true),
  compute: (c) => {
    const rows = c.rows.pipes,
      ft3 = c.sum(rows, (r) => pipeVolume(c, r)),
      gal = ft3 / GAL_FT3,
      liters = gal * GAL_L,
      lb = ft3 * c.us("density"),
      kg = lb * 0.45359237;
    c.step(
      "Inside diameter per run: " +
        rows.map((r) => c.f(insideDiameter(c, r)) + " in").join("; ") +
        ". Volume = π × (diameter ÷ 2)² × length × number of runs.",
    );
    c.step(
      "Total volume = " +
        c.f(ft3) +
        " ft³, which is " +
        c.f(gal) +
        " US gallons, " +
        c.f(liters) +
        " L or " +
        c.f(ft3 * FT3_M3) +
        " m³.",
    );
    c.step(
      c.f(ft3) +
        " ft³ × " +
        c.f(c.us("density")) +
        " lb/ft³ = " +
        c.f(lb) +
        " lb (" +
        c.f(kg) +
        " kg) of contents.",
    );
    c.main("Pipe volume", c.out("liquid", gal), c.unit("liquid"));
    c.line("US gallons", gal, "gal");
    c.line("Liters", liters, "L");
    c.line("Cubic feet", ft3, "ft³");
    c.line("Cubic meters", ft3 * FT3_M3, "m³");
    c.line("Weight of contents (lb)", lb, "lb");
    c.line("Weight of contents (kg)", kg, "kg");
  },
  diagram: (c) => {
    const r = c.rows.pipes[0],
      u = c.unit("length"),
      inside = insideDiameter(c, r) / 12,
      show = Number.isFinite(inside) && inside > 0 ? inside : 0.01;
    return {
      kind: "pipe",
      title: "Pipe bore",
      description:
        "Side view of the first pipe run showing its length and inside diameter.",
      caption: "The first run is drawn; the volume adds every run.",
      labels: [
        "Length " + r.length + " " + u,
        "Inside ⌀ " + c.f(c.out("small", insideDiameter(c, r))) + " " + c.unit("small"),
        c.f(c.out("liquid", (pi * (show / 2) ** 2 * c.rowUs("pipes", r, "length")) / GAL_FT3)) +
          " " +
          c.unit("liquid") +
          " per run",
      ],
      ratios: [c.rowUs("pipes", r, "length"), show],
    };
  },
  guide: {
    formula:
      "Use the inside diameter (outside diameter minus twice the wall). The bore volume is π × (inside diameter ÷ 2)² × length. Multiply cubic feet by 7.4805 for US gallons, by 28.3168 for liters, and by the density for the weight of the contents.",
    example:
      "A 4 in inside diameter pipe 100 ft long holds π × (4 ÷ 24)² × 100 = 8.727 ft³. That is 65.28 US gallons or 247.1 L, and the water weighs 544.8 lb (247.1 kg) at 62.43 lb/ft³.",
    steps: [
      "Choose whether you are entering the inside diameter or the outside diameter and wall thickness.",
      "Enter the pipe length and the number of identical runs.",
      "Read the volume in gallons, liters and cubic feet and the weight of the contents.",
    ],
    limits:
      "The result is the full bore volume. Partly filled or sloped pipes, fittings, valves and the volume of the pipe material itself are not included. The weight of contents does not include the pipe.",
    faq: [
      [
        "Is the nominal pipe size the inside diameter?",
        "Often it is not. Nominal sizes are labels, and the real bore depends on the material and wall thickness, so measure it or use the manufacturer's data.",
      ],
      [
        "How much does water weigh?",
        "Pure water weighs about 62.4 lb per cubic foot, roughly 8.34 lb per US gallon, or 1,000 kg per cubic meter. The default density is an editable planning value.",
      ],
    ],
  },
  method: {
    equations: [
      ["Inside diameter", tex`d=D-2t\quad(\text{outside basis}),\qquad d=D\quad(\text{inside basis})`],
      ["Volume", tex`V=\sum_i n_i\,\pi\left(\frac{d_i}{24}\right)^{2}L_i\ \text{ft}^3\quad(d\text{ in inches},\ L\text{ in feet})`],
      ["Gallons and weight", tex`V_{\text{gal}}=\frac{1728\,V}{231},\qquad W=\rho\,V`],
    ],
    variables: [
      ["D", "Diameter entered, in inches."],
      ["t", "Wall thickness in inches."],
      ["d", "Inside diameter in inches."],
      ["L", "Pipe length in feet."],
      ["n_i", "Number of identical runs."],
      ["V", "Volume in cubic feet."],
      [tex`\rho`, "Density of the contents in pounds per cubic foot."],
      ["W", "Weight of the contents in pounds."],
    ],
    interpretation:
      "Use the volume to size a drain-down, flush or fill, and the weight to check hangers and supports for the water load. Remember that the pipe material adds its own weight.",
    referenceTitle: "Water in 100 ft of pipe by inside diameter",
    referenceHeaders: ["Inside diameter", "US gallons per 100 ft"],
    referenceRows: [
      ["1 in", "4.08 gal"],
      ["2 in", "16.32 gal"],
      ["4 in", "65.28 gal"],
      ["6 in", "146.88 gal"],
    ],
    mistakes: [
      "Using the outside diameter as if it were the inside bore, which overstates the volume.",
      "Entering the radius instead of the diameter.",
      "Mixing inches and feet: diameter is in the small unit and length is in the large unit.",
    ],
    sources: [sources.cylinder, sourcePipe, sourceWater, sourceGallon],
  },
};

/* ---------------------------------------------------------------- cost-per-square-foot */

const CPS_FIND = "Find cost per area from total cost",
  CPS_TOTAL = "Find total cost from a cost per area";

const costPerSquareFoot: ExtraCalc = {
  id: "cost-per-square-foot",
  name: "Cost Per Square Foot Calculator",
  group: "Business & estimating",
  category: "business-calculators",
  keyword: "cost per square foot calculator",
  description:
    "Work out the cost per square foot from a project budget, or the total cost from a cost per square foot, with an optional contingency.",
  snippet:
    "Calculate cost per square foot from materials, labor and other costs, or find a project total from a rate per square foot. See per m² and a contingency.",
  related: ["square-footage", "project-cost", "material-cost"],
  spec: {
    fields: [
      select("mode", "Calculation", [CPS_FIND, CPS_TOTAL]),
      pos("area", "Project area", 1200, "area"),
      n("materials", "Materials cost ($)", 85000),
      n("labor", "Labor cost ($)", 75000),
      n("other", "Other costs ($)", 20000),
      n("rate", "Cost per area", 150, "areaPrice"),
      n("contingency", "Contingency (%)", 0, undefined, 0, 100),
    ],
    tip: "Use the finished floor or surface area you are charging for, and keep the same area definition when comparing projects.",
  },
  help: {
    mode: "Find the cost per area from a total budget, or start from a cost per area and find the total.",
    area: "Total area of the project that the cost is spread across.",
    materials: "Total cost of materials for the whole project.",
    labor: "Total labor cost for the whole project, including any subcontractors.",
    other: "Permits, equipment, overhead and any other cost not in materials or labor.",
    rate: "Cost for one square foot (metric: one square meter) of finished area.",
    contingency:
      "Extra percentage added for unforeseen costs. It is a planning figure, so use your own risk assessment.",
  },
  settings: {
    advanced: ["contingency"],
    secondary: "Cost per square foot",
    scope:
      "Includes the entered costs, the contingency and the division by area. It does not look up local prices or check what the quoted cost includes.",
    measure:
      "Use one consistent area definition, such as finished floor area, for the cost and for any rate you compare it against.",
  },
  visible: (key, d) => {
    if (["materials", "labor", "other"].includes(key)) return d.mode === CPS_FIND;
    if (key === "rate") return d.mode === CPS_TOTAL;
    return true;
  },
  compute: (c) => {
    const area = c.us("area"),
      k = 1 + c.num("contingency") / 100,
      find = c.v.mode === CPS_FIND;
    let base: number;
    if (find) {
      base = c.num("materials") + c.num("labor") + c.num("other");
      if (base <= 0) throw Error("Enter at least one cost above zero.");
      c.detail("Materials", 1, "budget", c.num("materials"));
      c.detail("Labor", 1, "budget", c.num("labor"));
      c.detail("Other costs", 1, "budget", c.num("other"));
    } else {
      base = area * c.us("rate");
      c.detail("Cost at the area rate", c.out("area", area), c.unit("area"), c.num("rate"));
    }
    const contingency = base * (k - 1),
      total = base * k,
      perFt2 = total / area,
      perM2 = perFt2 / FT2_M2;
    c.detail("Contingency", 1, "allowance", contingency);
    c.step(
      find
        ? "Add the entered costs: " + c.f(base) + " dollars before contingency."
        : "Cost at the entered rate = " + c.f(area) + " ft² × " + c.f(c.us("rate")) + " per ft² = " + c.f(base) + " dollars.",
    );
    c.step(
      "Contingency of " +
        c.f(c.num("contingency")) +
        "% adds " +
        c.f(contingency) +
        ", giving a total of " +
        c.f(total) +
        " dollars.",
    );
    c.step(
      "Cost per area = " +
        c.f(total) +
        " ÷ " +
        c.f(area) +
        " ft² = " +
        c.f(perFt2) +
        " per ft², which is " +
        c.f(perM2) +
        " per m².",
    );
    c.line("Project area", c.out("area", area), c.unit("area"));
    c.line("Cost per square foot", perFt2, "$/ft²");
    c.line("Cost per square meter", perM2, "$/m²");
    c.money("Contingency", contingency);
    c.total("Estimated total", total);
  },
  diagram: (c) => {
    const area = c.us("area"),
      side = c.out("length", Math.sqrt(area)),
      u = c.unit("length");
    return {
      kind: "plan",
      title: "Project area as a square",
      description:
        "Square with the same area as the project, to show scale. The real shape does not matter for the cost per area.",
      caption: "The square is only a visual aid for the entered area.",
      labels: [
        "Side " + c.f(side) + " " + u,
        "Side " + c.f(side) + " " + u,
        c.f(c.out("area", area)) + " " + c.unit("area"),
      ],
      ratios: [side, side],
    };
  },
  guide: {
    formula:
      "To find the cost per area, add materials, labor and other costs, add the contingency percentage, then divide by the area. To find a total, multiply the cost per area by the area and add the contingency. A square meter is 10.7639 square feet, so a rate per m² is the rate per ft² divided by 0.09290304.",
    example:
      "Materials $85,000, labor $75,000 and other costs $20,000 total $180,000. Over 1,200 ft² that is $150 per ft², or $1,614.59 per m². With no contingency the estimated total is $180,000.",
    steps: [
      "Choose whether you know the total cost or a cost per area.",
      "Enter the area and either the three cost groups or the rate, plus any contingency.",
      "Read the cost per square foot and square meter and the estimated total.",
    ],
    limits:
      "A cost per area hides what is included, such as site work, finishes and fees, so comparisons are only fair between projects with the same scope. The calculator does not look up local prices.",
    faq: [
      [
        "Which area should I divide by?",
        "Use the same area definition you will compare against, such as finished floor area. Mixing gross and net areas makes the rate look better or worse than it is.",
      ],
      [
        "Why add a contingency?",
        "A contingency covers costs you cannot yet see, such as changes or hidden conditions. The percentage is a judgement, so replace the default of zero with your own.",
      ],
    ],
  },
  method: {
    equations: [
      ["Cost per area", tex`r=\frac{(M+L+O)(1+k)}{A}`],
      ["Total from a rate", tex`T=r\,A\,(1+k)`],
      ["Per square meter", tex`r_{\text{m}^2}=\frac{r}{0.09290304}`],
    ],
    variables: [
      ["M,L,O", "Materials, labor and other costs in dollars."],
      ["k", "Contingency as a decimal. A 5% contingency gives k = 0.05."],
      ["A", "Project area in square feet."],
      ["r", "Cost per square foot."],
      ["T", "Estimated total cost in dollars."],
      [tex`r_{\text{m}^2}`, "Cost per square meter."],
    ],
    interpretation:
      "Compare the rate with similar finished jobs of the same scope rather than with a headline figure. If the rate is much lower than your usual projects, check whether a cost group is missing.",
    referenceTitle: "Total cost of 1,200 ft² at a given rate",
    referenceHeaders: ["Cost per ft²", "Total cost"],
    referenceRows: [
      ["$50", "$60,000"],
      ["$100", "$120,000"],
      ["$150", "$180,000"],
      ["$200", "$240,000"],
    ],
    mistakes: [
      "Comparing a rate that includes site work with one that does not.",
      "Dividing by gross building area when the rate you compare uses finished area.",
      "Treating a per-m² rate as a per-ft² rate, which is about eleven times too high.",
    ],
    sources: [sources.squareFoot, sourceCost, sources.nistConversions],
  },
};

export const measureCalcs: ExtraCalc[] = [
  squareFootage,
  cubicFeet,
  cubicYards,
  linearFeet,
  feetAndInches,
  boardFoot,
  poolVolume,
  roofPitch,
  pipeVolumeCalc,
  costPerSquareFoot,
];
