import { n, pos, select, pct } from "../../calc-fields";
import type { Ctx } from "../../calc-ctx";
import type { ExtraCalc } from "../types";
import { sources } from "../shared";

const plumbing = {
  category: "construction-calculators",
  group: "Plumbing, water & drainage",
} as const;
const physics = {
  title: "OpenStax University Physics, volume 1, chapter 14 — fluid mechanics",
  url: "https://openstax.org/books/university-physics-volume-1/pages/14-summary",
};
const epa = {
  title: "US EPA — septic system selection, site conditions and permits",
  url: "https://www.epa.gov/septic/frequent-questions-septic-systems",
};
const gallons = 1728 / 231;
const vertical = "Vertical cylinder",
  horizontal = "Horizontal cylinder",
  box = "Rectangular";
function tankValues(c: Ctx) {
  const shape = c.v.shape,
    r = c.us("diameter") / 2;
  const H = shape === horizontal ? 2 * r : c.us("height"),
    h = c.us("level");
  if (h > H + Number.EPSILON * H * 4)
    throw Error(
      "Liquid depth cannot exceed the internal height or horizontal tank diameter.",
    );
  const full =
    shape === box
      ? c.us("length") * c.us("width") * H
      : Math.PI * r * r * (shape === vertical ? H : c.us("length"));
  let fraction = Math.min(1, h / H);
  if (shape === horizontal) {
    // Evaluate the smaller segment to retain precision near empty and full.
    const u = Math.min(fraction, 1 - fraction),
      angle = 2 * Math.asin(Math.sqrt(u));
    const segment =
      (angle < 0.001
        ? angle ** 3 * (2 / 3 - (2 * angle ** 2) / 15)
        : angle - Math.sin(angle) * Math.cos(angle)) / Math.PI;
    fraction = fraction > 0.5 ? 1 - segment : segment;
  }
  return { full, filled: full * fraction, fraction };
}
const tank: ExtraCalc = {
  ...plumbing,
  id: "tank-volume",
  name: "Tank Volume Calculator",
  keyword: "tank volume calculator",
  description:
    "Find full capacity, current contents and space left in a round or rectangular tank.",
  snippet:
    "Calculate gallons or liters in vertical, horizontal and rectangular tanks. Enter internal dimensions and liquid depth to see capacity and remaining space.",
  related: ["pipe-volume", "rainwater-collection", "septic-tank-size"],
  spec: {
    fields: [
      select("shape", "Tank shape", [vertical, horizontal, box]),
      pos("diameter", "Inside diameter", 4, "length"),
      pos("length", "Inside length", 8, "length"),
      pos("width", "Inside width", 4, "length"),
      pos("height", "Inside height", 6, "length"),
      n("level", "Liquid depth from bottom", 2, "length"),
    ],
  },
  visible: (key, v) =>
    key === "diameter"
      ? v.shape !== box
      : key === "length"
        ? v.shape !== vertical
        : key === "width"
          ? v.shape === box
          : key === "height"
            ? v.shape !== horizontal
            : true,
  help: {
    shape: "Choose the orientation of the cylinder axis or select a box.",
    diameter: "Measure across the center between inner walls.",
    length: "Distance between the flat end faces.",
    width: "Measure across the shorter side inside the box.",
    height: "Vertical distance between the inner base and top.",
    level:
      "Measure vertically from the lowest point inside. Use zero for an empty tank.",
  },
  settings: {
    advanced: [],
    estimate: false,
    secondary: "Liquid in tank",
    measure: "Use internal dimensions and a level tank with flat ends.",
    scope:
      "Geometric capacity excludes domed ends, internal obstructions and required freeboard. Confirm the usable fill limit separately.",
  },
  compute(c) {
    const { full, filled, fraction } = tankValues(c),
      unit = c.unit("liquid");
    c.main("Full capacity", c.out("liquid", full * gallons), unit);
    c.line("Liquid in tank", c.out("liquid", filled * gallons), unit);
    c.line("Unfilled space", c.out("liquid", (full - filled) * gallons), unit);
    c.line("Volume filled", fraction * 100, "%");
    c.line("Internal volume", c.out("volume", full), c.unit("volume"));
    c.step(
      c.v.shape +
        " geometry gives " +
        c.f(c.out("volume", full)) +
        " " +
        c.unit("volume") +
        " at full depth.",
    );
    c.step(
      (c.v.shape === horizontal
        ? "Circular segment area divided by circle area"
        : "Depth divided by height") +
        " gives " +
        c.f(100 * fraction) +
        "% full.",
    );
    c.step(
      "Capacity × filled fraction = " +
        c.f(c.out("liquid", filled * gallons)) +
        " " +
        unit +
        ". Subtract this from full capacity for the space left.",
    );
  },
  diagram(c) {
    const { fraction } = tankValues(c);
    const depth = c.num("level") / c.num(c.v.shape === horizontal ? "diameter" : "height");
    const labels = [c.f(c.num("level")) + " " + c.unit("length"), c.f(100 * fraction) + "%"];
    return {
      kind: "tank",
      variant: c.v.shape === horizontal ? "round" : "straight",
      title: "Tank contents",
      description: c.v.shape + " at " + labels[0] + " depth, " + labels[1] + " full.",
      caption: c.v.shape === horizontal ? "End view. The liquid spans a wider section near the center." : "Side section. Each equal rise in depth adds the same volume.",
      ratios: [depth, fraction],
      labels,
    };
  },
  guide: {
    formula:
      "Multiply the end area by the axial length. For a horizontal tank use the submerged circular segment to find the filled volume.",
    example:
      "A 2 m diameter horizontal tank with flat ends 3 m apart holds 3π m³, about 9,424.78 L. At 1 m depth half the circle is wet, giving 4,712.39 L.",
    steps: [
      "Select the orientation before measuring.",
      "Enter straight internal dimensions in one unit system.",
      "Enter liquid depth and compare contents with available space.",
    ],
    limits:
      "Assumes a level base, straight sides and flat ends. Calibration tables take priority for irregular vessels.",
    faq: [
      [
        "Why does a quarter depth give less than a quarter tank?",
        "A horizontal cylinder narrows toward its base. At one quarter of the diameter the segment occupies about 19.55% of the circle.",
      ],
      [
        "What if I measured from the top?",
        "Subtract the dry gap from the internal height, or from the diameter of a horizontal cylinder.",
      ],
    ],
  },
  method: {
    equations: [
      ["Box and upright cylinder capacity", "V_b=LWH,\\qquad V_v=\\pi r^2 H"],
      ["Liquid in either upright shape", "V_f=Vh/H"],
      [
        "Horizontal capacity and liquid",
        "V=\\pi r^2 L,\\quad V_f=L r^2(\\theta-\\sin\\theta\\cos\\theta)",
      ],
      ["Half-angle in radians", "\\theta=\\arccos(1-h/r)"],
    ],
    variables: [
      ["L,W,H", "Inside length, width and height in ft or m."],
      ["h,r", "Liquid depth and internal radius in the same units."],
      [
        "V,V_f",
        "Full and filled volumes in cubic feet or cubic meters before conversion.",
      ],
    ],
    interpretation:
      "Space left is the geometric difference. Reserve any required air gap before ordering liquid.",
    referenceTitle: "Horizontal cylinder fill",
    referenceHeaders: ["Depth / diameter", "Volume filled"],
    referenceRows: [
      ["25%", "19.55%"],
      ["50%", "50%"],
      ["75%", "80.45%"],
    ],
    mistakes: [
      "Using the outside diameter.",
      "Treating a horizontal tank as a box.",
      "Including a domed end in the straight length.",
    ],
    sources: [
      {
        title: "Wolfram MathWorld — circular segment area",
        url: "https://mathworld.wolfram.com/CircularSegment.html",
      },
      sources.nistConversions,
    ],
  },
};

const flow: ExtraCalc = {
  ...plumbing,
  id: "pipe-flow-rate",
  name: "Pipe Flow Rate Calculator",
  keyword: "pipe flow rate calculator",
  description:
    "Convert inside diameter and average water velocity into flow through a full pipe.",
  snippet:
    "Calculate full pipe flow in US gallons or liters per minute from inside diameter and mean velocity. See bore area and delivery over a selected time.",
  related: [
    "water-flow",
    "flow-rate-conversion",
    "pipe-size-chart",
    "pex-tubing-size-chart",
    "hdpe-pipe-dimensions-chart",
  ],
  spec: {
    fields: [
      pos("diameter", "Inside diameter", 2, "depth"),
      n("velocity", "Average velocity", 3, "speed"),
      n("minutes", "Run time (minutes)", 10),
    ],
  },
  help: {
    diameter: "Use the actual clear bore in inches or millimeters.",
    velocity: "Use the mean speed across the entire cross section.",
    minutes: "Time over which mean velocity remains constant.",
  },
  settings: {
    advanced: ["minutes"],
    estimate: false,
    secondary: "Delivered volume",
    measure: "Use measured average velocity in a completely filled round pipe.",
    scope:
      "Kinematic conversion only. Supply pressure, pipe friction, pump selection and code sizing are outside this calculation.",
  },
  compute(c) {
    const area = Math.PI * (c.us("diameter") / 24) ** 2,
      q = area * c.us("velocity"),
      rate = c.out("flow", 60 * gallons * q);
    c.main("Flow rate", rate, c.unit("flow"));
    c.line("Delivered volume", rate * c.num("minutes"), c.unit("liquid"));
    c.line(
      "Bore area",
      c.out("area", area) * (c.metric ? 1e6 : 144),
      c.metric ? "mm²" : "in²",
    );
    c.line("Volume per second", c.out("volume", q), c.unit("volume") + "/s");
    c.step(
      "Square half the bore and multiply by π to get " +
        c.f(c.out("area", area) * (c.metric ? 1e6 : 144)) +
        (c.metric ? " mm²." : " in²."),
    );
    c.step(
      "Multiply area in square " +
        (c.metric ? "meters" : "feet") +
        " by mean velocity and convert to " +
        c.f(rate) +
        " " +
        c.unit("flow") +
        ".",
    );
    c.step(
      "Multiply the minute rate by " +
        c.f(c.num("minutes")) +
        " minutes for total delivery.",
    );
  },
  diagram(c) {
    return {
      kind: "pipe",
      title: "Full circular bore",
      description:
        "Water occupies the full diameter of this schematic section.",
      caption:
        "Length is illustrative. Flow depends on bore area and average speed.",
      ratios: [5, 1],
      labels: [
        "Flow →",
        c.f(c.num("diameter")) + " " + c.unit("depth"),
        c.f(c.num("velocity")) + " " + c.unit("speed"),
      ],
    };
  },
  guide: {
    formula:
      "Multiply circular bore area by mean velocity, then convert volume per second to volume per minute.",
    example:
      "A 100 mm bore has area π × 0.05² m². At 1 m/s this gives 0.007854 m³/s or about 471.24 L/min, delivering 4,712.39 L in ten minutes.",
    steps: [
      "Look up or measure inside diameter.",
      "Enter the cross-sectional average speed.",
      "Set run time to estimate the delivered amount.",
    ],
    limits:
      "Assumes steady flow through a full circular pipe. A partly full drain has a different wetted area.",
    faq: [
      [
        "Can I use pressure instead of speed?",
        "Pressure alone cannot establish flow. The network and friction losses affect the velocity.",
      ],
      [
        "What if I only have a bucket and timer?",
        "Use the Water Flow Calculator to divide the measured volume by elapsed time.",
      ],
    ],
  },
  method: {
    equations: [
      ["Bore area", "A=\\pi d^2/4"],
      ["Per second and total", "Q=Av,\\qquad V=60Qt"],
    ],
    variables: [
      ["d,A", "Bore converted to ft or m and area in ft² or m²."],
      ["v,Q", "Mean speed in ft/s or m/s and flow in ft³/s or m³/s."],
      [
        "t,V",
        "Minutes and total volume before conversion to US gallons or liters.",
      ],
    ],
    interpretation:
      "Doubling diameter at fixed velocity quadruples flow. Actual velocity can change when a pipe is replaced.",
    referenceTitle: "Full pipe at 1 m/s",
    referenceHeaders: ["Inside diameter", "L/min"],
    referenceRows: [
      ["25 mm", "29.45"],
      ["50 mm", "117.81"],
      ["100 mm", "471.24"],
    ],
    mistakes: [
      "Using nominal size as the bore.",
      "Entering centerline speed as the average.",
      "Using seconds in the minutes field.",
    ],
    sources: [physics, sources.nistConversions],
  },
};

const pressure: ExtraCalc = {
  ...plumbing,
  id: "water-pressure",
  name: "Water Pressure Calculator",
  keyword: "water pressure calculator",
  description:
    "Estimate static gauge pressure below a water surface or known pressure point.",
  snippet:
    "Find static water pressure in psi or kPa from vertical drop, water density and gauge pressure at the upper point. Review the elevation contribution.",
  related: ["pressure-conversion", "pipe-flow-rate", "tank-volume"],
  spec: {
    fields: [
      n("drop", "Vertical drop", 10, "length"),
      n("initial", "Upper gauge pressure", 0, "pressure"),
      n("rho", "Water density (kg/m³)", 1000, undefined, 900, 1200),
    ],
  },
  help: {
    drop: "Enter the vertical distance downward from the reference point.",
    initial:
      "Use zero for a surface open to air. Otherwise enter the known gauge reading at the upper point.",
    rho: "Use kg/m³ in both systems. The default approximates fresh water.",
  },
  settings: {
    advanced: ["initial", "rho"],
    estimate: false,
    secondary: "Pressure from water column",
    measure: "Measure elevation difference with the water at rest.",
    scope:
      "Static gauge pressure only. Flow losses, surges and pump operation are excluded. Have a qualified designer verify equipment ratings.",
  },
  compute(c) {
    const h = c.us("drop") * 0.3048,
      kpa = (c.num("rho") * 9.80665 * h) / 1000,
      delta = c.metric ? kpa : kpa / 6.894757293168,
      unit = c.unit("pressure");
    c.main("Lower gauge pressure", delta + c.num("initial"), unit);
    c.line("Pressure from water column", delta, unit);
    c.line("Upper gauge pressure", c.num("initial"), unit);
    c.step(
      c.f(c.num("rho")) +
        " × 9.80665 × " +
        c.f(h) +
        " m ÷ 1,000 = " +
        c.f(kpa) +
        " kPa.",
    );
    c.step(
      "Add " +
        c.f(delta) +
        " " +
        unit +
        " to the upper reading of " +
        c.f(c.num("initial")) +
        " " +
        unit +
        ".",
    );
  },
  diagram(c) {
    return {
      kind: "ruler",
      title: "Vertical water column",
      description: "Elevation difference from upper reference to lower gauge.",
      caption: "Measure the vertical drop regardless of the pipe route.",
      ratios: [c.us("drop") * 12],
      labels: [c.f(c.num("drop")) + " " + c.unit("length")],
    };
  },
  guide: {
    formula:
      "Add density times standard gravity times vertical depth to the reference gauge pressure, using consistent units.",
    example:
      "At 10 m below an open surface, 1,000 × 9.80665 × 10 = 98,066.5 Pa, or 98.0665 kPa gauge.",
    steps: [
      "Choose the upper reference and lower measurement point.",
      "Enter the vertical drop.",
      "Adjust density or starting pressure for the water column.",
    ],
    limits:
      "Assumes a continuous stationary column of constant density and standard gravity. Density stays in kg/m³ in either system.",
    faq: [
      [
        "Does horizontal length add static pressure?",
        "No. At rest, points at the same elevation in the connected liquid have the same pressure.",
      ],
      [
        "Why is the starting value zero?",
        "The gauge scale uses the surrounding atmosphere as zero for an open surface.",
      ],
    ],
  },
  method: {
    equations: [
      ["Column pressure in kPa", "\\Delta p=\\rho g h/1000"],
      ["Gauge pressure in kPa", "p_2=p_1+\\Delta p"],
    ],
    variables: [
      ["\\rho,g", "Density in kg/m³ and standard gravity of 9.80665 m/s²."],
      ["h", "Vertical distance downward in meters."],
      [
        "p_1,p_2",
        "Upper and lower gauge pressure. Divide kPa by 6.894757293168 for psi.",
      ],
    ],
    interpretation:
      "The column contribution is the pressure gained with elevation loss. A flowing outlet may read differently.",
    referenceTitle: "Fresh water at 1,000 kg/m³",
    referenceHeaders: ["Drop", "Gauge increase"],
    referenceRows: [
      ["1 m", "9.807 kPa"],
      ["5 m", "49.033 kPa"],
      ["10 m", "98.067 kPa"],
    ],
    mistakes: [
      "Measuring along the pipe.",
      "Adding atmospheric pressure to a gauge reading.",
      "Using operating pressure for a static comparison.",
    ],
    sources: [physics, sources.nistConversions],
  },
};

const septic: ExtraCalc = {
  ...plumbing,
  id: "septic-tank-size",
  name: "Septic Tank Size Calculator",
  keyword: "septic tank size calculator",
  description:
    "Compare a tank’s rated liquid capacity with a supplied project minimum.",
  snippet:
    "Check a septic tank’s rated liquid capacity against a local design requirement. Compare US gallons or liters and see the volume shortfall or surplus.",
  related: ["septic-tank-installation-cost", "tank-volume"],
  spec: {
    tip: "Example numbers only. Replace the minimum with the value from your permitting authority or qualified designer.",
    fields: [
      pos(
        "required",
        "Required liquid capacity (from approved design)",
        1200,
        "liquid",
      ),
      pos("rated", "Proposed rated liquid capacity", 1000, "liquid"),
    ],
  },
  help: {
    required:
      "Use the project-specific minimum on the design or permit. Stop if this is unknown.",
    rated:
      "Use liquid working capacity from the product sheet on the same basis as the requirement.",
  },
  settings: {
    advanced: [],
    estimate: false,
    secondary: "Required capacity",
    measure: "Use the same liquid capacity definition for both figures.",
    scope:
      "Arithmetic comparison only. No sizing rule, treatment efficiency, drainfield design or approval is provided. Obtain qualified local review before selection.",
  },
  compute(c) {
    const need = c.num("required"),
      rated = c.num("rated"),
      delta = rated - need,
      u = c.unit("liquid");
    c.main("Capacity shortfall", Math.max(0, -delta), u);
    c.line("Required capacity", need, u);
    c.line("Rated capacity", rated, u);
    c.line("Excess capacity", Math.max(0, delta), u);
    c.line("Share of requirement", (100 * rated) / need, "%");
    c.step(
      c.f(rated) +
        " − " +
        c.f(need) +
        " = " +
        c.f(delta) +
        " " +
        u +
        " relative to the supplied minimum.",
    );
    c.step(
      delta < 0
        ? "The proposed tank falls short of the supplied figure. Review options with the designer."
        : "No volume shortfall against the entered figure. Other design and permit requirements still apply.",
    );
  },
  diagram(c) {
    return {
      kind: "bars",
      title: "Liquid capacity comparison",
      description:
        "Required working volume compared with the proposed product rating.",
      caption:
        "Example values are editable. No product is approved by this comparison.",
      ratios: [c.num("required"), c.num("rated")],
      labels: ["Required", "Rated"],
    };
  },
  guide: {
    formula:
      "Subtract the rated liquid capacity from the project requirement. A positive remainder is the amount missing.",
    example:
      "If a designer specifies 1,200 US gal and the candidate holds 1,000 US gal, the difference is 200 US gal. These figures illustrate subtraction only.",
    steps: [
      "Obtain the required working volume for this property.",
      "Check the candidate’s rated liquid volume.",
      "Review any gap with a qualified local professional.",
    ],
    limits:
      "Occupancy, soil, treatment configuration and local rules must be evaluated separately. Never infer a minimum from these examples.",
    faq: [
      [
        "Can I use bedroom count alone?",
        "This tool requires the project minimum. Consult the permitting authority for the applicable design basis.",
      ],
      [
        "Can I use the external tank dimensions?",
        "No. The shell, air space and internal components affect liquid capacity. Use the rated working volume.",
      ],
    ],
  },
  method: {
    equations: [
      ["Missing volume", "S=\\max(0,R-C)"],
      ["Extra volume and percentage", "E=\\max(0,C-R),\\quad P=100C/R"],
    ],
    variables: [
      ["R,C", "Required and rated liquid capacity in US gallons or liters."],
      [
        "S,E,P",
        "Shortfall and excess in the same units, and percentage of the requirement covered.",
      ],
    ],
    interpretation:
      "Zero shortfall addresses the volume comparison alone. The system still needs professional and local review.",
    referenceTitle: "Example comparison against a supplied 1,200 gal",
    referenceHeaders: ["Rated capacity", "Difference"],
    referenceRows: [
      ["1,000 gal", "200 gal short"],
      ["1,200 gal", "Equal volumes"],
      ["1,500 gal", "300 gal excess"],
    ],
    mistakes: [
      "Using gross shell volume.",
      "Comparing daily flow to storage capacity.",
      "Using another property’s design minimum.",
    ],
    sources: [epa, sources.nistConversions],
  },
};

const charges = [
  [
    "tank",
    "Tank and delivery",
    1800,
    "Enter the supplier quote including delivery once.",
  ],
  [
    "site",
    "Excavation and backfill",
    1200,
    "Include access, hauling and reinstatement if quoted.",
  ],
  [
    "field",
    "Drainfield and distribution",
    2600,
    "Enter the quoted field work from the approved design.",
  ],
  [
    "fees",
    "Design, inspections and permits",
    400,
    "Include applicable professional and local fees.",
  ],
  [
    "extras",
    "Removal and other work",
    0,
    "Include decommissioning or site work omitted elsewhere.",
  ],
] as const;
const installation: ExtraCalc = {
  ...plumbing,
  id: "septic-tank-installation-cost",
  name: "Septic Tank Installation Cost Calculator",
  keyword: "septic tank installation cost calculator",
  description:
    "Budget tank delivery, excavation, field work, labor, approvals and a reserve.",
  snippet:
    "Build an itemized septic tank installation budget from contractor bids, labor hours, site work, permit fees and a contingency. Export your estimate.",
  related: [
    "septic-tank-size",
    "excavation",
    "project-cost",
    "plumbing-invoice-template",
  ],
  spec: {
    tip: "Illustrative prices only. Replace them with local quotes. Enter zero for costs included in another line.",
    fields: [
      ...charges.map(([id, label, value]) =>
        n(id, label + " ($)", value, undefined, 0, 1e8),
      ),
      n("hours", "Additional crew-hours", 16, undefined, 0, 1e5),
      n("rate", "Rate per crew-hour ($)", 75, undefined, 0, 1e5),
      pct("reserve", "Contingency (%)", 10),
    ],
  },
  help: {
    ...Object.fromEntries(charges.map(([id, , , help]) => [id, help])),
    hours: "Only include labor outside the quoted packages.",
    rate: "Use a combined crew rate for one crew-hour.",
    reserve: "Budget buffer on the whole subtotal including fees.",
  },
  settings: {
    advanced: ["extras", "reserve"],
    secondary: "Before contingency",
    measure: "Collect comparable bids for one approved installation scope.",
    scope:
      "Budget only. Assumes USD and user-entered prices. Tax, pumping, ongoing service and unquoted site changes are excluded unless entered.",
  },
  compute(c) {
    let subtotal = 0;
    for (const [id, label] of charges) {
      const price = c.num(id);
      subtotal += price;
      c.detail(label, 1, "lot", price);
    }
    const labor = c.num("hours") * c.num("rate");
    subtotal += labor;
    const buffer = (subtotal * c.num("reserve")) / 100;
    c.detail("Additional crew", c.num("hours"), "crew-hr", c.num("rate"));
    c.detail("Contingency", 1, "allowance", buffer);
    c.total("Installation budget", subtotal + buffer);
    c.money("Before contingency", subtotal);
    c.money("Additional labor", labor);
    c.money("Contingency", buffer);
    c.step(
      c.f(c.num("hours")) +
        " crew-hours × $" +
        c.f(c.num("rate")) +
        " = $" +
        c.f(labor) +
        ".",
    );
    c.step(
      "Quoted packages and additional labor total $" + c.f(subtotal) + ".",
    );
    c.step(
      "Add " +
        c.f(c.num("reserve")) +
        "% of that subtotal ($" +
        c.f(buffer) +
        ") to the budget.",
    );
  },
  diagram(c) {
    return {
      kind: "bars",
      title: "Installation costs before reserve",
      description: "Compare the five quoted packages and separate crew time.",
      caption: "Each bar represents a dollar amount before contingency.",
      ratios: [
        ...charges.map(([id]) => c.num(id)),
        c.num("hours") * c.num("rate"),
      ],
      labels: ["Tank", "Site", "Field", "Fees", "Other", "Crew"],
    };
  },
  guide: {
    formula:
      "Sum five quoted amounts and extra crew time at the entered rate. Apply the reserve once to this subtotal.",
    example:
      "Tank $1,800 + site $1,200 + field $2,600 + fees $400 + 16 crew-hours at $75 = $7,200. A 10% reserve adds $720 for a $7,920 budget.",
    steps: [
      "Enter supplier and installer quotes by scope.",
      "Add any excluded labor and removal work.",
      "Choose a contingency and inspect the cost rows before exporting.",
    ],
    limits:
      "No local price database or installation design is assumed. Costs vary with access, soil and permit conditions.",
    faq: [
      [
        "How do I handle a turnkey quote?",
        "Enter the combined quote once and set all included components and crew-hours to zero.",
      ],
      [
        "Is contingency profit?",
        "No. This reserve allows for uncertainty. Price your markup separately if preparing a sales quote.",
      ],
    ],
  },
  method: {
    equations: [
      ["Subtotal", "B=\\sum_{i=1}^{5}C_i+hr"],
      ["Budget", "T=B(1+p/100)"],
    ],
    variables: [
      ["C_i", "Each quoted package in dollars, including any separate fees."],
      ["h,r", "Additional crew-hours and dollars per crew-hour."],
      ["B,p,T", "Subtotal, reserve percentage and total budget in dollars."],
    ],
    interpretation:
      "Compare the subtotal with the signed proposals. Keep the reserve visible when discussing funding.",
    referenceTitle: "Reserve on the $7,200 example",
    referenceHeaders: ["Reserve", "Budget"],
    referenceRows: [
      ["0%", "$7,200"],
      ["5%", "$7,560"],
      ["10%", "$7,920"],
    ],
    mistakes: [
      "Billing crew time twice.",
      "Omitting disposal charges.",
      "Adding the same contingency twice.",
    ],
    sources: [epa],
  },
};
export const waterTools: ExtraCalc[] = [
  tank,
  flow,
  pressure,
  septic,
  installation,
];
