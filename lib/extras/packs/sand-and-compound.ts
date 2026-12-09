import { count, n, pct, pos, select } from "../../calc-fields";
import type { Ctx } from "../../calc-ctx";
import type { ExtraCalc } from "../types";
import { tex } from "../shared";

export const covers: Record<string, string> = {};

const both = "Bedding and joints";
const beddingOnly = "Bedding only";
const jointsOnly = "Joints only";
function sandQuantities(c: Ctx) {
  const area = c.us("area");
  const bedding = c.v.mode === jointsOnly ? 0 : area * c.us("depth") / 12;
  return {
    bedding,
    beddingBags: bedding > 0 ? c.ceil(bedding * c.up / c.us("bagVolume")) : 0,
    jointBags: c.v.mode === beddingOnly ? 0 : c.ceil(area * c.up / c.us("jointCoverage")),
  };
}
const paverSand: ExtraCalc = {
  id: "paver-sand", name: "Paver Sand Calculator", category: "construction-calculators", group: "Landscaping & earthworks", keyword: "paver sand calculator",
  description: "Estimate bedding sand volume, joint sand bags and their separate material costs.",
  snippet: "Estimate paver bedding sand from area and screeded layer depth. Calculate joint sand bags separately using the coverage of your selected product.",
  related: ["paver", "paver-quantity-formula", "landscaping-estimate-template"],
  spec: { fields: [
    select("mode", "Sand to estimate", [both, beddingOnly, jointsOnly]), pos("area", "Paved plan area", 240, "area"), pos("depth", "Screeded bedding depth", 1, "depth"),
    pos("bagVolume", "Bedding sand volume per bag", 0.5, "volume"), pos("jointCoverage", "Joint sand coverage per bag", 60, "area"),
    pct("waste", "Extra allowance (%)", 10), n("beddingPrice", "Bedding sand price per bag ($)", 5), n("jointPrice", "Joint sand price per bag ($)", 26),
  ] },
  visible: (key, v) => {
    if (["depth", "bagVolume", "beddingPrice"].includes(key)) return v.mode !== jointsOnly;
    if (["jointCoverage", "jointPrice"].includes(key)) return v.mode !== beddingOnly;
    return true;
  },
  help: { mode: "Choose bedding, joints or both depending on the job.", area: "Total paved footprint, including the joints and excluding unpaved areas.", depth: "Enter the screeded layer thickness specified for the system.", bagVolume: "Volume of bedding material in one bag. Confirm the supplier’s stated volume.", jointCoverage: "Area per bag for your paver dimensions, joint width and fill depth. Use the selected product's coverage.", waste: "Extra allowance applied to each selected material before rounding.", beddingPrice: "Cost per bedding sand bag.", jointPrice: "Cost per joint sand bag." },
  settings: { advanced: ["waste", "beddingPrice", "jointPrice"], secondary: "Total bags to purchase", measure: "Measure the net paved footprint. Check the screeded layer thickness and get joint coverage for the actual paver dimensions.", scope: "Estimates the selected sand products and material cost. Pavers, aggregate base and pavement design are separate." },
  compute: (c) => {
    const { bedding, beddingBags, jointBags } = sandQuantities(c);
    c.main("Total bags to purchase", beddingBags + jointBags, "bags");
    if (beddingBags) {
      c.line("Bedding sand before allowance", c.out("volume", bedding), c.unit("volume"));
      c.line("Bedding sand with allowance", c.out("yard", bedding * c.up / 27), c.unit("yard"));
      c.line("Bedding sand bags", beddingBags, "bags");
      c.detail("Bedding sand", beddingBags, "bag", c.num("beddingPrice"));
    }
    if (jointBags) {
      c.line("Joint sand bags", jointBags, "bags");
      c.detail("Joint sand", jointBags, "bag", c.num("jointPrice"));
    }
    const beddingCost = beddingBags ? beddingBags * c.num("beddingPrice") : 0;
    const jointCost = jointBags ? jointBags * c.num("jointPrice") : 0;
    c.total("Estimated sand cost", beddingCost + jointCost);
    c.step("Convert the selected bedding depth or joint coverage into a base requirement for the entered area.");
    c.step(`Apply ${c.num("waste")}% extra and round each selected material separately: ${beddingBags} bedding bags and ${jointBags} joint bags.`);
  },
  diagram: (c) => {
    const { beddingBags, jointBags } = sandQuantities(c);
    return { kind: "bars", title: "Sand purchase breakdown", description: "Bag counts for the selected bedding and joint products.", caption: "Bag counts are shown. Package volume can differ between products.", labels: ["Bedding", "Joints"], ratios: [beddingBags, jointBags] };
  },
  guide: {
    formula: "Multiply paved area by screeded bedding depth and divide by bag volume. Divide the same area by the joint product's coverage per bag. Apply allowance separately and round up.",
    example: "For 240 ft² at a 1 in depth, 20 ft³ of bedding becomes 22 ft³ with 10% extra, or 44 half-cubic-foot bags. At 60 ft² per joint bag, 264 ft² with allowance needs 5 bags.",
    steps: ["Set the sand estimate mode and enter the paved area.", "Enter the bedding depth and package size or the joint product coverage.", "Review the separate order quantities and prices."],
    limits: "Coverage depends on joint width, paver size and fill depth. Bedding volume represents the entered layer as screeded.",
    faq: [["Can I use the same bags for both materials?", "Check the paving system specification and confirm the product is suitable for the intended layer or joints."], ["Can I buy the bedding in bulk?", "Use the bedding volume with allowance when asking for a bulk quote."]],
  },
  method: {
    equations: [["Bedding sand", tex`V=Ad,\quad B_s=\lceil V(1+w)/v\rceil`], ["Joint sand", tex`B_j=\lceil A(1+w)/a\rceil`]],
    variables: [["A,d", "Paved area and screeded bedding depth in compatible units."], ["V,v", "Base bedding volume and volume per bag."], ["a", "Joint product coverage as area per bag."], ["w", "Extra allowance as a fraction."], [tex`B_s,B_j`, "Whole bag counts for the selected materials."]],
    interpretation: "Bedding is ordered by volume and joint sand by product coverage. Compare the bag counts with bulk options and the manufacturer's current coverage.",
    referenceTitle: "Bedding at 1 inch depth before allowance", referenceHeaders: ["Paved area", "Bedding volume"],
    referenceRows: [["120 ft²", "10 ft³"], ["240 ft²", "20 ft³"], ["360 ft²", "30 ft³"]],
    mistakes: ["Including aggregate base in bedding depth.", "Using joint coverage from a different product or depth.", "Counting only the visible paver faces and excluding the joints from the footprint."],
    sources: [{ title: "CMHA construction of interlocking concrete pavements", url: "https://www.cmha.org/resource/pav-tec-002/" }],
  },
};

const panels = "Panel area and product coverage";
const passes = "Measured joint length and passes";
function mudVolume(c: Ctx) {
  if (c.v.mode === panels) return c.us("area") / c.us("coverage");
  return c.us("seam") * c.num("coats") * c.us("sampleVolume") / c.us("sampleLength");
}
const mud: ExtraCalc = {
  id: "drywall-mud", name: "Drywall Mud Calculator", category: "construction-calculators", group: "Framing, drywall & lumber", keyword: "drywall mud calculator",
  description: "Estimate ready-mixed joint compound from product coverage or measured joint application.",
  snippet: "Estimate ready-mixed drywall joint compound in gallons or liters using panel-area coverage or measured joint length and coats. See pails and cost.",
  related: ["drywall", "paint", "drywall-estimate-template"],
  spec: { fields: [
    select("mode", "Estimate method", [panels, passes]), pos("area", "Gypsum panel area", 1000, "area"), pos("coverage", "Panel area covered per gallon or liter", 1000 / 9.4, "coverage"),
    pos("seam", "Total joint length", 300, "length"), count("coats", "Planned coats", 3), pos("sampleLength", "Sample joint length", 50, "length"), pos("sampleVolume", "Average compound per sample coat", 0.5, "liquid"),
    pos("pail", "Compound per pail", 4.5, "liquid"), pct("waste", "Waste allowance (%)", 10), n("price", "Price per pail ($)", 22),
  ] },
  visible: (key, v) => {
    if (["area", "coverage"].includes(key)) return v.mode === panels;
    if (["seam", "coats", "sampleLength", "sampleVolume"].includes(key)) return v.mode === passes;
    return true;
  },
  help: { mode: "Use published coverage for standard finishing or estimate joint-only volumes from a representative application sample.", area: "Measure gypsum panel face area receiving joint finishing.", coverage: "Divide the area on the product sheet by the volume stated, in the displayed units.", seam: "Add the lengths of comparable joints that receive this coat schedule.", coats: "Number of coats planned on these joints. Use average compound consumption per coat for the sample.", sampleLength: "Length finished in the sample. Use joints representative of the job.", sampleVolume: "Average volume used for one coat over the entered sample length.", pail: "Net ready-mix volume in a purchased pail.", waste: "Additional compound for sanding-related rework, mixing and handling loss.", price: "Price of one pail." },
  settings: { advanced: ["waste", "price"], secondary: "Pails to purchase", measure: "Use either the finishing coverage printed on the product sheet or a measured sample covering the planned joint schedule.", scope: "Ready-mix joint finishing and pail cost. Separate skim coating, tape, beads and labor require their own estimates." },
  compute: (c) => {
    const base = mudVolume(c);
    const volume = base * c.up;
    const pails = c.ceil(volume / c.us("pail"));
    c.main("Compound with allowance", c.out("liquid", volume), c.unit("liquid"));
    c.line("Compound before allowance", c.out("liquid", base), c.unit("liquid"));
    c.line("Pails to purchase", pails, "pails");
    c.detail("Ready-mixed joint compound", pails, "pail", c.num("price"));
    c.total("Estimated compound cost", pails * c.num("price"));
    c.step(c.v.mode === panels ? "Divide the panel face area by the product coverage per unit of compound." : "Multiply the joint length by the coat count and apply the average sample volume per unit length per coat.");
    c.step(`Add ${c.num("waste")}% and divide by pail volume to order ${pails} whole pails.`);
  },
  diagram: (c) => {
    const base = mudVolume(c);
    return { kind: "bars", title: "Compound used and purchased", description: "Compare calculated mix volume with the volume in full pails.", caption: "Bars use the same volume unit.", labels: ["With allowance", "Pail volume"], ratios: [base * c.up, c.ceil(base * c.up / c.us("pail")) * c.us("pail")] };
  },
  guide: {
    formula: "Divide panel area by published area per unit volume. For sampled joints, multiply joint length and pass count by average sample volume per joint length per pass. Add allowance and round up pails.",
    example: "At 9.4 gal per 1,000 ft² of panels, a 1,000 ft² project needs 9.4 gal. With 10% extra, plan 10.34 gal. For 4.5 gal pails, order three.",
    steps: ["Choose the product coverage or joint sample method.", "Enter your measured area or joints and the applicable coverage.", "Check the compound volume, pails and cost."],
    limits: "Joint type and coat thickness affect usage. The sample method assumes all entered joints have similar application rates. Calculate unusual joints and skim coating separately.",
    faq: [["Do I multiply the published panel-area coverage by the coat count?", "Use the product sheet’s stated coverage for its intended finishing schedule. The coat multiplier applies only to the separately measured joint sample."], ["What if each coat uses a different amount?", "Measure your sample through the full planned schedule and enter its average volume per coat."]],
  },
  method: {
    equations: [["Product coverage and joint sample", tex`V_0=A/c\ \text{or}\ Lnv_s/L_s`], ["Volume and pail order", tex`V=V_0(1+w),\quad P=\lceil V/v_p\rceil`]],
    variables: [["A,c", "Panel area and published area covered per gallon or liter."], ["L,n", "Joint length and coat count."], [tex`v_s,L_s`, "Average sample volume per coat and sample length."], ["w", "Waste fraction."], [tex`V_0,V,v_p`, "Base compound, adjusted compound and volume per pail."], ["P", "Whole pails to order."]],
    interpretation: "Compare the adjusted volume with purchased pail volume. For a different finishing specification, use a separately measured rate.",
    referenceTitle: "Example coverage at 9.4 US gal per 1,000 ft²", referenceHeaders: ["Panel area", "Volume before allowance"],
    referenceRows: [["250 ft²", "2.35 gal"], ["500 ft²", "4.70 gal"], ["1,000 ft²", "9.40 gal"]],
    mistakes: ["Entering total area per pail into an area-per-gallon field.", "Multiplying area-based coverage by the joint coat count.", "Using sample consumption from an unrepresentative joint type."],
    sources: [{ title: "USG Sheetrock Lightweight All Purpose Joint Compound coverage", url: "https://www.usg.com/content/dam/USG/pdpmovedocuments/sheetrock-lightweight-all-purpose-joint-compound-J1832.pdf#page=2" }],
  },
};
export const calcs = [paverSand, mud];
