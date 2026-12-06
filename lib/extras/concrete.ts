import { n, pos, select } from "../calc-fields";
import type { ExtraCalc } from "./types";
import {
  areaGroup,
  areaHelp,
  ceilVar,
  costVar,
  prism,
  rowArea,
  shapeSummary,
  shapeVisible,
  sources,
  tex,
  wasteHelp,
  wasteVar,
} from "./shared";

/** Plan area times depth for every row, in ft³, before the waste allowance. */
const slabVolume = (c: Parameters<ExtraCalc["compute"]>[0]) =>
  c.sum(
    c.rows.areas,
    (r) => (rowArea(c, r) * c.rowUs("areas", r, "depth") * +r.qty) / 12,
  );
const READY = "Ready-mix (per cubic yard)",
  BAGGED = "Bagged mix (per bag)";

export const concreteSlab: ExtraCalc = {
  id: "concrete-slab",
  name: "Concrete Slab Calculator",
  group: "Concrete & masonry",
  category: "construction-calculators",
  keyword: "concrete slab calculator",
  description:
    "Estimate slab concrete, bags and the gravel sub-base for a patio, shed or pad.",
  snippet:
    "Calculate concrete for a slab from length, width and thickness. Compare ready-mix and bagged mix, add a gravel sub-base and see the cost.",
  related: ["concrete", "gravel", "cement"],
  spec: {
    fields: [
      n("waste", "Waste allowance (%)", 10, undefined, 0, 100),
      select("supply", "Estimate cost from", [READY, BAGGED]),
      pos("yield", "Yield of one bag", 0.6, "volume"),
      n("yardPrice", "Ready-mix price per cubic yard", 150, "yardPrice"),
      n("bagPrice", "Price per bag ($)", 6),
      select("base", "Include gravel sub-base", ["Yes", "No"]),
      pos("baseDepth", "Sub-base thickness", 4, "small"),
      n("basePrice", "Sub-base price per cubic yard", 48, "yardPrice"),
      n("delivery", "Delivery or short-load fee ($)", 0),
    ],
    groups: [areaGroup({ label: "Slab", depth: { label: "Slab thickness", initial: 4 } })],
    tip: "Measure inside the forms. Structural slabs need design by a qualified professional; this tool counts material only.",
  },
  help: {
    ...areaHelp,
    depth: "Thickness of the finished slab inside the formwork.",
    waste: wasteHelp,
    supply: "Choose whether the headline cost uses ready-mix or bagged concrete.",
    yield: "Volume of mixed concrete one bag makes, from the bag label (for example about 0.6 ft³ for an 80 lb bag).",
    yardPrice: "Delivered price for one cubic yard of ready-mix (metric: m³).",
    bagPrice: "Price for one bag of concrete mix.",
    base: "Choose Yes to add a compacted gravel layer under the slab.",
    baseDepth: "Compacted thickness of the gravel layer under the slab.",
    basePrice: "Price for one cubic yard of base gravel (metric: m³).",
    delivery: "Delivery, pump or short-load charge for the order.",
  },
  settings: {
    advanced: ["supply", "yield", "yardPrice", "bagPrice", "base", "baseDepth", "basePrice", "delivery"],
    secondary: "Concrete to order",
    measure:
      "Measure the slab inside the forms. Enter thickness in the small unit and add a separate slab for each shape or thickness.",
    scope:
      "Includes concrete volume with allowance, bag count, an optional gravel sub-base and the quoted prices. Reinforcement, forms, finishing, pumping and labor are separate. Material estimate only; slab design is not assessed.",
  },
  visible: (key, d) => {
    if (!shapeVisible(key, d)) return false;
    if (key === "baseDepth" || key === "basePrice") return d.base === "Yes";
    return true;
  },
  compute: (c) => {
    const base = slabVolume(c),
      order = base * c.up,
      yd = order / 27,
      bags = c.ceil(order / c.us("yield"));
    const ready = yd * c.us("yardPrice"),
      bagged = bags * c.num("bagPrice");
    c.step(
      "Slab volume for " +
        shapeSummary(c) +
        ": " +
        c.f(base) +
        " ft³. With " +
        c.v.waste +
        "% allowance the order is " +
        c.f(order) +
        " ft³, or " +
        c.f(yd) +
        " yd³.",
    );
    c.step(
      c.f(order) +
        " ft³ ÷ " +
        c.f(c.us("yield")) +
        " ft³ per bag rounds up to " +
        bags +
        " bags.",
    );
    const selected = c.v.supply === READY ? ready : bagged;
    if (c.v.supply === READY)
      c.detail("Ready-mix concrete", c.out("yard", yd), c.unit("yard"), c.num("yardPrice"));
    else c.detail("Bagged concrete", bags, "bag", c.num("bagPrice"));
    let gravel = 0;
    if (c.v.base === "Yes") {
      const bv =
        c.sum(
          c.rows.areas,
          (r) => (rowArea(c, r) * c.us("baseDepth") * +r.qty) / 12,
        ) * c.up;
      gravel = (bv / 27) * c.us("basePrice");
      c.step(
        "The sub-base adds " + c.f(bv) + " ft³ (" + c.f(bv / 27) + " yd³) of gravel.",
      );
      c.detail(
        "Gravel sub-base",
        c.out("yard", bv / 27),
        c.unit("yard"),
        c.num("basePrice"),
      );
      c.line("Sub-base gravel", c.out("yard", bv / 27), c.unit("yard"));
    }
    c.detail("Delivery or short-load fee", 1, "order", c.num("delivery"));
    c.line("Concrete to order", c.out("yard", yd), c.unit("yard"));
    c.line("Cubic feet", order, "ft³");
    c.line("Cubic yards", yd, "yd³");
    c.line("Cubic meters", order * 0.028316846592, "m³");
    c.line("Bags required", bags);
    c.money("Cost if ready-mix", ready);
    c.money("Cost if bagged", bagged);
    c.money("Concrete cost", selected);
    c.total("Estimated total", selected + gravel + c.num("delivery"));
  },
  diagram: (c) =>
    prism(c, "Concrete slab", "Plan size and thickness of the first slab."),
  guide: {
    formula:
      "Multiply each slab's area by its thickness in feet to find cubic feet, add the waste allowance and divide by 27 for cubic yards. For bagged mix, divide the cubic feet by the volume one bag yields and round up. An optional gravel sub-base is calculated the same way with its own thickness.",
    example:
      "A 20 × 10 ft slab poured 4 in thick holds 200 × 4 ÷ 12 = 66.67 ft³. A 10% allowance gives 73.33 ft³, or 2.72 yd³, costing $407.41 at $150 per cubic yard. Bagged mix at 0.6 ft³ per bag needs 123 bags. A 4 in gravel sub-base adds 2.72 yd³, costing $130.37 at $48 per cubic yard, for a total of $537.78.",
    steps: [
      "Select units and enter the slab shape, size and thickness.",
      "Set the waste allowance, then enter the ready-mix and bag prices you were quoted.",
      "Choose whether to include a gravel sub-base and which supply method drives the total.",
    ],
    limits:
      "The estimate assumes a flat slab with a uniform thickness. Thickened edges, footings, reinforcement and sloped sub-grades change the quantity. It does not assess slab design, drainage or code requirements.",
    faq: [
      [
        "Should I order ready-mix or bags?",
        "Compare the two cost lines. Many people use bags for small pours and ready-mix for larger ones, but delivery fees and your own labor change the answer.",
      ],
      [
        "Why do I need a waste allowance?",
        "Uneven sub-grades, spillage and form movement use more concrete than the exact volume. Enter the allowance that suits your job.",
      ],
    ],
  },
  method: {
    equations: [
      ["Slab volume", tex`V=\sum_i n_i\,A_i\,\frac{t_i}{12}`],
      ["Order volume and cubic yards", tex`V_o=V(1+w),\qquad Y=\frac{V_o}{27}`],
      ["Bags and concrete cost", tex`N=\left\lceil\frac{V_o}{y}\right\rceil,\qquad C_c=Yp_y\ \text{or}\ Np_b`],
      ["Optional sub-base and total cost", tex`Y_b=\frac{(1+w)\sum_i n_i A_i\,d_b/12}{27},\qquad C=C_c+Y_bp_{base}+F`],
    ],
    variables: [
      ["A_i", "Plan area of shape i in square feet."],
      ["t_i", "Slab thickness in inches (centimeters are converted internally)."],
      ["n_i", "Count of identical slabs."],
      ["V,V_o", "Volume before and after the allowance, in cubic feet."],
      ["Y", "Order volume in cubic yards."],
      ["y", "Volume of concrete one bag yields, in cubic feet."],
      ["p_y,p_b", "Ready-mix price per cubic yard and price per bag."],
      ["d_b", "Optional sub-base thickness in inches, applied to all slab areas."],
      ["Y_b", "Sub-base volume in cubic yards including the same allowance; zero when excluded."],
      ["p_{base}", "Sub-base gravel price per cubic yard."],
      ["C_c", "Selected concrete cost in dollars, before gravel and delivery."],
      ["F", "One-time delivery or short-load charge in dollars."],
      wasteVar,
      ceilVar,
      costVar,
    ],
    interpretation:
      "Compare the ready-mix and bagged costs before choosing a supply method. Bags are rounded up, so the bagged order always covers at least the volume you need.",
    referenceTitle: "Concrete in one cubic yard at common slab thicknesses",
    referenceHeaders: ["Slab thickness", "Area one yd³ covers"],
    referenceRows: [
      ["4 inches", "81 ft²"],
      ["5 inches", "64.8 ft²"],
      ["6 inches", "54 ft²"],
      ["8 inches", "40.5 ft²"],
    ],
    mistakes: [
      "Entering thickness in feet when the field is in inches.",
      "Forgetting the gravel sub-base volume when pricing the whole job.",
      "Ordering the exact volume, which leaves no margin for uneven ground.",
    ],
    sources: [sources.concrete, sources.cubicYard, sources.nistConversions],
  },
};

export const cement: ExtraCalc = {
  id: "cement",
  name: "Cement Calculator",
  group: "Concrete & masonry",
  category: "construction-calculators",
  keyword: "cement calculator",
  description:
    "Split a concrete volume into cement, sand and aggregate for a chosen mix ratio.",
  snippet:
    "Calculate cement bags, sand and aggregate for a concrete mix ratio. Enter the slab size and ratio to see quantities and cost in US or metric units.",
  related: ["concrete-slab", "concrete", "sand"],
  spec: {
    fields: [
      n("waste", "Waste allowance (%)", 10, undefined, 0, 100),
      pos("cementPart", "Cement parts in the mix", 1),
      pos("sandPart", "Sand parts in the mix", 2),
      pos("aggPart", "Aggregate parts in the mix", 4),
      pos("dry", "Dry-volume factor", 1.54),
      pos("bagWeight", "Weight of one cement bag", 94, "weight"),
      pos("cementDensity", "Bulk density of cement", 94, "density"),
      pos("sandDensity", "Bulk density of sand", 100, "density"),
      pos("aggDensity", "Bulk density of aggregate", 100, "density"),
      n("bagPrice", "Price per cement bag ($)", 12),
      n("sandPrice", "Sand price per cubic yard", 40, "yardPrice"),
      n("aggPrice", "Aggregate price per cubic yard", 45, "yardPrice"),
    ],
    groups: [areaGroup({ label: "Pour", depth: { label: "Thickness", initial: 4 } })],
  },
  help: {
    ...areaHelp,
    depth: "Thickness of the finished concrete.",
    waste: wasteHelp,
    cementPart: "Cement share of the mix ratio, such as 1 in 1:2:4.",
    sandPart: "Sand share of the mix ratio, such as 2 in 1:2:4.",
    aggPart: "Coarse aggregate share of the mix ratio, such as 4 in 1:2:4.",
    dry: "Dry materials occupy more volume than the wet concrete they make. 1.54 is a commonly used planning factor; adjust it for your materials.",
    bagWeight: "Weight printed on one cement bag.",
    cementDensity: "Loose bulk density of cement. A 94 lb bag at 94 lb/ft³ holds about 1 ft³.",
    sandDensity: "Loose bulk density of sand, used to report weights.",
    aggDensity: "Loose bulk density of aggregate, used to report weights.",
    bagPrice: "Price for one bag of cement.",
    sandPrice: "Price for one cubic yard of sand (metric: m³).",
    aggPrice: "Price for one cubic yard of aggregate (metric: m³).",
  },
  settings: {
    advanced: ["dry", "bagWeight", "cementDensity", "sandDensity", "aggDensity", "bagPrice", "sandPrice", "aggPrice"],
    secondary: "Cement bags",
    measure:
      "Measure each pour inside the forms and enter the ratio of cement : sand : aggregate by volume.",
    scope:
      "Includes the cement, sand and aggregate for the entered ratio, with allowance and prices. Water, admixtures, reinforcement, forms and labor are separate. Mix design and strength are not assessed.",
  },
  visible: (key, d) => shapeVisible(key, d),
  compute: (c) => {
    const wet = slabVolume(c) * c.up,
      dry = wet * c.us("dry"),
      parts = c.us("cementPart") + c.us("sandPart") + c.us("aggPart");
    const cementVol = (dry * c.us("cementPart")) / parts,
      sandVol = (dry * c.us("sandPart")) / parts,
      aggVol = (dry * c.us("aggPart")) / parts;
    const bagVol = c.us("bagWeight") / c.us("cementDensity"),
      bags = c.ceil(cementVol / bagVol);
    const sandTons = (sandVol * c.us("sandDensity")) / 2000,
      aggTons = (aggVol * c.us("aggDensity")) / 2000;
    c.step(
      "Wet volume for " + shapeSummary(c) + ": " + c.f(wet) + " ft³ with the allowance. Dry materials need " + c.f(wet) + " × " + c.f(c.us("dry")) + " = " + c.f(dry) + " ft³.",
    );
    c.step(
      "Split " + c.f(dry) + " ft³ in the ratio " + c.v.cementPart + ":" + c.v.sandPart + ":" + c.v.aggPart + ": cement " + c.f(cementVol) + " ft³, sand " + c.f(sandVol) + " ft³ and aggregate " + c.f(aggVol) + " ft³.",
    );
    c.step(
      "One bag holds " + c.f(bagVol) + " ft³, so " + c.f(cementVol) + " ft³ of cement rounds up to " + bags + " bags.",
    );
    const sandCost = (sandVol / 27) * c.us("sandPrice"),
      aggCost = (aggVol / 27) * c.us("aggPrice"),
      bagCost = bags * c.num("bagPrice");
    c.detail("Cement bags", bags, "bag", c.num("bagPrice"));
    c.detail("Sand", c.out("yard", sandVol / 27), c.unit("yard"), c.num("sandPrice"));
    c.detail("Aggregate", c.out("yard", aggVol / 27), c.unit("yard"), c.num("aggPrice"));
    c.line("Wet concrete volume", wet, "ft³");
    c.line("Dry volume of materials", dry, "ft³");
    c.line("Cement bags", bags);
    c.line("Cement volume", cementVol, "ft³");
    c.line("Sand volume", sandVol / 27, "yd³");
    c.line("Aggregate volume", aggVol / 27, "yd³");
    c.line("Sand weight (US tons)", sandTons, "ton");
    c.line("Aggregate weight (US tons)", aggTons, "ton");
    c.money("Cement cost", bagCost);
    c.money("Sand cost", sandCost);
    c.money("Aggregate cost", aggCost);
    c.total("Estimated total", bagCost + sandCost + aggCost);
  },
  diagram: (c) =>
    prism(c, "Concrete pour", "Plan size and thickness of the first pour."),
  guide: {
    formula:
      "Find the wet concrete volume, then multiply by a dry-volume factor to allow for voids in the dry materials. Divide the dry volume between cement, sand and aggregate in proportion to the mix ratio. Convert the cement volume to bags using the bag weight and cement bulk density, then price each material.",
    example:
      "A 20 × 10 ft pour 4 in thick is 66.67 ft³; with a 10% allowance it is 73.33 ft³. The dry volume is 73.33 × 1.54 = 112.93 ft³. At 1:2:4, cement is 16.13 ft³ (17 bags of 1 ft³), sand is 1.20 yd³ and aggregate is 2.39 yd³. At $12 per bag, $40 per yd³ of sand and $45 per yd³ of aggregate the total is $359.36.",
    steps: [
      "Enter each pour's shape, size and thickness, plus an allowance.",
      "Set the cement : sand : aggregate ratio and the dry-volume factor.",
      "Enter bag size, bulk densities and prices to see quantities and cost.",
    ],
    limits:
      "The ratio and dry-volume factor are planning inputs, not a mix design. Strength, water content and admixtures are outside this tool, and structural work needs professional specification.",
    faq: [
      [
        "Why multiply the wet volume by about 1.54?",
        "Dry cement, sand and aggregate contain air voids that disappear when the mix is wet and compacted, so more dry material is needed than the finished volume. The factor is editable.",
      ],
      [
        "Can I use this for premixed bags?",
        "Use the Concrete Slab Calculator for premixed bags. This tool is for mixing your own cement, sand and aggregate.",
      ],
    ],
  },
  method: {
    equations: [
      ["Dry volume", tex`V_d=V_w(1+w)\,f`],
      ["Share of each material", tex`V_k=V_d\,\frac{r_k}{r_c+r_s+r_a}`],
      ["Cement bags", tex`N=\left\lceil\frac{V_c}{m/\rho_c}\right\rceil`],
    ],
    variables: [
      ["V_w", "Wet concrete volume in cubic feet."],
      ["f", "Dry-volume factor that allows for voids."],
      ["r_c,r_s,r_a", "Cement, sand and aggregate parts in the mix ratio."],
      ["V_c", "Cement volume in cubic feet."],
      ["m,\\rho_c", "Cement bag weight and cement bulk density."],
      wasteVar,
      ceilVar,
      costVar,
    ],
    interpretation:
      "Use the bag count and the sand and aggregate volumes to build an order. Changing the ratio changes how much of the dry volume is cement.",
    referenceTitle: "Cement share at a dry-volume factor of 1.54",
    referenceHeaders: ["Mix ratio (cement:sand:aggregate)", "Cement per 1 m³ of wet concrete"],
    referenceRows: [
      ["1:1:2", "0.385 m³"],
      ["1:1.5:3", "0.28 m³"],
      ["1:2:4", "0.22 m³"],
      ["1:3:6", "0.154 m³"],
    ],
    mistakes: [
      "Using the wet volume as the dry volume, which under-orders every material.",
      "Mixing mass and volume ratios in the same calculation.",
      "Forgetting that the bag weight and density decide how much one bag holds.",
    ],
    sources: [sources.cement, sources.concrete, sources.nistConversions],
  },
};
