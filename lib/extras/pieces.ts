import { count, g, n, pos, txt, type Group } from "../calc-fields";
import type { Ctx, Diagram } from "../calc-ctx";
import type { ExtraCalc } from "./types";
import {
  areaGroup,
  areaHelp,
  ceilVar,
  costVar,
  shapeVisible,
  sources,
  tex,
  totalArea,
  wasteVar,
} from "./shared";

// Piece-count calculators: paver, sod, wallpaper, plywood, siding, insulation,
// baseboard, gutter, stud and concrete-block.

// Retain genuine fractions; only suppress floating-point conversion noise.
const whole = (c: Ctx, x: number) => c.ceil(x);
const wholeDown = (x: number) => {
  const nearest = Math.round(x);
  return nearest > 0 && Math.abs(x - nearest) <= 4 * Number.EPSILON * Math.max(1, x)
    ? nearest : Math.floor(x);
};
const wasteField = (label: string, v: number) =>
  n("waste", label, v, undefined, 0, 100);
// Field validation of an empty (deleted) group row hands over an empty record.
const hasRow = (_key: string, d: Record<string, string>) =>
  Object.keys(d).length > 0;
const fixed = (x: number, digits = 1) => x.toFixed(digits);

function netArea(gross: number, opens: number) {
  if (opens - gross > 8 * Number.EPSILON * Math.max(gross, opens))
    throw Error("Openings exceed the measured wall area.");
  return Math.max(0, gross - opens);
}
function measured(c: Ctx, usFeet: number) {
  return c.f(c.out("length", usFeet)) + " " + c.unit("length");
}
function firstSize(c: Ctx): [number, number] {
  const r = c.rows.areas[0];
  return r.shape === "Circle"
    ? [+r.diameter, +r.diameter]
    : [+r.length, +r.width];
}
function planLabels(c: Ctx, inside: string): string[] {
  const r = c.rows.areas[0],
    u = " " + c.unit("length");
  if (r.shape === "Circle") return ["Diameter " + c.f(+r.diameter) + u, "", inside];
  const tri = r.shape === "Triangle";
  return [
    (tri ? "Base " : "Length ") + c.f(+r.length) + u,
    (tri ? "Height " : "Width ") + c.f(+r.width) + u,
    inside,
  ];
}
const openingGroup = (prefix: string): Group =>
  g(
    "openings",
    "Opening",
    [
      txt(prefix + "Name", "Opening name", "Door"),
      pos(prefix + "W", "Width", 3, "length"),
      pos(prefix + "H", "Height", 7, "length"),
      count(prefix + "Qty", "Count", 1),
    ],
    0,
  );
const openingHelp = (prefix: string) => ({
  [prefix + "Name"]: "Short description of the opening, such as door, window or garage door.",
  [prefix + "W"]: "Width of the opening that will not receive material.",
  [prefix + "H"]: "Height of the opening that will not receive material.",
  [prefix + "Qty"]: "Number of identical openings with these dimensions.",
});

/* ------------------------------------------------------------------ paver */

const pavers: ExtraCalc = {
  id: "paver",
  name: "Paver Calculator",
  group: "Landscaping & earthworks",
  category: "construction-calculators",
  keyword: "paver calculator",
  description:
    "Count the pavers for a patio or walkway from paver size and joint gap, plus the base and sand volumes.",
  snippet:
    "Work out how many pavers a patio, path or driveway needs from paver size and joint gap, with base gravel and bedding sand volumes and cost in US or metric.",
  related: ["gravel", "sand", "concrete-slab"],
  spec: {
    fields: [
      pos("pavL", "Paver length", 9, "small"),
      pos("pavW", "Paver width", 6, "small"),
      n("joint", "Joint gap", 0.125, "small"),
      wasteField("Waste and cutting allowance (%)", 10),
      pos("baseDepth", "Compacted base depth", 4, "small"),
      pos("sandDepth", "Bedding sand depth", 1, "small"),
      n("price", "Price per paver ($)", 1.25),
      n("basePrice", "Base material price", 45, "yardPrice"),
      n("sandPrice", "Bedding sand price", 40, "yardPrice"),
    ],
    groups: [areaGroup()],
    tip: "Use the paver size from the product label and the joint gap you plan to leave. Cut pavers at edges and curves, so keep a waste allowance.",
  },
  help: {
    ...areaHelp,
    pavL: "Length of one paver as labeled. Interlocking shapes can be entered by their overall length.",
    pavW: "Width of one paver as labeled.",
    joint:
      "Gap between neighboring pavers. It is added to both paver dimensions so every paver occupies its own size plus one joint.",
    waste:
      "Allowance for cut pavers, breakage and spares, applied to the paver count and to the base and sand volumes.",
    baseDepth:
      "Compacted depth of the base layer. The right depth depends on soil and traffic, so follow the paver supplier's guidance.",
    sandDepth: "Depth of the leveling or bedding sand layer under the pavers.",
    price: "Price for one paver.",
    basePrice: "Price per cubic yard (metric: m³) of base gravel.",
    sandPrice: "Price per cubic yard (metric: m³) of bedding sand.",
  },
  settings: {
    advanced: ["price", "basePrice", "sandPrice"],
    secondary: "Pavers required",
    measure:
      "Measure the finished paved footprint of each shape, then enter the paver size, joint gap and the base and sand depths in the small unit.",
    scope:
      "Includes whole pavers with an allowance, base and bedding-sand volumes and their cost. Edge restraints, geotextile, polymeric sand, excavation and labor are separate.",
  },
  visible: shapeVisible,
  compute: (c) => {
    const area = totalArea(c),
      j = c.us("joint"),
      pl = c.us("pavL"),
      pw = c.us("pavW"),
      each = ((pl + j) * (pw + j)) / 144,
      raw = (area * c.up) / each,
      pieces = whole(c, raw);
    const baseYd = (((area * c.us("baseDepth")) / 12) * c.up) / 27,
      sandYd = (((area * c.us("sandDepth")) / 12) * c.up) / 27;
    c.step(
      "One paver and its joint occupy (" +
        c.f(pl) +
        " + " +
        c.f(j) +
        ") × (" +
        c.f(pw) +
        " + " +
        c.f(j) +
        ") ÷ 144 = " +
        c.f(each) +
        " ft².",
    );
    c.step(
      c.f(area) +
        " ft² × " +
        c.f(c.up) +
        " ÷ " +
        c.f(each) +
        " ft² = " +
        c.f(raw) +
        ", rounded up to " +
        pieces +
        " pavers.",
    );
    c.step(
      "Base: " +
        c.f(area) +
        " ft² × " +
        c.f(c.us("baseDepth")) +
        " in ÷ 12 × " +
        c.f(c.up) +
        " ÷ 27 = " +
        c.f(baseYd) +
        " yd³. Sand at " +
        c.f(c.us("sandDepth")) +
        " in: " +
        c.f(sandYd) +
        " yd³.",
    );
    const paverCost = pieces * c.num("price"),
      baseCost = baseYd * c.us("basePrice"),
      sandCost = sandYd * c.us("sandPrice");
    c.detail("Pavers", pieces, "paver", c.num("price"));
    c.detail("Base material", c.out("yard", baseYd), c.unit("yard"), c.num("basePrice"));
    c.detail("Bedding sand", c.out("yard", sandYd), c.unit("yard"), c.num("sandPrice"));
    c.line("Pavers required", pieces);
    c.line("Area covered", c.out("area", area), c.unit("area"));
    c.line("Area per paver with joint", c.out("area", each), c.unit("area"));
    c.line("Pavers per " + c.unit("area"), pieces / c.out("area", area));
    c.line("Base material volume", c.out("yard", baseYd), c.unit("yard"));
    c.line("Bedding sand volume", c.out("yard", sandYd), c.unit("yard"));
    const materials = paverCost + baseCost + sandCost;
    c.money("Material cost", materials);
    c.total("Estimated total", materials);
  },
  diagram: (c): Diagram => {
    const [L, W] = firstSize(c),
      each =
        ((c.us("pavL") + c.us("joint")) * (c.us("pavW") + c.us("joint"))) / 144;
    const approx = whole(c, (totalArea(c) * c.up) / each);
    return {
      kind: "plan",
      title: "Paved area",
      description:
        "Plan view of the first entered area, divided to suggest a field of pavers.",
      caption: "Plan size of the first area and the total paver count.",
      labels: planLabels(c, approx + " pavers"),
      ratios: [L, W],
    };
  },
  guide: {
    formula:
      "Add the paver size and the joint gap in each direction, multiply to get the footprint of one paver in square feet, then divide the paved area (plus waste) by that footprint and round up. The base and bedding sand are the area times each depth, divided by 12 and 27 to give cubic yards.",
    example:
      "A 20 × 10 ft patio is 200 ft². A 9 × 6 in paver with a 1/8 in joint occupies 9.125 × 6.125 ÷ 144 = 0.3881 ft², so 200 × 1.10 ÷ 0.3881 = 566.8, which rounds up to 567 pavers. A 4 in base and a 1 in sand layer with the same 10% allowance are 2.716 yd³ and 0.679 yd³. At $1.25 per paver, $45 and $40 per yd³ the estimate is $858.13.",
    steps: [
      "Enter each paved shape and the paver size and joint gap from the product label.",
      "Set the base and bedding sand depths and a waste allowance for cut pavers.",
      "Enter your prices and read the paver count, material volumes and estimated cost.",
    ],
    limits:
      "The count assumes pavers laid in a straight grid with a constant joint. Patterns with many diagonal cuts, curved edges and mixed-size patterns need a larger allowance. Base depth, sand depth and compaction rules vary by soil, climate and traffic, so replace them with the figures your supplier recommends.",
    faq: [
      [
        "Does the joint gap change the number of pavers?",
        "Yes. Each paver effectively covers its size plus one joint, so a wider gap reduces the count slightly. The calculator adds the gap to both dimensions.",
      ],
      [
        "Why are base and sand volumes included?",
        "Pavers sit on a compacted base and a thin bedding layer, and both are bought by volume. They are shown separately so you can compare them with delivery loads.",
      ],
    ],
  },
  method: {
    equations: [
      ["Footprint of one paver", tex`a=\frac{(L_p+j)(W_p+j)}{144}\ \text{ft}^2`],
      ["Pavers to buy", tex`N=\left\lceil\frac{A\,(1+w)}{a}\right\rceil`],
      ["Base or sand volume", tex`Y_k=\frac{A\,d_k}{12\cdot 27}\,(1+w)\ \text{yd}^3`],
      ["Cost", tex`C=N\,p+Y_b\,p_b+Y_s\,p_s`],
    ],
    variables: [
      ["L_p,W_p", "Paver length and width in inches."],
      ["j", "Joint gap in inches."],
      ["a", "Area one paver occupies, including its joint, in square feet."],
      ["A", "Total paved plan area in square feet."],
      ["N", "Number of whole pavers purchased."],
      ["d_k", "Depth of layer k in inches (base or sand)."],
      ["Y_b,Y_s", "Base and bedding sand volumes in cubic yards."],
      ["p,p_b,p_s", "Price per paver and price per cubic yard of base and sand."],
      wasteVar,
      ceilVar,
      costVar,
    ],
    interpretation:
      "Buy the whole-paver count and keep any spares from the same production lot, since color can vary between batches. Compare the base and sand volumes with how your supplier sells loads.",
    referenceTitle: "Pavers per 100 ft² with a 1/8 in joint, before waste",
    referenceHeaders: ["Paver size", "Pavers per 100 ft²"],
    referenceRows: (
      [
        [4, 8],
        [6, 6],
        [6, 9],
        [12, 12],
        [12, 24],
      ] as [number, number][]
    ).map(([l, w]): [string, string] => [
      l + " × " + w + " in",
      fixed(100 / (((l + 0.125) * (w + 0.125)) / 144)),
    ]),
    mistakes: [
      "Ignoring the joint gap, which slightly overstates the paver count.",
      "Entering base and sand depth in feet when the fields are in inches.",
      "Forgetting extra cuts on curves, diagonals and edge courses.",
      "Mixing pavers from different production lots when topping up later.",
    ],
    sources: [sources.paver, sources.squareFoot, sources.cubicYard],
  },
};

/* -------------------------------------------------------------------- sod */

const sod: ExtraCalc = {
  id: "sod",
  name: "Sod Calculator",
  group: "Landscaping & earthworks",
  category: "construction-calculators",
  keyword: "sod calculator",
  description:
    "Turn lawn dimensions into the number of sod rolls, planning pallets and cost.",
  snippet:
    "Calculate how many sod rolls a new lawn needs from its area and roll size, with a waste allowance, planning pallets and cost, in US or metric units.",
  related: ["topsoil", "mulch", "square-footage"],
  spec: {
    fields: [
      pos("rollL", "Roll length", 5, "length"),
      pos("rollW", "Roll width", 2, "length"),
      wasteField("Waste and trimming allowance (%)", 5),
      pos("pallet", "Coverage per pallet", 450, "area"),
      n("price", "Price per roll ($)", 6),
    ],
    groups: [areaGroup()],
    tip: "Roll sizes differ between growers. Enter the size your grower cuts and ask what area a pallet covers.",
  },
  help: {
    ...areaHelp,
    rollL: "Length of one rolled strip of sod as the grower cuts it.",
    rollW: "Width of one rolled strip of sod.",
    waste:
      "Allowance for trimming around beds, curves and edges, entered as a percentage of the lawn area.",
    pallet:
      "Area one pallet covers. The 450 ft² default is a planning value, so replace it with your grower's pallet size.",
    price: "Price for one roll.",
  },
  settings: {
    advanced: ["pallet", "price"],
    secondary: "Rolls required",
    measure:
      "Measure each lawn section separately, enter the roll size your grower cuts, and add an allowance for trimming.",
    scope:
      "Includes whole rolls, a planning pallet count and the roll cost. Soil preparation, topsoil, delivery, starter fertilizer and labor are separate.",
  },
  visible: shapeVisible,
  compute: (c) => {
    const area = totalArea(c),
      roll = c.us("rollL") * c.us("rollW"),
      raw = (area * c.up) / roll,
      rolls = whole(c, raw),
      ordered = rolls * roll,
      pallets = whole(c, ordered / c.us("pallet"));
    c.step(
      "One roll covers " +
        c.f(c.us("rollL")) +
        " × " +
        c.f(c.us("rollW")) +
        " = " +
        c.f(roll) +
        " ft².",
    );
    c.step(
      c.f(area) +
        " ft² × " +
        c.f(c.up) +
        " ÷ " +
        c.f(roll) +
        " ft² = " +
        c.f(raw) +
        ", rounded up to " +
        rolls +
        " rolls.",
    );
    c.step(
      rolls +
        " rolls cover " +
        c.f(ordered) +
        " ft². At " +
        c.f(c.us("pallet")) +
        " ft² per pallet that is " +
        c.f(ordered / c.us("pallet")) +
        " pallets, so plan for " +
        pallets +
        ".",
    );
    const cost = rolls * c.num("price");
    c.detail("Sod rolls", rolls, "roll", c.num("price"));
    c.line("Rolls required", rolls);
    c.line("Lawn area", c.out("area", area), c.unit("area"));
    c.line("Area per roll", c.out("area", roll), c.unit("area"));
    c.line("Sod area ordered", c.out("area", ordered), c.unit("area"));
    c.line("Pallets (planning)", pallets);
    c.money("Material cost", cost);
    c.total("Estimated total", cost);
  },
  diagram: (c): Diagram => {
    const [L, W] = firstSize(c),
      rolls = whole(
        c,
        (totalArea(c) * c.up) / (c.us("rollL") * c.us("rollW")),
      );
    return {
      kind: "plan",
      title: "Lawn area",
      description:
        "Plan view of the first entered lawn section, divided to suggest rolls of sod.",
      caption: "Plan size of the first section and the total roll count.",
      labels: planLabels(c, rolls + " rolls"),
      ratios: [L, W],
    };
  },
  guide: {
    formula:
      "Multiply the roll length by the roll width to get the area one roll covers. Divide the lawn area, increased by the trimming allowance, by that roll area and round up to whole rolls. Pallets are the ordered area divided by the grower's pallet coverage, rounded up.",
    example:
      "A 20 × 10 ft lawn is 200 ft². With a 5% allowance that is 210 ft². A 5 × 2 ft roll covers 10 ft², so 210 ÷ 10 = 21 rolls. 21 rolls cover 210 ft², under half of a 450 ft² pallet, so plan for 1 pallet. At $6 per roll the cost is $126.00.",
    steps: [
      "Enter each lawn section and the roll size your grower supplies.",
      "Set an allowance for trimming and replace the pallet coverage with your grower's figure.",
      "Enter the price per roll and read the rolls, pallets and cost.",
    ],
    limits:
      "The pallet coverage is a planning value only, because growers pack different roll sizes and pallet counts. Sod is perishable, so order close to the install date. Slopes, edging and irregular beds can need more trimming than the default allowance.",
    faq: [
      [
        "How much extra sod should I order?",
        "It depends on how many curves and edges you trim. A small allowance suits simple rectangles and more is sensible for curved beds, so adjust the percentage to the job.",
      ],
      [
        "Why show pallets as well as rolls?",
        "Many growers deliver by the pallet, so the pallet estimate helps you compare loads. Replace the planning coverage with the pallet size on your quote.",
      ],
    ],
  },
  method: {
    equations: [
      ["Area of one roll", tex`a=L_r\,W_r`],
      ["Rolls to buy", tex`N=\left\lceil\frac{A\,(1+w)}{a}\right\rceil`],
      ["Pallets and cost", tex`P=\left\lceil\frac{N\,a}{c_p}\right\rceil,\qquad C=N\,p`],
    ],
    variables: [
      ["L_r,W_r", "Roll length and width in feet."],
      ["a", "Area covered by one roll in square feet."],
      ["A", "Total lawn area in square feet."],
      ["N", "Whole rolls purchased."],
      ["c_p", "Area covered by one pallet, a planning value you can replace."],
      ["P", "Planning count of pallets, rounded up."],
      ["p", "Price per roll."],
      wasteVar,
      ceilVar,
      costVar,
    ],
    interpretation:
      "Round up to whole rolls and keep the extra for trimming. If your grower sells by the pallet or by the square foot, compare the ordered area with the quote.",
    referenceTitle: "Rolls per 1,000 ft² for example roll sizes, before waste",
    referenceHeaders: ["Roll size", "Area per roll and rolls"],
    referenceRows: (
      [
        [2, 3],
        [2, 4],
        [2, 5],
        [2, 6],
      ] as [number, number][]
    ).map(([w, l]): [string, string] => [
      w + " × " + l + " ft",
      w * l + " ft² · " + fixed(1000 / (w * l)) + " rolls",
    ]),
    mistakes: [
      "Using the lawn area without any allowance for trimming.",
      "Assuming every grower cuts the same roll size or pallet coverage.",
      "Ordering well before installation so the sod waits and dries out.",
      "Entering a diameter or base where the shape needs a length and width.",
    ],
    sources: [sources.sod, sources.squareFoot],
  },
};

/* -------------------------------------------------------------- wallpaper */

const wallpaper: ExtraCalc = {
  id: "wallpaper",
  name: "Wallpaper Calculator",
  group: "Flooring & finishing",
  category: "construction-calculators",
  keyword: "wallpaper calculator",
  description:
    "Count the wallpaper rolls for a room from its perimeter, wall height, roll size and pattern repeat.",
  snippet:
    "Find how many wallpaper rolls a room needs from wall height, roll width and length, pattern repeat and trim allowance, with spare paper and cost in US or metric.",
  related: ["paint", "drywall", "square-footage"],
  spec: {
    fields: [
      pos("length", "Room length", 12, "length"),
      pos("width", "Room width", 10, "length"),
      pos("height", "Wall height", 8, "length"),
      pos("rollW", "Roll width", 20.5, "small"),
      pos("rollL", "Roll length", 33, "length"),
      n("repeat", "Pattern repeat", 0, "small"),
      n("trim", "Trim allowance per drop", 4, "small"),
      wasteField("Spare allowance (%)", 5),
      n("price", "Price per roll ($)", 38),
    ],
    tip: "Enter 0 for the pattern repeat with plain or random-match paper. Check the repeat printed on the roll label for patterned paper.",
  },
  help: {
    length: "Length of the rectangular room. Wallpaper strips run around the whole perimeter.",
    width: "Width of the rectangular room.",
    height: "Floor-to-ceiling height of the wall to be covered.",
    rollW: "Printed width of one roll. The default is a planning value, so use the width on your roll label.",
    rollL: "Usable length of one roll as printed on the label.",
    repeat:
      "Vertical distance before the pattern repeats. Each drop is lengthened to a whole multiple of it so patterns line up. Enter 0 for no repeat.",
    trim: "Extra paper added to every drop for trimming at the ceiling and baseboard.",
    waste: "Spare paper for mistakes and future repairs, as a percentage of the rolls needed.",
    price: "Price for one roll.",
  },
  settings: {
    advanced: ["price"],
    secondary: "Drops needed",
    measure:
      "Measure the room length, width and wall height. Take the roll width, roll length and pattern repeat from the roll label.",
    scope:
      "Covers the full room perimeter and does not deduct doors or windows, which is a conservative allowance. Patterned paper can need extra rolls, and adhesive, liner and labor are separate.",
  },
  compute: (c) => {
    const L = c.us("length"),
      W = c.us("width"),
      H = c.us("height"),
      perimeter = 2 * (L + W),
      rollW = c.us("rollW") / 12,
      rollL = c.us("rollL"),
      repeat = c.us("repeat") / 12,
      trim = c.us("trim") / 12;
    const drops = whole(c, perimeter / rollW),
      cut = H + trim,
      dropLength = repeat > 0 ? whole(c, cut / repeat) * repeat : cut,
      strips = wholeDown(rollL / dropLength);
    if (strips < 1) throw Error("The roll is shorter than one drop.");
    const raw = (drops / strips) * c.up,
      rolls = whole(c, raw);
    c.step(
      "Perimeter 2 × (" +
        c.f(L) +
        " + " +
        c.f(W) +
        ") = " +
        c.f(perimeter) +
        " ft. A " +
        c.f(c.us("rollW")) +
        " in roll needs " +
        c.f(perimeter / rollW) +
        " strips, rounded up to " +
        drops +
        " drops.",
    );
    c.step(
      "Each drop is " +
        c.f(H) +
        " ft + " +
        c.f(trim) +
        " ft trim" +
        (repeat > 0
          ? ", rounded up to a whole " + c.f(repeat) + " ft repeat"
          : "") +
        " = " +
        c.f(dropLength) +
        " ft, so a " +
        c.f(rollL) +
        " ft roll yields " +
        strips +
        " drops.",
    );
    c.step(
      drops +
        " ÷ " +
        strips +
        " × " +
        c.f(c.up) +
        " = " +
        c.f(raw) +
        ", rounded up to " +
        rolls +
        " rolls.",
    );
    const cost = rolls * c.num("price");
    c.detail("Wallpaper rolls", rolls, "roll", c.num("price"));
    c.line("Rolls required", rolls);
    c.line("Drops needed", drops);
    c.line("Drop length", c.out("length", dropLength), c.unit("length"));
    c.line("Drops per roll", strips);
    c.line("Room perimeter", c.out("length", perimeter), c.unit("length"));
    c.line("Wall area (no openings deducted)", c.out("area", perimeter * H), c.unit("area"));
    c.money("Material cost", cost);
    c.total("Estimated total", cost);
  },
  diagram: (c): Diagram => {
    const perimeter = 2 * (c.us("length") + c.us("width")),
      rollW = c.us("rollW"),
      drops = whole(c, perimeter / (rollW / 12));
    return {
      kind: "wall",
      title: "Wall covered by wallpaper drops",
      description:
        "Elevation of the unrolled room perimeter with vertical lines showing the width of each drop.",
      caption: "Room perimeter unrolled, divided into drops of one roll width.",
      labels: [
        "Perimeter " + measured(c, perimeter),
        "Height " + measured(c, c.us("height")),
        c.f(c.out("small", rollW)) + " " + c.unit("small") + " roll · " + drops + " drops",
      ],
      ratios: [
        c.out("length", perimeter),
        c.out("length", c.us("height")),
        c.out("length", rollW / 12),
        0,
      ],
    };
  },
  guide: {
    formula:
      "Divide the room perimeter by the roll width and round up to get the number of drops. Each drop is the wall height plus the trim allowance, rounded up to a whole pattern repeat. Divide the roll length by the drop length and round down to get drops per roll, then divide drops by drops per roll, add the spare allowance and round up.",
    example:
      "A 12 × 10 ft room has a 44 ft perimeter. A 20.5 in roll is 1.7083 ft wide, so 44 ÷ 1.7083 = 25.76 rounds up to 26 drops. Each drop is 8 ft + 4 in = 8.3333 ft, so a 33 ft roll yields 3 drops. 26 ÷ 3 × 1.05 = 9.1, which rounds up to 10 rolls. At $38 per roll the cost is $380.00.",
    steps: [
      "Enter the room length, width and wall height.",
      "Enter the roll width and length, the pattern repeat and the trim allowance.",
      "Set a spare allowance and the price per roll, then read the rolls and cost.",
    ],
    limits:
      "Doors and windows are not deducted, which keeps the estimate on the safe side, and patterned paper may still need extra rolls for matching. The room is assumed rectangular with identical wall height. Use the roll label for the real width, length and repeat.",
    faq: [
      [
        "Why are openings not deducted?",
        "Strips beside and above doors and windows still need full-length cuts, and deducting area can leave you short. The result is a conservative allowance you can tighten yourself.",
      ],
      [
        "How does the pattern repeat change the count?",
        "A repeat lengthens every drop to a whole multiple of the repeat so patterns match across seams. Longer drops mean fewer drops per roll and usually more rolls.",
      ],
    ],
  },
  method: {
    equations: [
      ["Drops around the room", tex`D=\left\lceil\frac{2\,(L+W)}{w_r}\right\rceil`],
      [
        "Drop length",
        tex`d=\left\lceil\frac{H+t}{r}\right\rceil r\ \ (r>0),\qquad d=H+t\ \ (r=0)`,
      ],
      ["Drops per roll", tex`s=\left\lfloor\frac{R}{d}\right\rfloor`],
      ["Rolls to buy", tex`N=\left\lceil\frac{D}{s}\,(1+w)\right\rceil`],
    ],
    variables: [
      ["L,W,H", "Room length, room width and wall height in feet."],
      ["w_r", "Roll width in feet."],
      ["R", "Roll length in feet."],
      ["t", "Trim allowance added to each drop, in feet."],
      ["r", "Pattern repeat in feet. Zero means no repeat."],
      ["D", "Number of vertical drops around the room."],
      ["d", "Length of one drop in feet."],
      ["s", "Whole drops cut from one roll."],
      ["N", "Whole rolls purchased."],
      wasteVar,
      ceilVar,
      costVar,
    ],
    interpretation:
      "Because drops per roll is rounded down, a small change in wall height or repeat can change the roll count. Check that the result also suits your own layout around windows and doors.",
    referenceTitle: "Drops from a 33 ft roll by drop length",
    referenceHeaders: ["Drop length (with trim)", "Whole drops per roll"],
    referenceRows: [6, 7, 8, 25 / 3, 11, 12].map((d): [string, string] => [
      fixed(d, 2) + " ft",
      String(Math.floor(33 / d + 1e-9)),
    ]),
    mistakes: [
      "Ordering by wall area and ignoring the paper left over from each drop.",
      "Forgetting that a pattern repeat lengthens every drop.",
      "Using a roll length from one product while pricing a different roll.",
    ],
    sources: [sources.wallpaper, sources.inch, sources.foot],
  },
};

/* ---------------------------------------------------------------- plywood */

const plywood: ExtraCalc = {
  id: "plywood",
  name: "Plywood Calculator",
  group: "Framing, drywall & lumber",
  category: "construction-calculators",
  keyword: "plywood calculator",
  description:
    "Count the plywood sheets needed to cover a floor, roof or wall area, with a waste allowance and cost.",
  snippet:
    "Calculate how many plywood sheets cover a floor, roof deck or wall from area and sheet size, with waste, leftover area and cost, in US or metric units.",
  related: ["drywall", "flooring", "siding"],
  spec: {
    fields: [
      pos("sheetL", "Sheet length", 8, "length"),
      pos("sheetW", "Sheet width", 4, "length"),
      wasteField("Waste and cutting allowance (%)", 10),
      n("price", "Price per sheet ($)", 38),
    ],
    groups: [areaGroup({ label: "Surface" })],
    tip: "Add each separate surface as its own shape. Panels with different thicknesses should be priced as separate runs.",
  },
  help: {
    ...areaHelp,
    sheetL: "Length of one sheet. The common 8 × 4 ft size is the default, and other sizes can be entered.",
    sheetW: "Width of one sheet.",
    waste: "Extra sheets for offcuts, layout and damaged edges, as a percentage of the covered area.",
    price: "Price for one sheet of the thickness and grade you plan to buy.",
  },
  settings: {
    advanced: ["price"],
    secondary: "Sheets required",
    measure:
      "Measure each surface to be covered and enter the sheet size you buy. Add an allowance for offcuts that cannot be reused.",
    scope:
      "Covers whole sheets for the measured area with an allowance. Framing, fasteners, adhesive, cutting layout and labor are separate.",
  },
  visible: shapeVisible,
  compute: (c) => {
    const area = totalArea(c),
      sheet = c.us("sheetL") * c.us("sheetW"),
      raw = (area * c.up) / sheet,
      sheets = whole(c, raw),
      surplus = sheets * sheet - area;
    c.step(
      "One sheet covers " +
        c.f(c.us("sheetL")) +
        " × " +
        c.f(c.us("sheetW")) +
        " = " +
        c.f(sheet) +
        " ft².",
    );
    c.step(
      c.f(area) +
        " ft² × " +
        c.f(c.up) +
        " ÷ " +
        c.f(sheet) +
        " ft² = " +
        c.f(raw) +
        " sheets, rounded up to " +
        sheets +
        ".",
    );
    c.step(
      sheets +
        " sheets cover " +
        c.f(sheets * sheet) +
        " ft², leaving " +
        c.f(surplus) +
        " ft² beyond the " +
        c.f(area) +
        " ft² surface.",
    );
    const cost = sheets * c.num("price");
    c.detail("Plywood sheets", sheets, "sheet", c.num("price"));
    c.line("Sheets required", sheets);
    c.line("Sheets with waste", raw);
    c.line("Surface area", c.out("area", area), c.unit("area"));
    c.line("Area per sheet", c.out("area", sheet), c.unit("area"));
    c.line("Leftover area bought", c.out("area", surplus), c.unit("area"));
    c.money("Material cost", cost);
    c.total("Estimated total", cost);
  },
  diagram: (c): Diagram => {
    const [L, W] = firstSize(c),
      sheets = whole(
        c,
        (totalArea(c) * c.up) / (c.us("sheetL") * c.us("sheetW")),
      );
    return {
      kind: "plan",
      title: "Plywood surface",
      description:
        "Plan view of the first entered surface, divided to suggest sheets of plywood.",
      caption: "Plan size of the first surface and the total sheet count.",
      labels: planLabels(c, sheets + " sheets"),
      ratios: [L, W],
    };
  },
  guide: {
    formula:
      "Multiply the sheet length by the sheet width to get the area of one sheet. Divide the surface area, increased by the waste allowance, by that sheet area and round up to whole sheets. The leftover area is the sheet area bought minus the surface area.",
    example:
      "A 20 × 10 ft surface is 200 ft². An 8 × 4 ft sheet covers 32 ft². With a 10% allowance, 200 × 1.10 ÷ 32 = 6.875, which rounds up to 7 sheets. Seven sheets cover 224 ft², leaving 24 ft² over the surface. At $38 per sheet the cost is $266.00.",
    steps: [
      "Enter each surface to be covered and the sheet size.",
      "Set the waste allowance for offcuts and layout.",
      "Enter the price per sheet and read the sheet count and cost.",
    ],
    limits:
      "The count treats the surface as one pool of area, so it does not model sheet layout, seams over framing or grain direction. Awkward shapes can need more waste than the default. Check the real sheet thickness and grade with the supplier.",
    faq: [
      [
        "Why does the result show sheets with waste and sheets required?",
        "Sheets with waste is the unrounded figure, and sheets required rounds it up because plywood is sold whole. The gap between them is a rough measure of leftover stock.",
      ],
      [
        "Can I use other panel sizes?",
        "Yes. Enter any sheet length and width, such as a metric panel size, and the calculator will count panels of that size.",
      ],
    ],
  },
  method: {
    equations: [
      ["Area of one sheet", tex`a=L_s\,W_s`],
      ["Sheets to buy", tex`N=\left\lceil\frac{A\,(1+w)}{a}\right\rceil`],
      ["Leftover area and cost", tex`E=N\,a-A,\qquad C=N\,p`],
    ],
    variables: [
      ["L_s,W_s", "Sheet length and width in feet."],
      ["a", "Area of one sheet in square feet."],
      ["A", "Total surface area in square feet."],
      ["N", "Whole sheets purchased."],
      ["E", "Sheet area bought beyond the surface area, in square feet."],
      ["p", "Price per sheet."],
      wasteVar,
      ceilVar,
      costVar,
    ],
    interpretation:
      "A large leftover figure suggests re-checking the sheet layout or whether the offcuts can be used elsewhere. A small leftover is a sign the allowance is tight.",
    referenceTitle: "Sheets per 100 ft² for example sheet sizes, before waste",
    referenceHeaders: ["Sheet size", "Area and sheets per 100 ft²"],
    referenceRows: (
      [
        [4, 4],
        [4, 8],
        [4, 10],
        [4, 12],
      ] as [number, number][]
    ).map(([w, l]): [string, string] => [
      w + " × " + l + " ft",
      w * l + " ft² · " + fixed(100 / (w * l), 2) + " sheets",
    ]),
    mistakes: [
      "Forgetting offcuts, so the last sheet is a few feet short.",
      "Entering the surface in square feet in a length field.",
      "Pricing several thicknesses as if they were one product.",
    ],
    sources: [sources.plywood, sources.squareFoot],
  },
};

/* ---------------------------------------------------------------- siding */

const siding: ExtraCalc = {
  id: "siding",
  name: "Siding Calculator",
  group: "Roofing & exterior",
  category: "construction-calculators",
  keyword: "siding calculator",
  description:
    "Estimate siding pieces and squares from wall, gable and opening dimensions, exposure and piece length.",
  snippet:
    "Calculate siding pieces and squares from wall and gable sizes, deducted openings, exposure and piece length, with waste and cost, in US or metric units.",
  related: ["roofing", "paint", "insulation"],
  spec: {
    fields: [
      pos("exposure", "Exposure (visible face height)", 6, "small"),
      pos("pieceLen", "Piece length", 12, "length"),
      wasteField("Waste and cutting allowance (%)", 10),
      n("price", "Price per piece ($)", 11),
    ],
    groups: [
      g(
        "walls",
        "Wall",
        [
          pos("wallLen", "Wall length", 40, "length"),
          pos("wallHt", "Wall height", 9, "length"),
          count("wallQty", "Identical walls", 1),
        ],
        1,
      ),
      g(
        "gables",
        "Gable",
        [
          pos("gableBase", "Gable base", 24, "length"),
          pos("gableRise", "Gable rise", 6, "length"),
          count("gableQty", "Identical gables", 1),
        ],
        0,
      ),
      openingGroup("open"),
    ],
    tip: "Measure the wall area to be covered, then add every door and window as an opening so it is deducted.",
  },
  help: {
    exposure:
      "Height of the face you see once a piece overlaps the one below. Use the exposure on the product label.",
    pieceLen: "Length of one siding piece.",
    waste: "Extra for cuts, ends, trim and damaged pieces, as a percentage of the net area.",
    price: "Price for one piece.",
    wallLen: "Length of one wall measured along its base.",
    wallHt: "Height from the bottom of the siding to the top edge.",
    wallQty: "Number of identical walls with these dimensions.",
    gableBase: "Width of the triangular gable at its base.",
    gableRise: "Vertical height of the gable from base to peak.",
    gableQty: "Number of identical gables with these dimensions.",
    ...openingHelp("open"),
  },
  settings: {
    advanced: ["price"],
    secondary: "Siding squares",
    measure:
      "Measure each wall and gable, then list every door and window as an opening. Use the exposure and length printed on the product.",
    scope:
      "Includes net siding area with an allowance, whole pieces and the piece cost. Trim, corner posts, house wrap, fasteners and labor are separate.",
  },
  visible: hasRow,
  compute: (c) => {
    const wallA = c.sum(
        c.rows.walls,
        (r) =>
          c.rowUs("walls", r, "wallLen") *
          c.rowUs("walls", r, "wallHt") *
          +r.wallQty,
      ),
      gableA = c.sum(
        c.rows.gables || [],
        (r) =>
          0.5 *
          c.rowUs("gables", r, "gableBase") *
          c.rowUs("gables", r, "gableRise") *
          +r.gableQty,
      ),
      openA = c.sum(
        c.rows.openings || [],
        (r) =>
          c.rowUs("openings", r, "openW") *
          c.rowUs("openings", r, "openH") *
          +r.openQty,
      ),
      gross = wallA + gableA,
      net = netArea(gross, openA);
    const exposure = c.us("exposure"),
      face = (exposure / 12) * c.us("pieceLen"),
      raw = (net * c.up) / face,
      pieces = whole(c, raw);
    c.step(
      "Walls " +
        c.f(wallA) +
        " ft² plus gables " +
        c.f(gableA) +
        " ft² less openings " +
        c.f(openA) +
        " ft² gives " +
        c.f(net) +
        " ft² of siding.",
    );
    c.step(
      "One piece at " +
        c.f(exposure) +
        " in exposure and " +
        c.f(c.us("pieceLen")) +
        " ft long covers " +
        c.f(face) +
        " ft².",
    );
    c.step(
      c.f(net) +
        " ft² × " +
        c.f(c.up) +
        " ÷ " +
        c.f(face) +
        " ft² = " +
        c.f(raw) +
        ", rounded up to " +
        pieces +
        " pieces.",
    );
    const cost = pieces * c.num("price");
    c.detail("Siding pieces", pieces, "piece", c.num("price"));
    c.line("Siding pieces", pieces);
    c.line("Gross wall area", c.out("area", gross), c.unit("area"));
    c.line("Openings deducted", c.out("area", openA), c.unit("area"));
    c.line("Net siding area", c.out("area", net), c.unit("area"));
    c.line("Siding squares", net / 100);
    c.line("Area covered per piece", c.out("area", face), c.unit("area"));
    c.money("Material cost", cost);
    c.total("Estimated total", cost);
  },
  diagram: (c): Diagram => {
    const w = c.rows.walls[0],
      exposure = c.us("exposure");
    return {
      kind: "wall",
      title: "Siding courses",
      description:
        "Elevation of the first wall with horizontal lines showing each course of siding at the chosen exposure.",
      caption: "First wall with courses drawn at the entered exposure.",
      labels: [
        "Length " + c.f(+w.wallLen) + " " + c.unit("length"),
        "Height " + c.f(+w.wallHt) + " " + c.unit("length"),
        "Exposure " + c.f(c.out("small", exposure)) + " " + c.unit("small"),
      ],
      ratios: [+w.wallLen, +w.wallHt, 0, c.out("length", exposure / 12)],
    };
  },
  guide: {
    formula:
      "Add the wall areas (length × height) and gable areas (½ × base × rise), then subtract the openings. One piece covers its exposure in feet times its length. Divide the net area, increased by the allowance, by that coverage and round up. Squares are the net area divided by 100 ft².",
    example:
      "A 40 × 9 ft wall is 360 ft² with no gables or openings. A piece with 6 in exposure and 12 ft length covers 0.5 × 12 = 6 ft². With a 10% allowance, 360 × 1.10 ÷ 6 = 66 pieces. The net area is 3.6 siding squares. At $11 per piece the cost is $726.00.",
    steps: [
      "Enter each wall, then add gables and openings if the house has them.",
      "Enter the exposure and piece length from the product label and set an allowance.",
      "Enter the price per piece and read the pieces, squares and cost.",
    ],
    limits:
      "Coverage uses exposure times length, so it ignores the overlap hidden behind each course. Corners, trim, starter strips and angled cuts need separate allowances. The openings must not exceed the measured wall area, and the product label sets the real exposure.",
    faq: [
      [
        "What is a siding square?",
        "A square is 100 square feet of covered wall. Some suppliers quote siding by the square, so the calculator shows the net area in squares as well as pieces.",
      ],
      [
        "Should I measure openings that are trimmed?",
        "Enter the full opening size so it is deducted from the area, and keep the waste allowance for the cuts around it.",
      ],
    ],
  },
  method: {
    equations: [
      ["Gross area", tex`A_g=\sum n_i\,L_iH_i+\sum m_j\,\tfrac12 b_jh_j`],
      ["Net area and squares", tex`A_n=A_g-\sum q_k\,w_kh_k,\qquad S=\frac{A_n}{100}`],
      ["Pieces to buy", tex`N=\left\lceil\frac{A_n\,(1+w)}{(e/12)\,\ell}\right\rceil`],
    ],
    variables: [
      ["L_i,H_i,n_i", "Length, height and count of identical walls."],
      ["b_j,h_j,m_j", "Gable base, rise and count of identical gables."],
      ["w_k,h_k,q_k", "Width, height and count of identical openings."],
      ["A_g,A_n", "Gross and net siding area in square feet."],
      ["S", "Net area in siding squares of 100 square feet."],
      ["e", "Exposure in inches."],
      ["\\ell", "Piece length in feet."],
      ["N", "Whole pieces purchased."],
      wasteVar,
      ceilVar,
      costVar,
    ],
    interpretation:
      "Use the net area to check the quote and the piece count to order. Add separate allowances for trim, corners and starter strips from your own takeoff.",
    referenceTitle: "Coverage per 12 ft piece by exposure",
    referenceHeaders: ["Exposure", "Coverage and pieces per 100 ft²"],
    referenceRows: [4, 5, 6, 7, 8].map((e): [string, string] => [
      e + " in",
      e + " ft² · " + fixed(100 / e, 2) + " pieces",
    ]),
    mistakes: [
      "Not deducting windows and doors from the measured area.",
      "Using the full piece width instead of the exposure for coverage.",
      "Forgetting gables, which are triangles rather than rectangles.",
    ],
    sources: [sources.siding, sources.squareFoot],
  },
};

/* ------------------------------------------------------------ insulation */

const insulation: ExtraCalc = {
  id: "insulation",
  name: "Insulation Calculator",
  group: "HVAC, insulation & energy",
  category: "construction-calculators",
  keyword: "insulation calculator",
  description:
    "Count insulation packages for walls and ceilings and estimate the thickness a target R-value needs.",
  snippet:
    "Calculate how many insulation batts or rolls cover walls, attics or ceilings, deduct openings, and estimate thickness for a target R-value, with cost.",
  related: ["drywall", "square-footage", "siding"],
  spec: {
    fields: [
      pos("rTarget", "Target R-value", 13),
      pos("rPerInch", "R-value per inch", 3.5),
      pos("coverage", "Coverage per package", 40, "area"),
      wasteField("Waste and cutting allowance (%)", 5),
      n("price", "Price per package ($)", 38),
    ],
    groups: [
      g(
        "surfaces",
        "Surface",
        [
          pos("surfLen", "Surface length", 40, "length"),
          pos("surfHt", "Surface height", 8, "length"),
          count("surfQty", "Identical surfaces", 1),
        ],
        1,
      ),
      openingGroup("open"),
    ],
    tip: "Take the coverage and R-value per inch from the product label. The target R-value is your own planning figure, not a code requirement.",
  },
  help: {
    rTarget:
      "The thermal resistance you want to reach. Use the value your designer, supplier or local requirements call for. The calculator does not look it up.",
    rPerInch:
      "Thermal resistance of one inch of the product. The 3.5 default is a planning value, so replace it with the figure on the product label.",
    coverage:
      "Area one package covers as printed on its label. The 40 ft² default is a planning value, so use your product's coverage.",
    waste: "Allowance for cuts around framing and offcuts, as a percentage of the net area.",
    price: "Price for one package (bag, bundle or roll).",
    surfLen: "Length of the wall, ceiling or floor face being insulated.",
    surfHt: "Height of a wall, or the second dimension of a ceiling or floor face.",
    surfQty: "Number of identical surfaces with these dimensions.",
    ...openingHelp("open"),
  },
  settings: {
    advanced: ["price"],
    secondary: "Packages required",
    measure:
      "Measure each rectangular wall, ceiling or floor face and list the openings that will not be insulated. Use the coverage and R-value on the product label.",
    scope:
      "Includes net area with an allowance, whole packages, cost and the thickness needed for the target R-value. It is a material estimate and not an energy-code compliance check. Vapor barriers, air sealing and labor are separate.",
  },
  visible: hasRow,
  compute: (c) => {
    const gross = c.sum(
        c.rows.surfaces,
        (r) =>
          c.rowUs("surfaces", r, "surfLen") *
          c.rowUs("surfaces", r, "surfHt") *
          +r.surfQty,
      ),
      opens = c.sum(
        c.rows.openings || [],
        (r) =>
          c.rowUs("openings", r, "openW") *
          c.rowUs("openings", r, "openH") *
          +r.openQty,
      ),
      net = netArea(gross, opens),
      coverage = c.us("coverage"),
      raw = (net * c.up) / coverage,
      packages = whole(c, raw),
      thickness = c.us("rTarget") / c.us("rPerInch");
    c.step(
      "Surfaces " +
        c.f(gross) +
        " ft² less openings " +
        c.f(opens) +
        " ft² leaves " +
        c.f(net) +
        " ft² to insulate.",
    );
    c.step(
      c.f(net) +
        " ft² × " +
        c.f(c.up) +
        " ÷ " +
        c.f(coverage) +
        " ft² per package = " +
        c.f(raw) +
        ", rounded up to " +
        packages +
        " packages.",
    );
    c.step(
      "R-" +
        c.f(c.us("rTarget")) +
        " ÷ R-" +
        c.f(c.us("rPerInch")) +
        " per inch = " +
        c.f(thickness) +
        " in of this product.",
    );
    const cost = packages * c.num("price");
    c.detail("Insulation packages", packages, "package", c.num("price"));
    c.line("Packages required", packages);
    c.line("Gross surface area", c.out("area", gross), c.unit("area"));
    c.line("Openings deducted", c.out("area", opens), c.unit("area"));
    c.line("Net insulated area", c.out("area", net), c.unit("area"));
    c.line("Area covered by packages", c.out("area", packages * coverage), c.unit("area"));
    c.line("Thickness for target R-value", c.out("small", thickness), c.unit("small"));
    c.money("Material cost", cost);
    c.total("Estimated total", cost);
  },
  diagram: (c): Diagram => {
    const s = c.rows.surfaces[0],
      thickness = c.us("rTarget") / c.us("rPerInch");
    return {
      kind: "wall",
      title: "Insulated surface",
      description: "Elevation of the first entered surface to be insulated.",
      caption: "First surface and the thickness the target R-value needs.",
      labels: [
        "Length " + c.f(+s.surfLen) + " " + c.unit("length"),
        "Height " + c.f(+s.surfHt) + " " + c.unit("length"),
        "R-" +
          c.f(c.us("rTarget")) +
          " needs about " +
          c.f(c.out("small", thickness)) +
          " " +
          c.unit("small"),
      ],
      ratios: [+s.surfLen, +s.surfHt, 0, 0],
    };
  },
  guide: {
    formula:
      "Add the area of every surface, subtract the openings, increase by the waste allowance, divide by the area one package covers and round up. The thickness for a target R-value is the target divided by the product's R-value per inch.",
    example:
      "A 40 × 8 ft surface is 320 ft² with no openings. With a 5% allowance that is 336 ft². At 40 ft² per package, 336 ÷ 40 = 8.4, which rounds up to 9 packages. At $38 per package the cost is $342.00. A target of R-13 at R-3.5 per inch needs about 3.71 in of the product.",
    steps: [
      "Enter each wall, ceiling or floor face and any openings that will not be insulated.",
      "Enter the coverage per package and R-value per inch from the product label, plus your target R-value.",
      "Set the allowance and price, then read the package count, cost and thickness.",
    ],
    limits:
      "This is a material estimate and not an energy-code or compliance check, so confirm required R-values with your local building department or designer. Coverage and R-value per inch are planning values taken from your product label. Packages compressed into framing depth may not reach the labeled R-value.",
    faq: [
      [
        "Does the calculator tell me what R-value I need?",
        "No. The target R-value is your own input, because requirements depend on climate, assembly and local rules. Ask your local building department or designer.",
      ],
      [
        "Why does the thickness depend on R-value per inch?",
        "Each inch of a product resists heat flow by a set amount, so the thickness for a target is the target divided by that figure. Use the label value for your exact product.",
      ],
    ],
  },
  method: {
    equations: [
      ["Net area", tex`A_n=\sum n_i\,L_iH_i-\sum q_k\,w_kh_k`],
      ["Packages to buy", tex`N=\left\lceil\frac{A_n\,(1+w)}{c}\right\rceil`],
      ["Thickness for a target R-value", tex`t=\frac{R_t}{r}\ \text{in}`],
    ],
    variables: [
      ["L_i,H_i,n_i", "Length, height and count of identical surfaces."],
      ["w_k,h_k,q_k", "Width, height and count of identical openings."],
      ["A_n", "Net area to insulate in square feet."],
      ["c", "Coverage of one package in square feet."],
      ["N", "Whole packages purchased."],
      ["R_t", "Target R-value."],
      ["r", "R-value of one inch of the product."],
      ["t", "Thickness needed, in inches."],
      wasteVar,
      ceilVar,
    ],
    interpretation:
      "The package count covers the flat area, while the thickness tells you whether the product fits the available framing depth. Compare both with the product label before buying.",
    referenceTitle: "Thickness needed at R-3.5 per inch (example value)",
    referenceHeaders: ["Target R-value", "Thickness needed"],
    referenceRows: [13, 19, 30, 38].map((r): [string, string] => [
      "R-" + r,
      fixed(r / 3.5, 2) + " in",
    ]),
    mistakes: [
      "Treating the target R-value as a code requirement without checking local rules.",
      "Using an R-value per inch from a different product type.",
      "Forgetting that compressed insulation loses some of its labeled R-value.",
    ],
    sources: [sources.insulation, sources.rvalue],
  },
};

/* -------------------------------------------------------------- baseboard */

const baseboard: ExtraCalc = {
  id: "baseboard",
  name: "Baseboard Calculator",
  group: "Flooring & finishing",
  category: "construction-calculators",
  keyword: "baseboard calculator",
  description:
    "Work out baseboard length and stock pieces from room perimeters, door openings and a waste allowance.",
  snippet:
    "Calculate how much baseboard trim a room needs from its perimeter and doorways, with stock length, waste, inside corner count and cost, in US or metric units.",
  related: ["flooring", "paint", "linear-feet"],
  spec: {
    fields: [
      pos("stock", "Stock piece length", 8, "length"),
      wasteField("Waste and cutting allowance (%)", 10),
      n("price", "Price per piece ($)", 8.5),
    ],
    groups: [
      g(
        "rooms",
        "Room",
        [
          pos("roomLen", "Room length", 12, "length"),
          pos("roomWid", "Room width", 10, "length"),
          count("roomQty", "Identical rooms", 1),
        ],
        1,
      ),
      g(
        "doors",
        "Doorway",
        [
          pos("doorW", "Door opening width", 3, "length"),
          count("doorQty", "Count", 1, 0),
        ],
        1,
      ),
    ],
    tip: "Add each room as a rectangle, and deduct every doorway where no baseboard is fitted.",
  },
  help: {
    stock: "Length of one piece of trim as sold.",
    waste: "Allowance for miter cuts and offcuts, as a percentage of the net length.",
    price: "Price for one stock piece.",
    roomLen: "Length of the rectangular room.",
    roomWid: "Width of the rectangular room.",
    roomQty: "Number of identical rooms with these dimensions.",
    doorW: "Width of a doorway or other opening where trim stops.",
    doorQty: "Number of doorways of this width. Enter 0 if there are none.",
  },
  settings: {
    advanced: ["price"],
    secondary: "Pieces required",
    measure:
      "Measure each rectangular room and list every doorway that will not receive baseboard. Closets and alcoves can be entered as extra rooms.",
    scope:
      "Includes the room perimeter less doorways, a waste allowance, whole stock pieces and the piece cost. Corner blocks, caulk, nails, paint and labor are separate.",
  },
  visible: hasRow,
  compute: (c) => {
    const perimeter = c.sum(
        c.rows.rooms,
        (r) =>
          2 *
          (c.rowUs("rooms", r, "roomLen") + c.rowUs("rooms", r, "roomWid")) *
          +r.roomQty,
      ),
      doors = c.sum(
        c.rows.doors,
        (r) => c.rowUs("doors", r, "doorW") * +r.doorQty,
      );
    if (doors - perimeter > 8 * Number.EPSILON * Math.max(perimeter, doors))
      throw Error("Door openings exceed the room perimeter.");
    const net = Math.max(0, perimeter - doors),
      buy = net * c.up,
      stock = c.us("stock"),
      pieces = whole(c, buy / stock),
      corners = 4 * c.sum(c.rows.rooms, (r) => +r.roomQty);
    c.step(
      "Room perimeters add up to " +
        c.f(perimeter) +
        " ft. Subtracting " +
        c.f(doors) +
        " ft of doorways leaves " +
        c.f(net) +
        " ft.",
    );
    c.step(
      c.f(net) +
        " ft × " +
        c.f(c.up) +
        " = " +
        c.f(buy) +
        " ft to buy. With " +
        c.f(stock) +
        " ft pieces that is " +
        c.f(buy / stock) +
        ", rounded up to " +
        pieces +
        " pieces.",
    );
    c.step(
      "Rectangular rooms have four inside corners each, so " +
        corners +
        " inside corners need mitered or coped joints.",
    );
    const cost = pieces * c.num("price");
    c.detail("Baseboard pieces", pieces, "piece", c.num("price"));
    c.line("Pieces required", pieces);
    c.line("Room perimeter", c.out("length", perimeter), c.unit("length"));
    c.line("Doorway deductions", c.out("length", doors), c.unit("length"));
    c.line("Net baseboard length", c.out("length", net), c.unit("length"));
    c.line("Length with allowance", c.out("length", buy), c.unit("length"));
    c.line("Stock length bought", c.out("length", pieces * stock), c.unit("length"));
    c.line("Inside corners", corners);
    c.money("Material cost", cost);
    c.total("Estimated total", cost);
  },
  diagram: (c): Diagram => {
    const r = c.rows.rooms[0],
      pieces = whole(
        c,
        (Math.max(
          0,
          c.sum(
            c.rows.rooms,
            (x) =>
              2 *
              (c.rowUs("rooms", x, "roomLen") + c.rowUs("rooms", x, "roomWid")) *
              +x.roomQty,
          ) -
            c.sum(c.rows.doors, (x) => c.rowUs("doors", x, "doorW") * +x.doorQty),
        ) *
          c.up) /
          c.us("stock"),
      );
    return {
      kind: "plan",
      title: "Room with baseboard",
      description: "Plan view of the first room whose perimeter receives baseboard.",
      caption: "First room outline and the total number of stock pieces.",
      labels: [
        "Length " + c.f(+r.roomLen) + " " + c.unit("length"),
        "Width " + c.f(+r.roomWid) + " " + c.unit("length"),
        pieces + " pieces",
      ],
      ratios: [+r.roomLen, +r.roomWid],
    };
  },
  guide: {
    formula:
      "Add 2 × (length + width) for every room, subtract the width of each doorway, increase the remaining length by the waste allowance, then divide by the stock piece length and round up. Rectangular rooms have four inside corners.",
    example:
      "A 12 × 10 ft room has a 2 × (12 + 10) = 44 ft perimeter. One 3 ft doorway leaves 41 ft. With a 10% allowance that is 45.1 ft, and 45.1 ÷ 8 = 5.6375 rounds up to 6 pieces. At $8.50 per piece the cost is $51.00, and the room has 4 inside corners.",
    steps: [
      "Enter each room's length and width, and the number of identical rooms.",
      "List every doorway where baseboard will not run.",
      "Set the stock length, waste and price, then read the pieces, corners and cost.",
    ],
    limits:
      "The calculator assumes rectangular rooms, so bay windows, fireplaces and built-ins need extra entries. Joints between pieces are not optimized, which is what the waste allowance covers. Fitting a long piece in one run can reduce waste but may not be practical.",
    faq: [
      [
        "Why does the waste allowance matter for baseboard?",
        "Mitered corners and joints leave offcuts too short to reuse, so you buy more length than the measured perimeter.",
      ],
      [
        "How are inside corners counted?",
        "Each rectangular room has four, so the count is four times the number of rooms. Outside corners and irregular shapes need to be added by hand.",
      ],
    ],
  },
  method: {
    equations: [
      ["Net trim length", tex`L_n=\sum 2\,n_i\,(L_i+W_i)-\sum q_k\,w_k`],
      ["Pieces to buy", tex`N=\left\lceil\frac{L_n\,(1+w)}{s}\right\rceil`],
      ["Inside corners and cost", tex`K=4\sum n_i,\qquad C=N\,p`],
    ],
    variables: [
      ["L_i,W_i,n_i", "Room length, width and count of identical rooms, in feet."],
      ["w_k,q_k", "Doorway width in feet and the number of such doorways."],
      ["L_n", "Net trim length in feet."],
      ["s", "Stock piece length in feet."],
      ["N", "Whole stock pieces purchased."],
      ["K", "Inside corners of rectangular rooms."],
      ["p", "Price per stock piece."],
      wasteVar,
      ceilVar,
      costVar,
    ],
    interpretation:
      "Compare the net length with the stock bought to see how much trim is left over. Many installers also check long runs against the stock length so joints land at sensible places.",
    referenceTitle: "Perimeter of example rectangular rooms",
    referenceHeaders: ["Room size", "Perimeter 2(L + W)"],
    referenceRows: (
      [
        [10, 10],
        [12, 10],
        [12, 12],
        [14, 12],
        [16, 14],
      ] as [number, number][]
    ).map(([l, w]): [string, string] => [
      l + " × " + w + " ft",
      2 * (l + w) + " ft",
    ]),
    mistakes: [
      "Using the floor area instead of the perimeter.",
      "Forgetting to deduct doorways where baseboard stops.",
      "Ignoring offcuts from mitered inside corners.",
    ],
    sources: [sources.baseboard, sources.linearFoot],
  },
};

/* ----------------------------------------------------------------- gutter */

const gutter: ExtraCalc = {
  id: "gutter",
  name: "Gutter Calculator",
  group: "Roofing & exterior",
  category: "construction-calculators",
  keyword: "gutter calculator",
  description:
    "Count gutter sections, downspouts, hangers, end caps and corners for each eave run.",
  snippet:
    "Calculate gutter sections, downspouts, hangers, end caps and corners from eave run lengths, with spacing assumptions you can change, plus a cost estimate.",
  related: ["roofing", "siding", "linear-feet"],
  spec: {
    fields: [
      pos("section", "Gutter section length", 10, "length"),
      pos("maxRun", "Maximum run per downspout", 35, "length"),
      pos("hanger", "Hanger spacing", 24, "small"),
      count("inside", "Inside corners", 0, 0),
      count("outside", "Outside corners", 0, 0),
      wasteField("Waste allowance on sections (%)", 5),
      n("sectionPrice", "Price per gutter section ($)", 10),
      n("spoutPrice", "Price per downspout ($)", 12),
      n("hangerPrice", "Price per hanger ($)", 1.5),
      n("capPrice", "Price per end cap ($)", 3),
      n("cornerPrice", "Price per corner ($)", 8),
    ],
    groups: [
      g(
        "runs",
        "Eave run",
        [
          pos("runLen", "Eave run length", 40, "length"),
          count("runQty", "Identical runs", 1),
        ],
        2,
      ),
    ],
    tip: "Measure each straight eave run along the fascia. The downspout and hanger spacings are planning assumptions, so follow your product's instructions.",
  },
  help: {
    section: "Length of one gutter section as sold. Joins between sections are not priced separately.",
    maxRun:
      "Longest run of gutter one downspout is assumed to serve. 35 ft is a planning assumption you can change, so follow the manufacturer's guidance and roof drainage needs.",
    hanger:
      "Spacing between hangers along the gutter. The 24 in default is a planning value, so replace it with your manufacturer's spacing.",
    inside: "Count of inside corner pieces where two runs meet at a concave angle.",
    outside: "Count of outside corner pieces where two runs meet at a convex angle.",
    waste: "Spare allowance on gutter sections only, as a percentage of the sections needed.",
    sectionPrice: "Price for one gutter section.",
    spoutPrice: "Price for one downspout, including its outlet.",
    hangerPrice: "Price for one hanger.",
    capPrice: "Price for one end cap.",
    cornerPrice: "Price for one inside or outside corner.",
    runLen: "Straight length of one eave run along the fascia.",
    runQty: "Number of identical runs with this length.",
  },
  settings: {
    advanced: ["sectionPrice", "spoutPrice", "hangerPrice", "capPrice", "cornerPrice"],
    secondary: "Gutter sections to buy",
    measure:
      "Measure each straight eave run, then count the corners where runs meet. Take the section length and spacing from your gutter system.",
    scope:
      "Includes sections, downspouts, hangers, end caps and corners with the entered prices. Downspout elbows, sealant, splash blocks, fascia repair and labor are separate.",
  },
  visible: hasRow,
  compute: (c) => {
    const section = c.us("section"),
      maxRun = c.us("maxRun"),
      spacing = c.us("hanger") / 12;
    let sections = 0,
      spouts = 0,
      hangers = 0,
      caps = 0,
      total = 0;
    for (const r of c.rows.runs) {
      const len = c.rowUs("runs", r, "runLen"),
        q = +r.runQty;
      sections += whole(c, len / section) * q;
      spouts += Math.max(1, whole(c, len / maxRun)) * q;
      hangers += (whole(c, len / spacing) + 1) * q;
      caps += 2 * q;
      total += len * q;
    }
    const buy = whole(c, sections * c.up),
      corners = c.num("inside") + c.num("outside");
    c.step(
      "Runs total " +
        c.f(total) +
        " ft. At " +
        c.f(section) +
        " ft per section that is " +
        sections +
        " sections, or " +
        buy +
        " with a " +
        c.v.waste +
        "% allowance.",
    );
    c.step(
      "One downspout per " +
        c.f(maxRun) +
        " ft of run (at least one per run) gives " +
        spouts +
        " downspouts. Hangers every " +
        c.f(spacing * 12) +
        " in, plus one at the end of each run, give " +
        hangers +
        ".",
    );
    c.step(
      "Each run needs 2 end caps, so " +
        caps +
        " caps, plus " +
        corners +
        " corner pieces.",
    );
    const rows: [string, number, string, string][] = [
      ["Gutter sections", buy, "section", "sectionPrice"],
      ["Downspouts", spouts, "downspout", "spoutPrice"],
      ["Hangers", hangers, "hanger", "hangerPrice"],
      ["End caps", caps, "cap", "capPrice"],
      ["Corners", corners, "corner", "cornerPrice"],
    ];
    let cost = 0;
    for (const [name, q, unit, key] of rows) {
      c.detail(name, q, unit, c.num(key));
      cost += q * c.num(key);
    }
    c.line("Gutter sections to buy", buy);
    c.line("Sections before waste", sections);
    c.line("Total gutter length", c.out("length", total), c.unit("length"));
    c.line("Downspouts", spouts);
    c.line("Hangers", hangers);
    c.line("End caps", caps);
    c.line("Corners", corners);
    c.money("Material cost", cost);
    c.total("Estimated total", cost);
  },
  diagram: (c): Diagram => {
    const r = c.rows.runs[0],
      len = c.rowUs("runs", r, "runLen"),
      sections = whole(c, len / c.us("section")),
      spouts = Math.max(1, whole(c, len / c.us("maxRun")));
    return {
      kind: "gutter",
      title: "Eave run with gutter",
      description:
        "Elevation of the first eave run with joints between sections and downspouts spread along it.",
      caption: "First run with its section joints and downspouts.",
      labels: [
        "Run " + c.f(+r.runLen) + " " + c.unit("length"),
        spouts + (spouts === 1 ? " downspout" : " downspouts"),
        sections + (sections === 1 ? " section" : " sections"),
      ],
      ratios: [+r.runLen, spouts, sections],
    };
  },
  guide: {
    formula:
      "For each run, divide its length by the section length and round up for sections, divide by the maximum run per downspout and round up (minimum one) for downspouts, and divide by the hanger spacing, round up and add one for hangers. Every run has two end caps. Sections are increased by the waste allowance and rounded up.",
    example:
      "Two 40 ft runs with 10 ft sections need 4 sections each, so 8 sections, or 9 with a 5% allowance. With 35 ft per downspout each run needs 2 downspouts (4 total). Hangers every 24 in need 40 ÷ 2 = 20 plus 1, so 21 per run and 42 total. The 4 end caps complete the list. At $10 per section, $12 per downspout, $1.50 per hanger and $3 per cap the estimate is $213.00.",
    steps: [
      "Enter each straight eave run and the count of corners where runs meet.",
      "Enter the section length, downspout reach and hanger spacing from your system.",
      "Enter the prices for each part and read the quantities and cost.",
    ],
    limits:
      "The maximum run per downspout and the hanger spacing are planning assumptions that you can change, and the right values depend on the gutter system, roof size and local rainfall. Downspout elbows, outlets, splice kits, sealant and slope are not counted separately. Waste applies only to sections.",
    faq: [
      [
        "How many downspouts does a gutter run need?",
        "That depends on the roof area, rainfall and product, so the calculator uses a maximum run per downspout that you can set. Every run gets at least one.",
      ],
      [
        "Why is one hanger added to the count?",
        "A run with N spaces between hangers needs N + 1 hangers to support both ends, so the calculator adds one per run.",
      ],
    ],
  },
  method: {
    equations: [
      ["Sections per run", tex`s_i=\left\lceil\frac{L_i}{\ell}\right\rceil,\qquad S=\left\lceil(1+w)\sum n_i\,s_i\right\rceil`],
      ["Downspouts", tex`D=\sum n_i\,\max\!\left(1,\left\lceil\frac{L_i}{m}\right\rceil\right)`],
      ["Hangers and end caps", tex`H=\sum n_i\left(\left\lceil\frac{L_i}{g}\right\rceil+1\right),\qquad E=2\sum n_i`],
      ["Cost", tex`C=S\,p_s+D\,p_d+H\,p_h+E\,p_e+K\,p_k`],
    ],
    variables: [
      ["L_i,n_i", "Run length in feet and the count of identical runs."],
      ["\\ell", "Section length in feet."],
      ["m", "Maximum run assumed per downspout, in feet."],
      ["g", "Hanger spacing in feet."],
      ["S,D,H,E,K", "Sections bought, downspouts, hangers, end caps and corners."],
      ["p_s,p_d,p_h,p_e,p_k", "Unit prices for each part."],
      wasteVar,
      ceilVar,
      costVar,
    ],
    interpretation:
      "Use the part counts as a starting takeoff and adjust downspouts for how your roof drains. Corners are entered directly because they depend on the layout.",
    referenceTitle: "Parts for one run with 10 ft sections and 24 in hangers",
    referenceHeaders: ["Run length", "Sections and hangers"],
    referenceRows: [20, 30, 40, 55].map((len): [string, string] => [
      len + " ft",
      Math.ceil(len / 10) + " sections, " + (Math.ceil(len / 2) + 1) + " hangers",
    ]),
    mistakes: [
      "Forgetting the extra hanger at the end of each run.",
      "Using the roof ridge length instead of the eave length.",
      "Ignoring corners and counting only straight runs.",
    ],
    sources: [sources.gutter, sources.linearFoot],
  },
};

/* ------------------------------------------------------------------- stud */

const stud: ExtraCalc = {
  id: "stud",
  name: "Stud Calculator",
  group: "Framing, drywall & lumber",
  category: "construction-calculators",
  keyword: "stud calculator",
  description:
    "Count wall studs and plate lumber from wall lengths, stud spacing, corners and openings.",
  snippet:
    "Calculate how many wall studs and plates a framed wall needs from length, stud spacing, corners and openings, with waste and cost, in US or metric units.",
  related: ["drywall", "plywood", "insulation"],
  spec: {
    fields: [
      pos("wallHt", "Wall height", 8, "length"),
      pos("spacing", "Stud spacing (on center)", 16, "small"),
      count("corners", "Corners", 4, 0),
      count("cornerExtra", "Extra studs per corner", 2, 0),
      count("openCount", "Openings (doors and windows)", 2, 0),
      count("openExtra", "Extra studs per opening", 4, 0),
      count("plateRows", "Plate rows", 3, 0),
      pos("plateLen", "Plate stock length", 12, "length"),
      wasteField("Waste allowance (%)", 10),
      n("studPrice", "Price per stud ($)", 3.75),
      n("platePrice", "Price per plate piece ($)", 7.5),
    ],
    groups: [
      g(
        "walls",
        "Wall",
        [
          pos("wallLen", "Wall length", 20, "length"),
          count("wallQty", "Identical walls", 1),
        ],
        1,
      ),
    ],
    tip: "Framing practice varies. Replace the corner, opening and plate assumptions with the details on your plans or from your framer.",
  },
  help: {
    wallHt: "Height of the wall. It is shown in the drawing and does not change the stud count.",
    spacing: "Distance between stud centers. 16 in is a common spacing and 24 in is another, so use the spacing on your plans.",
    corners: "Number of wall corners in the project.",
    cornerExtra:
      "Extra studs added at each corner for backing. Corner details vary, so use the number from your plans.",
    openCount: "Number of door and window openings in the framed walls.",
    openExtra:
      "Extra studs added at each opening, for example a king and a jack stud on each side. Practices vary, so edit this to match your framing.",
    plateRows:
      "Rows of plate lumber along every wall, for example one bottom plate and a doubled top plate make 3.",
    plateLen: "Length of one piece of plate lumber as sold.",
    waste: "Allowance for crowned or damaged lumber and cuts, as a percentage of the counted pieces.",
    studPrice: "Price for one stud.",
    platePrice: "Price for one piece of plate lumber.",
    wallLen: "Length of one wall measured along its plates.",
    wallQty: "Number of identical walls with this length.",
  },
  settings: {
    advanced: ["studPrice", "platePrice"],
    secondary: "Studs required",
    measure:
      "Measure each wall along its length, count the corners and openings in the framed walls and enter your stud spacing.",
    scope:
      "Includes common studs, corner and opening studs, plate lumber with an allowance and their cost. Headers, sills, blocking, fasteners, sheathing and labor are separate.",
  },
  visible: hasRow,
  compute: (c) => {
    const spacing = c.us("spacing") / 12;
    let common = 0,
      total = 0;
    for (const r of c.rows.walls) {
      const len = c.rowUs("walls", r, "wallLen");
      common += (whole(c, len / spacing) + 1) * +r.wallQty;
      total += len * +r.wallQty;
    }
    const cornerStuds = c.num("corners") * c.num("cornerExtra"),
      openStuds = c.num("openCount") * c.num("openExtra"),
      counted = common + cornerStuds + openStuds,
      studs = whole(c, counted * c.up),
      plateFeet = total * c.num("plateRows"),
      plates = whole(c, (plateFeet * c.up) / c.us("plateLen"));
    c.step(
      "Each wall needs ⌈length ÷ " +
        c.f(spacing * 12) +
        " in⌉ + 1 studs, so " +
        c.f(total) +
        " ft of wall gives " +
        common +
        " common studs.",
    );
    c.step(
      "Add " +
        cornerStuds +
        " corner studs and " +
        openStuds +
        " opening studs to get " +
        counted +
        ", and with a " +
        c.v.waste +
        "% allowance buy " +
        studs +
        ".",
    );
    c.step(
      c.f(total) +
        " ft × " +
        c.num("plateRows") +
        " rows × " +
        c.f(c.up) +
        " ÷ " +
        c.f(c.us("plateLen")) +
        " ft pieces = " +
        c.f((plateFeet * c.up) / c.us("plateLen")) +
        ", rounded up to " +
        plates +
        " plate pieces.",
    );
    const cost = studs * c.num("studPrice") + plates * c.num("platePrice");
    c.detail("Studs", studs, "stud", c.num("studPrice"));
    c.detail("Plate lumber", plates, "piece", c.num("platePrice"));
    c.line("Studs required", studs);
    c.line("Common studs", common);
    c.line("Corner studs", cornerStuds);
    c.line("Opening studs", openStuds);
    c.line("Studs before waste", counted);
    c.line("Plate pieces required", plates);
    c.line("Total wall length", c.out("length", total), c.unit("length"));
    c.line("Plate length needed", c.out("length", plateFeet), c.unit("length"));
    c.money("Material cost", cost);
    c.total("Estimated total", cost);
  },
  diagram: (c): Diagram => {
    const w = c.rows.walls[0];
    return {
      kind: "wall",
      title: "Stud layout",
      description:
        "Elevation of the first wall with vertical lines at the entered stud spacing.",
      caption: "First wall with studs at the chosen spacing.",
      labels: [
        "Length " + c.f(+w.wallLen) + " " + c.unit("length"),
        "Height " + c.f(c.num("wallHt")) + " " + c.unit("length"),
        "Studs at " + c.f(c.num("spacing")) + " " + c.unit("small") + " on center",
      ],
      ratios: [
        +w.wallLen,
        c.num("wallHt"),
        c.out("length", c.us("spacing") / 12),
        0,
      ],
    };
  },
  guide: {
    formula:
      "For each wall, divide the length by the stud spacing, round up and add one stud for the end. Add the extra studs at corners and openings, increase by the waste allowance and round up. Plates are the total wall length times the plate rows, increased by the allowance, divided by the plate piece length and rounded up.",
    example:
      "A 20 ft wall with studs 16 in on center needs 20 ÷ 1.3333 = 15, plus 1, so 16 common studs. 4 corners with 2 extra studs add 8, and 2 openings with 4 extra studs add 8, for 32. With a 10% allowance, 32 × 1.10 = 35.2 rounds up to 36 studs. Plates need 20 × 3 × 1.10 ÷ 12 = 5.5, which rounds up to 6 pieces. At $3.75 per stud and $7.50 per plate piece the cost is $180.00.",
    steps: [
      "Enter each wall length and your stud spacing.",
      "Enter the number of corners and openings and the extra studs your framing uses for each.",
      "Set plate rows, plate length, waste and prices, then read the stud and plate counts.",
    ],
    limits:
      "Extra studs at corners and openings differ between framers and plans, so the defaults are editable planning values and not requirements. Headers, sills, cripples, blocking and fire stops are not counted. Structural design and code requirements are outside the calculator.",
    faq: [
      [
        "Why add one stud to the wall length divided by spacing?",
        "Studs sit at both ends of a run, so a wall with N spaces between studs needs N + 1 studs.",
      ],
      [
        "Why are corner and opening studs editable?",
        "Framing practices vary, so the numbers are inputs you can match to your plans. The defaults are only a starting point.",
      ],
    ],
  },
  method: {
    equations: [
      ["Common studs", tex`S_c=\sum n_i\left(\left\lceil\frac{L_i}{s}\right\rceil+1\right)`],
      ["Studs to buy", tex`N=\left\lceil\left(S_c+k\,e_k+o\,e_o\right)(1+w)\right\rceil`],
      ["Plate pieces", tex`P=\left\lceil\frac{r\,(1+w)\sum n_iL_i}{\ell}\right\rceil`],
      ["Cost", tex`C=N\,p_s+P\,p_p`],
    ],
    variables: [
      ["L_i,n_i", "Wall length in feet and the count of identical walls."],
      ["s", "Stud spacing on center in feet."],
      ["k,e_k", "Number of corners and extra studs per corner."],
      ["o,e_o", "Number of openings and extra studs per opening."],
      ["r", "Plate rows along each wall."],
      ["\\ell", "Plate piece length in feet."],
      ["N,P", "Whole studs and plate pieces purchased."],
      ["p_s,p_p", "Price per stud and per plate piece."],
      wasteVar,
      ceilVar,
      costVar,
    ],
    interpretation:
      "Treat the result as a framing takeoff for the straight stud count. Add headers, sills and blocking from your plans, and check the layout with your framer.",
    referenceTitle: "Studs per wall by length (common studs only)",
    referenceHeaders: ["Wall length", "16 in and 24 in on center"],
    referenceRows: [8, 10, 12, 16, 20].map((len): [string, string] => [
      len + " ft",
      Math.ceil(len / (16 / 12) - 1e-9) +
        1 +
        " studs at 16 in, " +
        (Math.ceil(len / 2 - 1e-9) + 1) +
        " at 24 in",
    ]),
    mistakes: [
      "Forgetting the extra stud at the end of the wall.",
      "Counting corners and openings twice when they share studs.",
      "Leaving out plates, which are bought separately from studs.",
    ],
    sources: [sources.inch, sources.linearFoot],
  },
};

/* --------------------------------------------------------- concrete block */

const concreteBlock: ExtraCalc = {
  id: "concrete-block",
  name: "Concrete Block Calculator",
  group: "Concrete & masonry",
  category: "construction-calculators",
  keyword: "concrete block calculator",
  description:
    "Count concrete blocks and mortar bags for walls from their size, openings and block face dimensions.",
  snippet:
    "Calculate how many concrete blocks and mortar bags a wall needs from its size, deducted openings and block face, with waste and cost, in US or metric units.",
  related: ["concrete", "cement", "square-footage"],
  spec: {
    fields: [
      pos("blkL", "Block face length (with joint)", 16, "small"),
      pos("blkH", "Block face height (with joint)", 8, "small"),
      wasteField("Waste and breakage allowance (%)", 5),
      count("bagYield", "Blocks per bag of mortar", 35, 1),
      n("price", "Price per block ($)", 2.5),
      n("bagPrice", "Price per mortar bag ($)", 14),
    ],
    groups: [
      g(
        "walls",
        "Wall",
        [
          pos("wallLen", "Wall length", 20, "length"),
          pos("wallHt", "Wall height", 6, "length"),
          count("wallQty", "Identical walls", 1),
        ],
        1,
      ),
      openingGroup("open"),
    ],
    tip: "Enter the nominal face size that already includes the mortar joint, such as 16 × 8 in. Take the mortar yield from the mortar bag label.",
  },
  help: {
    blkL: "Nominal length of the block face including one mortar joint. 16 in is a common nominal length.",
    blkH: "Nominal height of the block face including one mortar joint. 8 in is a common nominal height.",
    waste: "Allowance for cut and broken blocks, as a percentage of the net count.",
    bagYield:
      "Blocks one bag of mortar will lay. The default of 35 is a planning value, so use the yield on your mortar label or from your mason.",
    price: "Price for one block.",
    bagPrice: "Price for one bag of mortar.",
    wallLen: "Length of one wall.",
    wallHt: "Height of one wall.",
    wallQty: "Number of identical walls with these dimensions.",
    ...openingHelp("open"),
  },
  settings: {
    advanced: ["price", "bagPrice"],
    secondary: "Mortar bags required",
    measure:
      "Measure each wall's length and height and list every door or window opening. Use the nominal block face size that includes the mortar joint.",
    scope:
      "Includes whole blocks with an allowance, mortar bags at the entered yield and their cost. Grout, reinforcing steel, footings, lintels, sealer and labor are separate.",
  },
  visible: hasRow,
  compute: (c) => {
    const gross = c.sum(
        c.rows.walls,
        (r) =>
          c.rowUs("walls", r, "wallLen") *
          c.rowUs("walls", r, "wallHt") *
          +r.wallQty,
      ),
      opens = c.sum(
        c.rows.openings || [],
        (r) =>
          c.rowUs("openings", r, "openW") *
          c.rowUs("openings", r, "openH") *
          +r.openQty,
      ),
      net = netArea(gross, opens),
      face = (c.us("blkL") * c.us("blkH")) / 144,
      raw = (net * c.up) / face,
      blocks = whole(c, raw),
      bags = whole(c, blocks / c.num("bagYield"));
    c.step(
      "Walls " +
        c.f(gross) +
        " ft² less openings " +
        c.f(opens) +
        " ft² leaves " +
        c.f(net) +
        " ft² of block.",
    );
    c.step(
      "One block face is " +
        c.f(c.us("blkL")) +
        " × " +
        c.f(c.us("blkH")) +
        " in ÷ 144 = " +
        c.f(face) +
        " ft², so " +
        c.f(net) +
        " ft² × " +
        c.f(c.up) +
        " ÷ " +
        c.f(face) +
        " = " +
        c.f(raw) +
        ", rounded up to " +
        blocks +
        " blocks.",
    );
    c.step(
      blocks +
        " blocks ÷ " +
        c.num("bagYield") +
        " blocks per bag = " +
        c.f(blocks / c.num("bagYield")) +
        ", rounded up to " +
        bags +
        " mortar bags.",
    );
    const cost = blocks * c.num("price") + bags * c.num("bagPrice");
    c.detail("Concrete blocks", blocks, "block", c.num("price"));
    c.detail("Mortar bags", bags, "bag", c.num("bagPrice"));
    c.line("Blocks required", blocks);
    c.line("Mortar bags required", bags);
    c.line("Gross wall area", c.out("area", gross), c.unit("area"));
    c.line("Openings deducted", c.out("area", opens), c.unit("area"));
    c.line("Net wall area", c.out("area", net), c.unit("area"));
    c.line("Blocks per " + c.unit("area"), 1 / c.out("area", face));
    c.money("Material cost", cost);
    c.total("Estimated total", cost);
  },
  diagram: (c): Diagram => {
    const w = c.rows.walls[0];
    return {
      kind: "wall",
      title: "Block wall courses",
      description:
        "Elevation of the first wall with horizontal lines at the height of each block course.",
      caption: "First wall with courses drawn at the block face height.",
      labels: [
        "Length " + c.f(+w.wallLen) + " " + c.unit("length"),
        "Height " + c.f(+w.wallHt) + " " + c.unit("length"),
        "Block face " +
          c.f(c.out("small", c.us("blkL"))) +
          " × " +
          c.f(c.out("small", c.us("blkH"))) +
          " " +
          c.unit("small"),
      ],
      ratios: [+w.wallLen, +w.wallHt, 0, c.out("length", c.us("blkH") / 12)],
    };
  },
  guide: {
    formula:
      "Add the wall areas and subtract the openings. One block covers its face length times its face height (including the mortar joint) in square feet. Divide the net area, increased by the allowance, by that face area and round up. Mortar bags are the block count divided by the blocks one bag lays, rounded up.",
    example:
      "A 20 × 6 ft wall is 120 ft² with no openings. A 16 × 8 in block face covers 16 × 8 ÷ 144 = 0.8889 ft². With a 5% allowance, 120 × 1.05 ÷ 0.8889 = 141.75, which rounds up to 142 blocks. At 35 blocks per bag that needs 5 mortar bags. At $2.50 per block and $14 per bag the estimate is $425.00.",
    steps: [
      "Enter each wall and list the door and window openings.",
      "Enter the nominal block face and the mortar yield from the product label.",
      "Set the allowance and prices, then read the block and mortar counts.",
    ],
    limits:
      "The block face includes the mortar joint, so enter a nominal size and not the actual block size. The mortar yield of 35 blocks per bag is a planning value that varies with the mix, joint thickness and waste, so use your supplier's figure. Grout fill, rebar and structural design are not included.",
    faq: [
      [
        "Why use the nominal block size?",
        "The nominal size already includes the mortar joint, so each block covers its nominal face in the finished wall. A block that is actually slightly smaller still lays to that size.",
      ],
      [
        "Where does the mortar yield come from?",
        "From the mortar product label or your mason. It changes with joint thickness and how the mortar is mixed, so the 35 blocks per bag default is only a planning value.",
      ],
    ],
  },
  method: {
    equations: [
      ["Net area", tex`A_n=\sum n_i\,L_iH_i-\sum q_k\,w_kh_k`],
      ["Block face and blocks", tex`a=\frac{L_b H_b}{144},\qquad N=\left\lceil\frac{A_n\,(1+w)}{a}\right\rceil`],
      ["Mortar and cost", tex`M=\left\lceil\frac{N}{y}\right\rceil,\qquad C=N\,p+M\,p_m`],
    ],
    variables: [
      ["L_i,H_i,n_i", "Wall length, height and count of identical walls."],
      ["w_k,h_k,q_k", "Opening width, height and count of identical openings."],
      ["L_b,H_b", "Nominal block face length and height in inches, including the joint."],
      ["a", "Area one block covers in square feet."],
      ["N", "Whole blocks purchased."],
      ["y", "Blocks one bag of mortar lays, a planning value."],
      ["M", "Whole mortar bags purchased."],
      ["p,p_m", "Price per block and per mortar bag."],
      wasteVar,
      ceilVar,
      costVar,
    ],
    interpretation:
      "Use the block count and mortar bags to build an order, then add grout, reinforcement and footings separately. A mason's own takeoff may be more detailed around corners and openings.",
    referenceTitle: "Blocks per 100 ft² of wall for example nominal faces",
    referenceHeaders: ["Block face", "Blocks per 100 ft²"],
    referenceRows: (
      [
        [16, 8],
        [16, 4],
        [12, 8],
        [12, 12],
        [24, 8],
      ] as [number, number][]
    ).map(([l, h]): [string, string] => [
      l + " × " + h + " in",
      fixed((100 * 144) / (l * h)),
    ]),
    mistakes: [
      "Entering the actual block size instead of the nominal face with the joint.",
      "Not deducting door and window openings from the wall area.",
      "Using a mortar yield from a different mix or joint thickness.",
    ],
    sources: [sources.cmu, sources.squareFoot],
  },
};

export const pieceCalcs: ExtraCalc[] = [
  pavers,
  sod,
  wallpaper,
  plywood,
  siding,
  insulation,
  baseboard,
  gutter,
  stud,
  concreteBlock,
];
