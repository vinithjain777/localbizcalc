import { count, n, pct, pos, select } from "../../calc-fields";
import type { Ctx } from "../../calc-ctx";
import { rebarSizes, rebarSource } from "../../rebar-sizes";
import type { ExtraCalc } from "../types";
import { tex } from "../shared";

export const covers: Record<string, string> = {};

function brickAreas(c: Ctx) {
  const gross = c.us("length") * c.us("height");
  const net = gross - c.us("openings");
  const module = (c.us("faceLength") + c.us("head")) * (c.us("faceHeight") + c.us("bed")) / 144;
  return { gross, net, module };
}

const brick: ExtraCalc = {
  id: "brick", name: "Brick Calculator", category: "construction-calculators", group: "Concrete & masonry", keyword: "brick calculator",
  description: "Estimate clay bricks and purchase cost from the exposed face, mortar joints and wall area.",
  snippet: "Estimate brick count and material cost from wall area, door and window openings, brick dimensions, mortar joints and a waste allowance.",
  related: ["mortar", "concrete-block", "square-footage", "masonry-estimate-template"],
  spec: { fields: [
    pos("length", "Wall length", 12, "length"), pos("height", "Wall height", 8, "length"), n("openings", "Total opening area", 16, "area"),
    pos("faceLength", "Actual brick face length", 7.625, "small"), pos("faceHeight", "Actual brick face height", 2.25, "small"),
    n("head", "Vertical joint width", 0.375, "depth"), n("bed", "Horizontal joint height", 0.375, "depth"),
    pct("waste", "Waste allowance (%)", 10), n("price", "Price per brick ($)", 0.75),
  ] },
  help: {
    length: "Measure the full wall face horizontally.", height: "Measure the full height of the brickwork.", openings: "Add the areas of the openings that receive no face brick.",
    faceLength: "Measure the exposed brick face horizontally. Use the actual brick length without mortar.", faceHeight: "Measure the actual exposed height of one brick.",
    head: "Width of a vertical mortar joint between neighbouring bricks.", bed: "Height of a horizontal mortar joint between courses.",
    waste: "Add an allowance for cuts, breakage and leftovers.", price: "Enter the supplier’s price per individual brick.",
  },
  settings: { advanced: ["head", "bed", "waste", "price"], secondary: "Net wall area", measure: "Measure one rectangular wall face and add together the areas of its openings.", scope: "Includes face bricks for one layer and their estimated cost. Mortar, labor, ties, corners, returns, delivery and structural design are separate." },
  compute: (c) => {
    const { gross, net, module } = brickAreas(c);
    if (net <= 0) throw Error("Opening area must be smaller than the gross wall area.");
    const base = net / module;
    const order = c.ceil(base * c.up);
    const unit = c.unit("area");
    c.main("Bricks to purchase", order, "bricks");
    c.line("Gross wall area", c.out("area", gross), unit);
    c.line("Net wall area", c.out("area", net), unit);
    c.line("Bricks before allowance", base, "bricks");
    c.line("Bricks including allowance before rounding", base * c.up, "bricks");
    c.detail("Face bricks", order, "brick", c.num("price"));
    c.total("Estimated brick cost", order * c.num("price"));
    c.step(`Subtract the openings to get ${c.f(c.out("area", net))} ${unit} of brickwork.`);
    c.step(`Divide by one brick-and-joint module to get ${c.f(base)} bricks before waste. Add the allowance and round up to ${order} whole bricks.`);
  },
  diagram: (c) => {
    const { gross, net } = brickAreas(c);
    return { kind: "bars", title: "Wall area breakdown", description: "Compare the net face area with the openings.", caption: "Both bars use the same area scale.", labels: ["Brickwork", "Openings"], ratios: [Math.max(0, net), gross - net] };
  },
  guide: {
    formula: "Divide net wall face area by the exposed brick face plus one head joint and one bed joint. Apply waste and round up.",
    example: "A 12 × 8 ft wall minus 16 ft² of openings has 80 ft² of brickwork. An 8 × 2⅝ in brick-and-joint module covers 21 in². With 10% waste, order 604 bricks, costing $453 at $0.75 each.",
    steps: ["Measure gross wall area and the openings.", "Check the actual brick face and specified joint sizes.", "Review the waste, whole-brick count and cost."],
    limits: "This area method averages cuts across the wall. Detailed bond layouts, returns and multiple wythes require separate takeoffs.",
    faq: [["Do I enter the nominal brick size?", "Use actual face dimensions. The calculator adds the mortar joints to get the module."], ["Does this estimate the mortar?", "The joints affect the count. Calculate mortar separately for the bond, unit type and laying method."]],
  },
  method: {
    equations: [["Brick-and-joint module", tex`A_b=(l+j_v)(h+j_h)`], ["Whole bricks and cost", tex`N=\lceil(A_g-A_o)(1+w)/A_b\rceil,\quad C=Np`]],
    variables: [["l,h", "Actual brick face length and height."], [tex`j_v,j_h`, "Vertical and horizontal mortar joint sizes in the same length unit."], [tex`A_g,A_o,A_b`, "Gross wall, opening and module areas expressed in matching units."], ["w", "Waste allowance as a fraction."], ["N", "Whole bricks to purchase."], ["p,C", "Price per brick and total brick cost."]],
    interpretation: "Larger joints increase the area covered by each module. Use the planned joint dimensions and check the count against the actual layout.",
    referenceTitle: "Brick-and-joint coverage before waste", referenceHeaders: ["Module dimensions", "Bricks per square foot"],
    referenceRows: [["8 × 2⅝ in", "6.86"], ["8 × 2¼ in", "8.00"], ["8 × 3 in", "6.00"]],
    mistakes: ["Adding joints to an already nominal size.", "Leaving openings in the net face.", "Reading the estimate as a brick-by-brick bond layout."],
    sources: [{ title: "Brick Industry Association Technical Note 10 on brick masonry quantities", url: "https://www.gobrick.com/resources/technical-notes/post/10-dimensioning-and-estimating-brick-masonry" }],
  },
};

function barCuts(c: Ctx) {
  const stock = c.us("stock");
  const cut = c.us("cut");
  const ratio = stock / cut;
  return { stock, cut, perBar: Math.floor(ratio + 4 * Number.EPSILON * Math.max(1, ratio)) };
}
const rebar: ExtraCalc = {
  id: "rebar", name: "Rebar Calculator", category: "construction-calculators", group: "Concrete & masonry", keyword: "rebar calculator",
  description: "Estimate stock bars, cut quantities, weights and costs from a specified rebar schedule.",
  snippet: "Calculate rebar weight, full stock bars and purchase cost for identical straight cuts from a bar schedule. Includes spare cuts and unused length.",
  related: ["rebar-size-chart", "steel-weight", "concrete-slab", "concrete-estimate-template"],
  spec: { fields: [select("size", "US bar size", ["#4", ...rebarSizes.filter(([size]) => size !== "#4").map(([size]) => size)]), count("qty", "Required identical cuts", 24), pos("cut", "Scheduled cut length", 6, "length"), pos("stock", "Stock bar length", 20, "length"), pct("waste", "Spare cut allowance (%)", 0), n("price", "Price per stock bar ($)", 10)] },
  help: { size: "Choose the US bar number specified in your approved bar schedule.", qty: "Count identical scheduled pieces of this size and length.", cut: "Enter the scheduled total length of one straight piece.", stock: "Enter one supplier stock bar’s length available for cutting. Adjust for trims and cutting loss as needed.", waste: "Add an optional percentage of spare identical cuts.", price: "Enter the price of a full stock bar." },
  settings: { advanced: ["waste", "price"], secondary: "Purchased bar weight", measure: "Use the approved bar schedule and supplier stock length. Calculate different cut lengths or sizes separately.", scope: "Estimating straight cuts and nominal weight only. Splices, hooks, bends, placement, reinforcing design and mixed-length nesting require separate review." },
  compute: (c) => {
    const { stock, cut, perBar } = barCuts(c);
    if (perBar < 1) throw Error("Scheduled cut length must fit within one stock bar.");
    const unitWeight = rebarSizes.find(([size]) => size === c.v.size)![2];
    const cuts = c.ceil(c.num("qty") * c.up);
    const bars = c.ceil(cuts / perBar);
    const purchased = bars * stock;
    const unused = Math.max(0, purchased - cuts * cut);
    c.main("Stock bars to purchase", bars, "bars");
    c.line("Cuts including spares", cuts, "cuts");
    c.line("Cuts per stock bar", perBar, "cuts");
    c.line("Purchased bar weight", c.out("weight", purchased * unitWeight), c.unit("weight"));
    c.line("Scheduled cut weight", c.out("weight", c.num("qty") * cut * unitWeight), c.unit("weight"));
    c.line("Unused purchased length", c.out("length", unused), c.unit("length"));
    c.detail(c.v.size + " stock bar", bars, "bar", c.num("price"));
    c.total("Estimated rebar cost", bars * c.num("price"));
    c.step(`Each stock bar fits ${perBar} whole cuts. Plan ${cuts} pieces including the allowance, so ${bars} stock bars are needed.`);
    c.step(`Use the nominal ${c.v.size} bar weight of ${c.f(c.out("weightPerLength", unitWeight))} ${c.unit("weightPerLength")} to estimate purchased and scheduled weight.`);
  },
  diagram: (c) => {
    const { stock, cut, perBar } = barCuts(c);
    const used = Math.min(stock, perBar * cut);
    return { kind: "bars", title: "One full stock bar", description: "Length used by full cuts and remaining length of a fully allocated bar.", caption: "The final bar may have more leftover length. Cutting loss is excluded.", labels: ["Full cuts", "Remainder"], ratios: [used, stock - used] };
  },
  guide: {
    formula: "Round down stock length divided by cut length to get cuts per bar. Round up demand after spares, then round up demand divided by cuts per bar. Use nominal weight per length.",
    example: "Cut 24 pieces at 6 ft from 20 ft #4 bars. Three cuts fit per bar, so buy 8 bars. The 160 ft purchased weighs 106.88 lb at 0.668 lb/ft, and 16 ft is left unused.",
    steps: ["Enter the approved bar size, cut count and cut length.", "Enter supplier stock length and any spare allowance.", "Check the whole-bar order and compare required and purchased weight."],
    limits: "The model packs identical cuts only and excludes saw kerf. Confirm final quantities with the fabricator. A structural professional must verify the rebar schedule.",
    faq: [["Why can leftover length be high?", "A remainder shorter than one cut cannot produce another piece, even when all remainders add up to several full lengths."], ["Can this choose my rebar size or spacing?", "Use the bar size and cut schedule already specified for the project."]],
  },
  method: {
    equations: [["Cuts and bars", tex`k=\lfloor L_s/L_c\rfloor,\quad N=\lceil\lceil Q(1+w)\rceil/k\rceil`], ["Purchased weight", tex`M=N L_s u`]],
    variables: [[tex`L_s,L_c`, "Stock and cut lengths in matching units."], ["k", "Full straight cuts per bar."], ["Q", "Scheduled identical cut count."], ["w", "Spare allowance as a fraction."], ["N", "Whole stock bars to purchase."], ["u", "Nominal bar weight per unit length."], ["M", "Purchased nominal weight."]],
    interpretation: "The purchased weight includes any spares and unused length. The scheduled weight refers only to the required pieces.",
    referenceTitle: "Selected nominal weights", referenceHeaders: ["US size", "Weight per foot"], referenceRows: [["#3", "0.376 lb"], ["#4", "0.668 lb"], ["#5", "1.043 lb"]],
    mistakes: ["Dividing combined cut length by stock length without counting cuts per bar.", "Using physical rib-to-rib diameter to infer the nominal size.", "Ignoring trimming and kerf when cuts barely fit."],
    sources: [rebarSource],
  },
};

export const calcs = [brick, rebar];
