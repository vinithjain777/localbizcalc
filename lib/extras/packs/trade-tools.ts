import { n, pos, pct, select, count, dimensions } from "../../calc-fields";
import type { Ctx, Diagram } from "../../calc-ctx";
import type { ExtraCalc } from "../types";
import { sources } from "../shared";

function bars(
  title: string,
  caption: string,
  values: Record<string, number>,
): Diagram {
  return {
    kind: "bars",
    title,
    description: title + ". " + caption,
    caption,
    labels: Object.keys(values),
    ratios: Object.values(values),
  };
}
const periods: Record<string, number> = {
  Weekly: 52,
  "Every two weeks": 26,
  "Twice a month": 24,
  Monthly: 12,
  Annual: 1,
};
function earnings(c: Ctx) {
  const base =
    c.v.basis === "Hourly"
      ? c.num("rate") * c.num("hours") * c.num("weeks")
      : c.num("pay") * periods[c.v.basis];
  return { base, extra: c.num("bonus") + c.num("other") };
}
const income: ExtraCalc = {
  id: "gross-annual-income",
  name: "Gross Annual Income Calculator",
  category: "business-calculators",
  group: "Business & estimating",
  keyword: "gross annual income calculator",
  description:
    "Annualize hourly wages or gross paychecks and include bonuses and other earnings.",
  snippet:
    "Calculate gross annual and average monthly income from hourly, weekly, biweekly, semimonthly or monthly pay. Add annual bonuses and other earnings once.",
  related: ["hourly-rate", "overtime", "labor-cost"],
  spec: {
    fields: [
      select("basis", "Pay frequency", ["Hourly", ...Object.keys(periods)]),
      n("rate", "Hourly pay ($)", 25),
      n("hours", "Paid hours per week", 40, undefined, 0, 168),
      n("weeks", "Paid weeks per year", 50, undefined, 0, 52),
      n("pay", "Gross pay per period ($)", 2000),
      n("bonus", "Annual bonus ($)", 0),
      n("other", "Other annual earnings ($)", 0),
    ],
  },
  visible: (k, v) =>
    k === "pay"
      ? v.basis !== "Hourly"
      : ["rate", "hours", "weeks"].includes(k)
        ? v.basis === "Hourly"
        : true,
  help: {
    basis:
      "Select how often you receive the gross amount. Annual takes one full year.",
    rate: "Regular hourly earnings before deductions.",
    hours:
      "Typical paid hours at the entered rate. Exclude separately entered overtime.",
    weeks: "Include paid leave and subtract unpaid weeks.",
    pay: "Use the amount before taxes and deductions for one selected period.",
    bonus: "Enter the full year’s expected bonus if excluded from regular pay.",
    other:
      "Include additional gross earnings such as commissions or overtime only once.",
  },
  settings: {
    estimate: false,
    advanced: ["bonus", "other"],
    secondary: "Monthly average",
    measure: "Read gross pay from a representative pay statement.",
    scope:
      "Illustrative gross earnings in USD. Excludes payroll deductions, tax computations, business revenue and employer costs.",
  },
  compute(c) {
    const { base, extra } = earnings(c),
      total = base + extra;
    c.total("Gross annual income", total);
    c.money("Monthly average", total / 12);
    c.money("Annual base pay", base);
    c.money("Additional earnings", extra);
    c.money("Weekly average (52 weeks)", total / 52);
    c.step(
      (c.v.basis === "Hourly"
        ? "$" +
          c.f(c.num("rate")) +
          " × " +
          c.f(c.num("hours")) +
          " hours × " +
          c.f(c.num("weeks")) +
          " weeks"
        : "$" + c.f(c.num("pay")) + " × " + periods[c.v.basis] + " payments") +
        " = $" +
        c.f(base) +
        ".",
    );
    c.step(
      "Add $" +
        c.f(extra) +
        " in annual extras. Divide $" +
        c.f(total) +
        " by 12 for the monthly average.",
    );
  },
  diagram(c) {
    const { base, extra } = earnings(c);
    return bars("Annual earnings", "Compare gross amounts in dollars.", {
      "Base pay": base,
      Extras: extra,
      Total: base + extra,
    });
  },
  guide: {
    formula:
      "Multiply the gross amount by its annual frequency, then add earnings outside the recurring payment.",
    example:
      "At $25 per hour for 40 hours over 50 paid weeks, base pay is $50,000. A $1,600 bonus gives $51,600 annually or $4,300 per month on average.",
    steps: [
      "Choose hourly pay or a paycheck frequency.",
      "Enter gross pay and paid time where applicable.",
      "Add any annual extras and check the monthly average.",
    ],
    limits:
      "A typical year uses 52 weekly or 26 biweekly periods. For a calendar year with extra paydays use Annual and enter the actual sum.",
    faq: [
      [
        "Are biweekly and twice monthly the same?",
        "Every two weeks normally means 26 checks per year. Twice monthly means 24.",
      ],
      [
        "How do I include irregular commissions?",
        "Use a full-year estimate under other earnings and remove commissions from the recurring amount.",
      ],
    ],
  },
  method: {
    equations: [
      ["Base earnings", "B=rhw\\ \\text{or}\\ B=pn"],
      ["Annual and monthly", "G=B+b+e,\\quad M=G/12"],
    ],
    variables: [
      ["r,h,w", "Hourly dollars, paid hours per week and paid weeks."],
      ["p,n", "Gross paycheck in dollars and periods per year."],
      ["b,e", "Annual bonus and other earnings in dollars."],
      [
        "B,G,M",
        "Base annual earnings, total gross annual pay and monthly average in dollars.",
      ],
    ],
    interpretation:
      "Monthly average spreads annual income across twelve months. Actual check dates may produce a different monthly total.",
    referenceTitle: "Annual pay from $2,000 per period",
    referenceHeaders: ["Frequency", "Annual base"],
    referenceRows: [
      ["Weekly", "$104,000"],
      ["Every two weeks", "$52,000"],
      ["Twice monthly", "$48,000"],
      ["Monthly", "$24,000"],
    ],
    mistakes: [
      "Entering take-home pay.",
      "Counting a bonus twice.",
      "Multiplying a biweekly check by 24.",
    ],
    sources: [
      {
        title: "CFPB — Your Money, Your Goals, deductions from pay",
        url: "https://www.consumerfinance.gov/documents/8956/cfpb_your-money-your-goals_financial-empowerment_toolkit.pdf#page=62",
      },
    ],
  },
};

const water = "Product : water",
  finished = "Product : final mixture";
function mix(c: Ctx) {
  const a = c.num("parts"),
    b = c.num("ratio"),
    total = c.v.mode === water ? a + b : b;
  if (total <= a)
    throw Error(
      "Final mixture parts must exceed product parts. Check the label convention.",
    );
  const share = a / total;
  return {
    product: c.num("volume") * share,
    diluent: c.num("volume") * ((total - a) / total),
    share,
    total,
  };
}
const dilution: ExtraCalc = {
  id: "dilution-ratio",
  name: "Dilution Ratio Calculator",
  category: "construction-calculators",
  group: "Cleaning & maintenance",
  keyword: "dilution ratio calculator",
  description:
    "Split a finished cleaning batch into product and water using the label convention.",
  snippet:
    "Convert a cleaning product dilution ratio into US fluid ounces or milliliters. Choose product-to-water or product-to-final-volume and check the percentage.",
  related: [
    "cleaning-cost",
    "commercial-cleaning-bid",
    "gallons-to-liters-chart",
  ],
  spec: {
    tip: "Use only the ratio and mixing directions on the product label. Never combine cleaning products.",
    fields: [
      select("mode", "Label convention", [water, finished]),
      pos("parts", "Product parts", 1),
      pos("ratio", "Second number in ratio", 15),
      pos("volume", "Finished batch volume", 32, "fluidOunce"),
    ],
  },
  help: {
    mode: "For 1 part plus 9 parts water choose product : water. For 1 in 10 total choose product : final mixture.",
    parts: "The first number on the label.",
    ratio: "Water parts or total parts according to the selection.",
    volume: "Total desired volume including product and water.",
  },
  settings: {
    advanced: [],
    secondary: "Water volume",
    estimate: false,
    measure: "Use a graduated container and the ratio printed on the label.",
    scope:
      "Volume arithmetic for water-dilutable cleaning products with additive volumes. No recommended concentration, chemical compatibility or efficacy is implied.",
  },
  compute(c) {
    const { product, diluent, share, total } = mix(c),
      unit = c.unit("fluidOunce");
    c.main("Product volume", product, unit);
    c.line("Water volume", diluent, unit);
    c.line("Product by volume", share * 100, "%");
    c.line("Finished volume", c.num("volume"), unit);
    c.step(
      c.v.mode +
        " gives " +
        c.f(total) +
        " total parts. Product accounts for " +
        c.f(share * 100) +
        "%.",
    );
    c.step(
      c.f(c.num("volume")) +
        " × " +
        c.f(c.num("parts")) +
        " ÷ " +
        c.f(total) +
        " = " +
        c.f(product) +
        " " +
        unit +
        " of product. The balance is water.",
    );
  },
  diagram(c) {
    const m = mix(c);
    return bars(
      "Batch volumes",
      "Each bar uses " + c.unit("fluidOunce") + ".",
      { Product: m.product, Water: m.diluent, Finished: c.num("volume") },
    );
  },
  guide: {
    formula:
      "Divide product parts by total parts and multiply by the desired final volume.",
    example:
      "A 1:15 product-to-water ratio has 16 parts. For 32 US fl oz, 32 ÷ 16 = 2 fl oz of product and 30 fl oz of water.",
    steps: [
      "Identify whether the second number means water or total mixture.",
      "Enter the two ratio numbers separately.",
      "Enter the desired finished volume and follow the label for measuring and mixing.",
    ],
    limits:
      "For volume ratios only. If the label gives a mass ratio, an active ingredient percentage or a specific dosing procedure, follow the manufacturer’s method.",
    faq: [
      [
        "Why can 1:10 give different results?",
        "One part plus ten water parts gives eleven total. One part in ten total leaves nine parts of water.",
      ],
      [
        "Does the percentage show active ingredient strength?",
        "It shows how much of the batch is the original product. Its active concentration is separate.",
      ],
    ],
  },
  method: {
    equations: [
      [
        "Total parts",
        "T=a+b\\ \\text{(water)}\\quad\\text{or}\\quad T=b\\ \\text{(final)}",
      ],
      ["Component volumes", "P=Va/T,\\quad W=V-P"],
    ],
    variables: [
      ["a,b,T", "Product parts, second ratio number and total parts."],
      ["V,P,W", "Finished, product and water volumes in US fl oz or mL."],
    ],
    interpretation:
      "Product and water sum to the target batch before rounding. The examples illustrate arithmetic only.",
    referenceTitle: "Example splits of 1,000 mL",
    referenceHeaders: ["Product to water", "Product / water (mL)"],
    referenceRows: [
      ["1:3", "250 / 750"],
      ["1:9", "100 / 900"],
      ["1:19", "50 / 950"],
    ],
    mistakes: [
      "Confusing added water with final volume.",
      "Using weight ounces for fluid ounces.",
      "Assuming a ratio without reading the label.",
    ],
    sources: [
      {
        title: "EPA — use dilution and product label precautions",
        url: "https://www.epa.gov/indoor-air-quality-iaq/biological-contaminants-and-indoor-air-quality",
      },
      sources.nistConversions,
    ],
  },
};

const shaft = (c: Ctx) =>
  (c.us("torque") * dimensions.torque[2] * c.num("rpm") * Math.PI) / 30;
const hp: ExtraCalc = {
  id: "horsepower",
  name: "Horsepower Calculator",
  category: "construction-calculators",
  group: "Workshop & engineering",
  keyword: "horsepower calculator",
  description:
    "Convert shaft torque and RPM to mechanical horsepower and kilowatts.",
  snippet:
    "Find rotating shaft power in mechanical hp, kW and watts from torque in lb-ft or N·m and RPM. Compare output at the same torque over different speeds.",
  related: ["rpm", "gear-ratio", "pulley"],
  spec: {
    fields: [
      n("torque", "Shaft torque", 100, "torque"),
      n("rpm", "Shaft speed (RPM)", 3000),
    ],
  },
  help: {
    torque: "Use measured torque at the chosen speed and shaft.",
    rpm: "Use revolutions per minute at the same point as the torque measurement.",
  },
  settings: {
    advanced: [],
    estimate: false,
    secondary: "Shaft power",
    measure: "Pair torque and speed from one operating point.",
    scope:
      "Steady mechanical power magnitude at the measured shaft. Excludes transmission losses elsewhere and equipment selection.",
  },
  compute(c) {
    const watts = shaft(c),
      kw = watts / 1000,
      omega = (c.num("rpm") * Math.PI) / 30;
    c.main("Mechanical horsepower", kw / dimensions.hp[2], "hp");
    c.line("Shaft power", kw, "kW");
    c.line("Power in watts", watts, "W");
    c.line("Angular speed", omega, "rad/s");
    c.step(c.f(c.num("rpm")) + " RPM × 2π ÷ 60 = " + c.f(omega) + " rad/s.");
    c.step(
      c.f(c.us("torque") * dimensions.torque[2]) +
        " N·m × " +
        c.f(omega) +
        " rad/s = " +
        c.f(watts) +
        " W. Divide by 745.699871582 for hp.",
    );
  },
  diagram(c) {
    return bars(
      "Constant-torque comparison",
      "Shaft kW if torque were unchanged at half speed.",
      { "Half RPM": shaft(c) / 2000, "Entered RPM": shaft(c) / 1000 },
    );
  },
  guide: {
    formula:
      "Convert shaft speed to radians per second and multiply by torque in newton meters to obtain watts.",
    example:
      "100 N·m at 3,000 RPM gives 100 × 100π = 31,415.93 W, about 31.416 kW or 42.13 mechanical hp.",
    steps: [
      "Choose the torque units.",
      "Enter measured torque and RPM together.",
      "Compare mechanical horsepower and kilowatts.",
    ],
    limits:
      "Actual torque often changes with speed. The half-speed illustration holds torque constant for comparison.",
    faq: [
      [
        "Can torque exist at zero RPM?",
        "Yes. With no shaft rotation, mechanical output power is zero.",
      ],
      [
        "Is this metric horsepower (PS)?",
        "No. The hp result uses US mechanical horsepower in both input systems.",
      ],
    ],
  },
  method: {
    equations: [
      ["Angular speed", "\\omega=2\\pi n/60"],
      ["Power", "P=\\tau\\omega,\\quad H=P/745.699871582"],
    ],
    variables: [
      ["n,\\omega", "Shaft RPM and angular speed in radians per second."],
      ["\\tau", "Torque in N·m after converting lbf·ft by 1.3558179483314."],
      ["P,H", "Watts and mechanical horsepower."],
    ],
    interpretation:
      "The two power units describe the same shaft output. A motor’s electrical input may differ.",
    referenceTitle: "Example with 100 N·m",
    referenceHeaders: ["RPM", "kW"],
    referenceRows: [
      ["1,000", "10.472"],
      ["2,000", "20.944"],
      ["3,000", "31.416"],
    ],
    mistakes: [
      "Pairing peak torque with a different speed.",
      "Entering revolutions per second.",
      "Mixing torque readings from two shafts.",
    ],
    sources: [
      {
        title: "OpenStax — Work and Power for Rotational Motion",
        url: "https://openstax.org/books/university-physics-volume-1/pages/10-8-work-and-power-for-rotational-motion",
      },
      sources.nistConversions,
    ],
  },
};

function energy(c: Ctx) {
  const load = (c.us("capacity") * c.num("hours")) / 1000;
  const current = load / c.num("oldRating"),
    next = load / c.num("newRating");
  return { current, next, saving: (current - next) * c.num("price") };
}
const seer: ExtraCalc = {
  id: "seer-savings",
  name: "SEER Savings Calculator",
  category: "construction-calculators",
  group: "HVAC, insulation & energy",
  keyword: "seer savings calculator",
  description:
    "Compare yearly cooling energy and bills for two SEER or two SEER2 ratings.",
  snippet:
    "Estimate annual air conditioning costs, kWh savings and simple payback from matched SEER or SEER2 ratings, cooling output, equivalent hours and a local rate.",
  related: ["payback-period", "air-changes-per-hour", "hvac-estimate-template"],
  spec: {
    tip: "Use two ratings from the same test system. Never enter SEER and SEER2 together.",
    fields: [
      select("basis", "Rating system for both units", ["SEER", "SEER2"]),
      pos("oldRating", "Existing rating (Btu/Wh)", 12),
      pos("newRating", "Proposed rating (Btu/Wh)", 16),
      pos("capacity", "Cooling output", 36000, "power"),
      n(
        "hours",
        "Equivalent full-load hours per year",
        1200,
        undefined,
        0,
        8760,
      ),
      n("price", "Energy price ($/kWh)", 0.16),
      n("premium", "Additional upfront cost ($)", 0),
    ],
  },
  help: {
    basis:
      "Choose one rating system for the comparison. No conversion between test procedures is assumed.",
    oldRating: "Use the existing equipment’s seasonal cooling efficiency.",
    newRating: "Use a rating on the same basis as the existing unit.",
    capacity:
      "Enter thermal output for the reference load, not electrical input. One cooling ton equals 12,000 Btu/h.",
    hours:
      "Annual cooling demand divided by the reference capacity. Part-load operating hours alone can overstate this.",
    price: "Use the energy charge that changes with consumption.",
    premium: "Optional additional installed cost above your alternative.",
  },
  settings: {
    advanced: ["premium"],
    estimate: false,
    secondary: "Energy saved",
    measure: "Compare the same annual cooling demand with matching ratings.",
    scope:
      "Illustrative cooling-only savings. Climate, duct losses, part-load use, fixed charges, financing, heating and maintenance can affect actual bills. No equipment sizing.",
  },
  compute(c) {
    const { current, next, saving } = energy(c);
    c.total("Annual savings", saving);
    c.line("Energy saved", current - next, "kWh/year");
    c.line("Existing energy", current, "kWh/year");
    c.line("Proposed energy", next, "kWh/year");
    c.money("Existing yearly cost", current * c.num("price"));
    c.money("Proposed yearly cost", next * c.num("price"));
    if (c.num("premium") > 0) {
      if (saving > 0)
        c.line("Simple payback", c.num("premium") / saving, "years");
      else c.line("Simple payback", null, "", "No positive savings");
    }
    c.step(
      c.f(c.us("capacity")) +
        " Btu/h × " +
        c.f(c.num("hours")) +
        " equivalent hours = " +
        c.f(c.us("capacity") * c.num("hours")) +
        " Btu of cooling.",
    );
    c.step(
      "Divide by each " +
        c.v.basis +
        " rating and by 1,000 to obtain " +
        c.f(current) +
        " and " +
        c.f(next) +
        " kWh.",
    );
    c.step(
      "Energy difference × $" +
        c.f(c.num("price")) +
        " per kWh gives $" +
        c.f(saving) +
        " annually.",
    );
    if (c.num("premium") > 0)
      c.step(
        saving > 0
          ? "Divide the additional cost by annual savings for simple payback."
          : "There is no annual saving to recover the extra cost.",
      );
  },
  diagram(c) {
    const m = energy(c);
    return bars(
      "Annual cooling electricity",
      "Estimated kWh under equal cooling demand.",
      { Existing: m.current, Proposed: m.next },
    );
  },
  guide: {
    formula:
      "Divide seasonal cooling in Btu by the efficiency rating and 1,000 for kWh. Price the difference at the same local rate.",
    example:
      "36,000 Btu/h for 1,200 equivalent hours gives 43,200,000 Btu. Ratings of 12 and 16 on the same basis imply 3,600 and 2,700 kWh. Saving 900 kWh at $0.16 saves $144 annually.",
    steps: [
      "Confirm both ratings use the same procedure.",
      "Set cooling output and equivalent full-load hours.",
      "Enter the energy rate and optionally the additional installed cost.",
    ],
    limits:
      "The model holds annual delivered cooling fixed. SEER and SEER2 use different test procedures. Obtain comparable data before using this model.",
    faq: [
      [
        "Why are savings negative?",
        "At equal load a lower proposed efficiency uses more electricity. The difference represents added cost.",
      ],
      [
        "What if I only know the utility bill?",
        "Whole-building bills include other loads. Obtain a cooling-specific estimate before comparing equipment.",
      ],
    ],
  },
  method: {
    equations: [
      ["Annual kWh", "E_i=Ch/(1000S_i)"],
      ["Savings and simple payback", "A=(E_1-E_2)r,\\quad Y=D/A\\ (A>0)"],
    ],
    variables: [
      ["C,h", "Reference cooling Btu/h and annual equivalent full-load hours."],
      [
        "S_i,E_i",
        "Seasonal rating in Btu/Wh and electricity in kWh for each unit.",
      ],
      ["r,A", "Dollars per kWh and annual dollar savings."],
      ["D,Y", "Positive incremental cost and years to recover it."],
    ],
    interpretation:
      "An unchanged rating produces zero savings. Payback is shown for a positive cost premium and requires positive savings.",
    referenceTitle: "43.2 million Btu of annual cooling",
    referenceHeaders: ["Rating (Btu/Wh)", "Annual kWh"],
    referenceRows: [
      ["12", "3,600"],
      ["16", "2,700"],
      ["20", "2,160"],
    ],
    mistakes: [
      "Combining different test procedures.",
      "Using electrical input as cooling output.",
      "Treating thermostat operating time as full-load hours.",
    ],
    sources: [
      {
        title: "US DOE — seasonal cooling efficiency definition",
        url: "https://www.energy.gov/sites/default/files/2022-03/femp-best-practices-guide-for-procurement-2022.pdf#page=60",
      },
      {
        title: "US DOE — central air conditioner testing and SEER2",
        url: "https://www.energy.gov/sites/default/files/2024-12/cac-tp-fr.pdf",
      },
    ],
  },
};

function order(c: Ctx) {
  const per = c.ceil((12 * c.us("length")) / c.us("face"));
  const courses =
    c.ceil((12 * c.us("height")) / c.us("rise")) + c.num("buried");
  const net = per * courses,
    blocks = c.ceil(net * c.up);
  const caps =
    c.v.caps === "Yes"
      ? c.ceil(c.ceil((12 * c.us("length")) / c.us("capLength")) * c.up)
      : 0;
  if (!Number.isSafeInteger(blocks) || !Number.isSafeInteger(caps))
    throw Error("Order too large. Check the face dimensions and wall units.");
  return { per, courses, net, blocks, caps };
}
const wall: ExtraCalc = {
  id: "retaining-wall",
  name: "Retaining Wall Calculator",
  category: "construction-calculators",
  group: "Landscaping & outdoor",
  keyword: "retaining wall calculator",
  description:
    "Count courses, wall blocks and caps, then price a straight retaining wall.",
  snippet:
    "Calculate retaining wall blocks, caps and cost for a straight run. Include buried courses, cut waste, delivery and site allowances with a printable takeoff.",
  related: [
    "concrete-block",
    "aggregate",
    "excavation",
    "landscaping-estimate-template",
  ],
  spec: {
    tip: "Use quantities and dimensions from a reviewed wall plan. This tool does not design a retaining wall.",
    fields: [
      pos("length", "Wall length", 20, "length"),
      pos("height", "Exposed height below caps", 3, "length"),
      pos("face", "Block face length", 12, "depth"),
      pos("rise", "Block course height", 6, "depth"),
      n("blockPrice", "Price per block ($)", 4),
      select("caps", "Include cap row", ["Yes", "No"]),
      pos("capLength", "Cap length", 12, "depth"),
      n("capPrice", "Price per cap ($)", 3),
      count("buried", "Extra buried courses", 0, 0),
      pct("waste", "Cut and waste allowance (%)", 5),
      n("site", "Base and drainage allowance ($)", 0),
      n("labor", "Labor and delivery ($)", 0),
    ],
  },
  visible: (k, v) => !["capPrice", "capLength"].includes(k) || v.caps === "Yes",
  help: {
    length: "Measure one straight face from end to end.",
    height:
      "Use exposed block height only. Exclude cap height and buried rows.",
    face: "Use installed horizontal coverage of one block.",
    rise: "Use the installed vertical rise per course.",
    blockPrice: "Price for one body block.",
    caps: "Include one full top row of caps if specified.",
    capLength: "Installed coverage along the top.",
    capPrice: "Cost per cap piece.",
    buried:
      "Extra whole courses from the reviewed plan. Zero is a sample value.",
    waste: "Applied separately to whole body blocks and caps.",
    site: "Quoted total for base materials, drainage or other required work.",
    labor: "Combined labor and delivery outside unit prices.",
  },
  settings: {
    advanced: ["buried", "waste", "site", "labor"],
    secondary: "Blocks to order",
    measure: "Use one uniform block size and height for each straight run.",
    scope:
      "Quantity and budget only. Excludes structural design, stability, drainage sizing, reinforcement, permits and anything outside entered prices. Have site and design checked by a qualified professional.",
  },
  compute(c) {
    const { per, courses, net, blocks, caps } = order(c);
    const cost =
      blocks * c.num("blockPrice") + (caps ? caps * c.num("capPrice") : 0);
    c.total("Estimated wall cost", cost + c.num("site") + c.num("labor"));
    c.line("Blocks to order", blocks, "blocks");
    c.line("Blocks per course", per, "blocks");
    c.line("Total courses", courses, "courses");
    c.line("Before waste", net, "blocks");
    c.line("Extra blocks", blocks - net, "blocks");
    c.line("Caps to order", caps, "caps");
    c.money("Block and cap subtotal", cost);
    c.detail("Wall blocks", blocks, "block", c.num("blockPrice"));
    if (caps) c.detail("Cap row", caps, "cap", c.num("capPrice"));
    c.detail("Base and drainage", 1, "allowance", c.num("site"));
    c.detail("Labor and delivery", 1, "lot", c.num("labor"));
    c.step(
      "Round up each course to " +
        per +
        " blocks and exposed height to " +
        (courses - c.num("buried")) +
        " courses. Add " +
        c.num("buried") +
        " buried courses.",
    );
    c.step(
      per +
        " × " +
        courses +
        " = " +
        net +
        " blocks. Apply " +
        c.num("waste") +
        "% waste and round up to " +
        blocks +
        ".",
    );
    if (caps)
      c.step(
        "Round up the cap row to " +
          c.ceil((12 * c.us("length")) / c.us("capLength")) +
          " pieces before waste, then order " +
          caps +
          ".",
      );
    c.step(
      "Block and cap cost $" +
        c.f(cost) +
        " plus $" +
        c.f(c.num("site") + c.num("labor")) +
        " in entered allowances.",
    );
  },
  diagram(c) {
    const { courses } = order(c);
    return {
      kind: "wall",
      title: "Block face layout",
      description: "Body courses including any buried rows, before waste.",
      caption:
        "Schematic block layout including buried rows. Caps are priced separately.",
      ratios: [
        c.us("length"),
        (courses * c.us("rise")) / 12,
        c.us("face") / 12,
        c.us("rise") / 12,
      ],
      labels: [
        c.f(c.num("length")) + " " + c.unit("length"),
        courses + " rows",
        "",
      ],
    };
  },
  guide: {
    formula:
      "Round length and exposed height up to whole pieces and rows separately. Add buried rows, multiply and apply waste. Price caps separately.",
    example:
      "A 20 ft by 3 ft face with 12 × 6 inch blocks takes 20 × 6 = 120 blocks. At 5% waste order 126 blocks and 21 one-foot caps. At $4 and $3 each, materials total $567.",
    steps: [
      "Measure one constant-height run from the reviewed plan.",
      "Enter installed block coverage, cap choice and prices.",
      "Add any buried rows and budget allowances, then check the order.",
    ],
    limits:
      "No reuse of end cuts between courses. For steps and returns estimate separate runs and reconcile shared corners. Confirm system-specific requirements with the designer.",
    faq: [
      [
        "Why can area division give fewer blocks?",
        "A short remainder can require a new piece at the end of each row. This method rounds each row first.",
      ],
      [
        "Is base gravel included?",
        "Only its entered cost allowance is included. Use the Aggregate Calculator for a separately specified base geometry.",
      ],
    ],
  },
  method: {
    equations: [
      ["Body pieces", "N=\\lceil L/b\\rceil(\\lceil H/h\\rceil+d)"],
      [
        "Orders",
        "B=\\lceil Nf\\rceil,\\quad C=\\lceil\\lceil L/c\\rceil f\\rceil",
      ],
      ["Cost", "T=Bp+Cq+A"],
    ],
    variables: [
      [
        "L,H,b,h,c",
        "Run, exposed height, block length, course rise and cap length in consistent units.",
      ],
      [
        "d,f",
        "Buried courses and multiplier of one plus waste percent divided by 100.",
      ],
      [
        "N,B,C",
        "Net blocks, ordered blocks and ordered caps (zero if omitted).",
      ],
      [
        "p,q,A,T",
        "Block and cap prices, combined allowances and total dollars.",
      ],
    ],
    interpretation:
      "Round quantities before purchasing. The number of courses is an order estimate. Verify actual installed elevations against the plan.",
    referenceTitle: "120 net blocks and 20 net caps",
    referenceHeaders: ["Waste", "Ordered blocks / caps"],
    referenceRows: [
      ["0%", "120 / 20"],
      ["5%", "126 / 21"],
      ["10%", "132 / 22"],
    ],
    mistakes: [
      "Including caps in exposed body height.",
      "Counting buried rows twice.",
      "Using shipping dimensions instead of installed coverage.",
    ],
    sources: [
      {
        title: "Allan Block — residential retaining walls, estimating guide",
        url: "https://www.allanblock.com/literature/PDF/AB_Residential_Retaining_Walls.pdf#page=32",
      },
    ],
  },
};
export const tradeCalculators = [income, dilution, hp, seer, wall];
