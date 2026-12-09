import { count, g, n, pct, pos, select } from "../../calc-fields";
import type { Ctx } from "../../calc-ctx";
import type { ExtraCalc } from "../types";
import { tex } from "../shared";

export const covers: Record<string, string> = {};

const labelMode = "Units per bag";
const jointsMode = "Solid masonry joints";
function mortarDemand(c: Ctx) {
  if (c.v.mode === labelMode) return { baseBags: c.num("units") / c.num("yield"), volume: null };
  const l = c.us("unitLength"), h = c.us("unitHeight");
  const bed = c.us("bed"), head = c.us("head");
  const jointVolume = (l * bed + h * head + bed * head) * c.us("depth") / 1728;
  const volume = c.num("units") * jointVolume;
  return { baseBags: volume / c.us("volumeYield"), volume };
}
const mortar: ExtraCalc = {
  id: "mortar", name: "Mortar Calculator", category: "construction-calculators", group: "Concrete & masonry", keyword: "mortar calculator",
  description: "Estimate bags from masonry unit count and product yield or from full-depth solid masonry joints.",
  snippet: "Estimate mortar bags and material cost for brick or block. Use the product’s units per bag or calculate full-depth joints for solid masonry.",
  related: ["brick", "concrete-block", "masonry-estimate-template"],
  spec: { fields: [
    select("mode", "Estimate method", [labelMode, jointsMode]), count("units", "Units to lay", 200), pos("yield", "Masonry units per bag", 37),
    pos("unitLength", "Actual unit face length", 7.625, "small"), pos("unitHeight", "Actual unit face height", 2.25, "small"), pos("depth", "Mortar joint depth", 3.625, "small"),
    pos("bed", "Bed joint height", 0.375, "small"), pos("head", "Head joint width", 0.375, "small"), pos("volumeYield", "Mixed mortar yield per bag", 0.6, "volume"),
    pct("waste", "Waste allowance (%)", 10), n("price", "Price per mortar bag ($)", 12),
  ] },
  visible: (key, v) => key === "yield" ? v.mode === labelMode : ["unitLength", "unitHeight", "depth", "bed", "head", "volumeYield"].includes(key) ? v.mode === jointsMode : true,
  help: { mode: "Use a manufacturer’s coverage for your units where available. Use joint geometry for solid, full-depth joints only.", units: "Number of installed units in the wall.", yield: "Number of units one bag lays under the stated conditions. Enter the figure for your product and unit type.", unitLength: "Actual unit face length before adding a joint.", unitHeight: "Actual unit face height before adding a joint.", depth: "Depth of full bedding through the wall.", bed: "Thickness of the horizontal bed joint.", head: "Width of the vertical end joint.", volumeYield: "Mixed mortar volume yielded by one bag, from its product data.", waste: "Additional mortar for spillage and preparation losses.", price: "Use the actual price per bag." },
  settings: { advanced: ["waste", "price"], secondary: "Bags before allowance", measure: "Get the installed unit count and check product coverage or measure the solid unit and full-depth joint geometry.", scope: "Includes bedding mortar bags and estimated cost. Grout, repointing, joints in hollow units measured with the full-depth option and mix selection are outside this estimate." },
  compute: (c) => {
    const { baseBags, volume } = mortarDemand(c);
    const bags = c.ceil(baseBags * c.up);
    c.main("Mortar bags to purchase", bags, "bags");
    c.line("Bags before allowance", baseBags, "bags");
    if (volume !== null) c.line("Joint volume before allowance", c.out("volume", volume), c.unit("volume"));
    c.detail("Mortar mix", bags, "bag", c.num("price"));
    c.total("Estimated mortar cost", bags * c.num("price"));
    c.step(volume === null ? "Divide the units to lay by the product’s units-per-bag coverage." : "Multiply one unit’s head and bed joint volume by the installed unit count, then divide by mixed yield per bag.");
    c.step(`Allow ${c.num("waste")}% extra, then round up to ${bags} bags.`);
  },
  diagram: (c) => {
    const { baseBags } = mortarDemand(c);
    return { kind: "bars", title: "Mortar before allowance and after packaging", description: "Compare estimated bag equivalents with whole bags ordered.", caption: "The order includes the entered allowance and whole-bag rounding.", labels: ["Base bags", "Order"], ratios: [baseBags, c.ceil(baseBags * c.up)] };
  },
  guide: {
    formula: "Divide installed units by product coverage, or divide estimated full-depth mortar volume by mixed yield. Apply the waste allowance and round up.",
    example: "For 200 bricks at 37 bricks per bag, start with 5.4054 bag equivalents. With 10% extra, order 6 bags. At $12 per bag the order costs $72.",
    steps: ["Count the installed masonry units.", "Choose label coverage or full-depth joint geometry.", "Enter allowance and bag price, then review the whole order."],
    limits: "Full-depth geometry assumes one repeating rectangular module per solid unit. For hollow units and face-shell bedding, enter product coverage under comparable conditions.",
    faq: [["Can I use the same yield for bricks and blocks?", "Use the yield for the actual unit type, dimensions and joint method."], ["How does this treat the edges?", "The solid-unit model averages one head and one bed joint per module. Boundary and bond variations can change the takeoff."]],
  },
  method: {
    equations: [["Volume per solid unit", tex`V_u=[(l+j_h)(h+j_b)-lh]d`], ["Bag equivalents and order", tex`B_0=Q/y\ \text{or}\ QV_u/v,\quad B=\lceil B_0(1+w)\rceil`]],
    variables: [["l,h,d", "Actual unit face length, face height and joint depth."], [tex`j_h,j_b`, "Head-joint width and bed-joint height."], ["Q", "Installed unit count."], ["y,v", "Units-per-bag coverage and mixed volume per bag, respectively."], ["w", "Waste fraction."], [tex`B_0,B`, "Bag equivalents and whole bags ordered."]],
    interpretation: "Match the selected method to the published yield. Actual mixed volume and units per bag represent different product measurements.",
    referenceTitle: "Example orders with 37 bricks per bag and 10% extra", referenceHeaders: ["Installed bricks", "Whole bags"],
    referenceRows: [["37", "2"], ["100", "3"], ["200", "6"]],
    mistakes: ["Using full-depth joint geometry for face-shell bedding.", "Entering dry bag mass in a mixed-volume field.", "Using a coverage from a different joint size or unit style."],
    sources: [{ title: "QUIKRETE Mortar Mix technical data and yield", url: "https://www.quikrete.com/pdfs/data_sheet-mortar%20mix%201102.pdf" }, { title: "CMHA estimating concrete masonry materials", url: "https://www.cmha.org/resource/tek-04-02a/" }],
  },
};

const strip = "Strip or rectangular pad";
const round = "Round pier";
const taper = "Tapered rectangular pad";
function footingVolume(c: Ctx) {
  return c.sum(c.rows.footings, (row) => {
    const u = (key: string) => c.rowUs("footings", row, key);
    const h = u("height");
    if (row.shape === round) return Math.PI * (u("diameter") / 2) ** 2 * h * +row.qty;
    const l = u("length"), w = u("width");
    if (row.shape === strip) return l * w * h * +row.qty;
    const topL = u("topLength"), topW = u("topWidth");
    const midArea = ((l + topL) / 2) * ((w + topW) / 2);
    return h * (l * w + 4 * midArea + topL * topW) * +row.qty / 6;
  });
}
const footing: ExtraCalc = {
  id: "concrete-footing", name: "Concrete Footing Calculator", category: "construction-calculators", group: "Concrete & masonry", keyword: "concrete footing calculator",
  description: "Take off concrete volume for plan-specified strips, pads, round piers and tapered pads.",
  snippet: "Add concrete volumes for strip footings, rectangular pads, round piers and tapered pads. See bag quantities and purchase cost from specified dimensions.",
  related: ["concrete", "rebar", "concrete-weight", "concrete-estimate-template"],
  spec: { fields: [pos("bag", "Mixed concrete yield per bag", 0.6, "volume"), n("price", "Price per bag ($)", 6), pct("waste", "Waste allowance (%)", 10)], groups: [
    g("footings", "Footing group", [
      select("shape", "Footing shape", [strip, round, taper]), pos("length", "Bottom length", 12, "length"), pos("width", "Bottom width", 2, "length"),
      pos("topLength", "Top length", 1, "length"), pos("topWidth", "Top width", 1, "length"), pos("diameter", "Pier diameter", 1.5, "length"),
      pos("height", "Concrete thickness or height", 0.75, "length"), count("qty", "Identical footings", 1),
    ]),
  ] },
  visible: (key, row) => {
    if (!row.shape) return true;
    if (key === "diameter") return row.shape === round;
    if (key === "length" || key === "width") return row.shape !== round;
    if (key === "topLength" || key === "topWidth") return row.shape === taper;
    return true;
  },
  help: { bag: "Use the mixed volume yielded by one bag of the selected mix.", price: "Price of one bag.", waste: "Allow for expected overpour and handling loss.", shape: "Choose the shape specified on the drawing.", length: "Length of the bottom rectangle.", width: "Width of the bottom rectangle.", topLength: "Length of the top face with edges parallel to the bottom.", topWidth: "Width of the top face with edges parallel to the bottom.", diameter: "Diameter of the circular concrete section.", height: "Vertical distance between bottom and top of the poured concrete.", qty: "Count only identical, nonoverlapping solids here." },
  settings: { advanced: ["waste", "price"], secondary: "Bags to purchase", measure: "Take the concrete dimensions from the plan and split intersections or stepped areas into nonoverlapping groups.", scope: "Concrete quantities only, based on supplied dimensions. Soil bearing, frost depth, reinforcement, structural sizing and code compliance require qualified review." },
  compute: (c) => {
    const raw = footingVolume(c);
    const adjusted = raw * c.up;
    const bags = c.ceil(adjusted / c.us("bag"));
    c.main("Concrete with allowance", c.out("yard", adjusted / 27), c.unit("yard"));
    c.line("Concrete before allowance", c.out("volume", raw), c.unit("volume"));
    c.line("Bags to purchase", bags, "bags");
    c.detail("Concrete mix", bags, "bag", c.num("price"));
    c.total("Estimated concrete cost", bags * c.num("price"));
    c.step(`Add the volumes for each group to get ${c.f(c.out("volume", raw))} ${c.unit("volume")} before waste.`);
    c.step(`Apply ${c.num("waste")}% extra and divide by the mix yield. Round up to ${bags} bags.`);
  },
  diagram: (c) => {
    const volume = footingVolume(c);
    return { kind: "bars", title: "Footing concrete volume", description: "Compare design volume and order volume including allowance.", caption: "Bars use the same volume scale.", labels: ["Before allowance", "With allowance"], ratios: [volume, volume * c.up] };
  },
  guide: {
    formula: "Multiply the cross-sectional area of a constant section by height. For a tapered pad, use the area at the bottom, midpoint and top with the prismoidal formula.",
    example: "A strip 12 ft long, 2 ft wide and 0.75 ft deep takes 18 ft³. With 10% extra, order 19.8 ft³. At 0.6 ft³ per bag, 33 bags are needed.",
    steps: ["Enter all plan-specified footing groups.", "Check that concrete at junctions is counted once.", "Choose a mix yield and compare volume and whole bags."],
    limits: "Tapered sides change linearly between parallel rectangular faces. Stepped and irregular profiles must be split into appropriate solids.",
    faq: [["Should I include the slab above the footing?", "Measure separately and count shared volume once."], ["Can this determine the required footing width?", "Enter the width specified by the project’s qualified designer. This tool estimates concrete quantity from those dimensions."]],
  },
  method: {
    equations: [["Constant sections", tex`V_r=LWh,\quad V_c=\pi D^2 h/4`], ["Tapered pad and bag order", tex`V_t=h(A_b+4A_m+A_t)/6,\quad B=\lceil \sum_i Q_i V_i(1+w)/y\rceil`]],
    variables: [["L,W,h,D", "Length, width, concrete height and pier diameter."], [tex`A_b,A_m,A_t`, "Bottom, midpoint and top areas. Midpoint dimensions are averages of the respective face dimensions."], [tex`Q_i,V_i`, "Identical count and volume of one shape in group i."], ["w,y", "Waste fraction and mixed volume per bag."], ["B", "Whole bags to order."]],
    interpretation: "Order volume includes the allowance. The whole bag count uses the selected bag yield, which may differ by mix and bag size.",
    referenceTitle: "Example rectangular strips before allowance", referenceHeaders: ["Dimensions", "Concrete"],
    referenceRows: [["12 × 2 × 0.75 ft", "18 ft³"], ["10 × 2 × 1 ft", "20 ft³"], ["18 × 2 × 0.75 ft", "27 ft³"]],
    mistakes: ["Using excavation depth rather than concrete thickness.", "Double-counting intersections.", "Using the average of top and bottom areas as the full taper model."],
    sources: [{ title: "QUIKRETE Concrete Mix technical data and yield", url: "https://www.quikrete.com/pdfs/spec_data-concretemix.pdf" }],
  },
};
export const calcs = [mortar, footing];
