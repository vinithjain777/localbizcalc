import type { FormulaGuide } from "./types";
import { constructionMethods } from "../construction-methods";
import { extraById } from "../extras";

type Draft = {
  slug: string; calc: string; intro: string; example: string;
  uses: [string, string]; errors: [string, string]; faq: [string, string][]; related: string;
};
const drafts: Draft[] = [
  {
    slug: "deck-board-count", calc: "decking", related: "material-cost",
    intro: "Count rows across the deck from the board face width plus gap. Then count stock lengths along each row, apply the cutting allowance and round the purchase count upward.",
    example: "A 12 ft by 10 ft deck with 5.5 in board faces and 0.125 in gaps needs ceil((120 + 0.125) ÷ 5.625) = 22 rows. Using one 12 ft board per row and 10% allowance gives ceil(22 × 1.10) = 25 boards.",
    uses: ["Order surface boards for a simple rectangular deck.", "Compare stock lengths and spacing before purchase."],
    errors: ["Using nominal board width instead of actual face width.", "Rounding down after adding cutting allowance."],
    faq: [["Are joists included?", "No. This count covers the surface-board layout only."], ["Can offcuts reduce the order?", "Possibly. A detailed cut plan can reuse some offcuts; this formula uses a conservative row count."]],
  },
  {
    slug: "fence-post-count", calc: "fence", related: "concrete",
    intro: "Divide each straight run by its maximum post spacing to find bays, then count bay boundaries. At a shared corner, the adjoining runs use the same physical post instead of counting it twice.",
    example: "One 48 ft straight run at a maximum 8 ft spacing has ceil(48 ÷ 8) = 6 bays and 7 posts, including both ends. A connected second run shares the first run's corner post.",
    uses: ["Plan post quantities for connected straight runs.", "Check how a gate or shared corner affects the count."],
    errors: ["Adding both adjacent run end posts at a shared corner.", "Treating a gate opening as a normal panel bay."],
    faq: [["Does every run need two new end posts?", "No. A run may start at a post already counted at the preceding corner."], ["Does this approve post size or footing design?", "No. It is a material count, not a structural or code approval."]],
  },
  {
    slug: "flooring-waste", calc: "flooring", related: "tile",
    intro: "Add all measured room areas, apply a cutting allowance, then divide the adjusted area by coverage per carton. Round whole cartons up because a partial carton may not be purchasable.",
    example: "Rooms of 120 ft² and 80 ft² total 200 ft². With 10% waste the order area is 220 ft². At 20 ft² per box, buy ceil(220 ÷ 20) = 11 boxes.",
    uses: ["Estimate cartons for several rooms using one product.", "Compare how a higher cutting allowance changes the order."],
    errors: ["Applying waste after rounding cartons, then rounding again.", "Mixing products with different carton coverage in one calculation."],
    faq: [["Does waste apply to installation labor?", "The flooring material allowance and installation labor basis are separate in the calculator."], ["Can I buy partial boxes?", "The formula assumes whole purchasable cartons."]],
  },
  {
    slug: "paint-coverage", calc: "paint", related: "drywall",
    intro: "Deduct openings from measured wall area, multiply by the number of coats and divide by the coverage stated for the paint. The result is liquid volume before container-size rounding.",
    example: "A net paintable area of 400 ft² with two coats requires 800 ft² of coverage. At 350 ft² per US gallon, volume is 800 ÷ 350 ≈ 2.286 US gallons before choosing container sizes.",
    uses: ["Estimate paint volume for a measured wall area.", "See how an extra coat affects the quantity needed."],
    errors: ["Forgetting to multiply by the number of coats.", "Treating label coverage as guaranteed on a rough or porous surface."],
    faq: [["Is primer included?", "No. Calculate primer separately using its own coverage and coat count."], ["Why is the volume fractional?", "It is theoretical liquid demand; purchase containers must be chosen separately."]],
  },
  {
    slug: "paver-quantity", calc: "paver", related: "sand",
    intro: "Each paver occupies its face dimensions plus the selected joint gap. Divide the total paved area by that coverage, apply a cut allowance and round the purchased piece count up.",
    example: "A 100 ft² patio with 12 in by 12 in pavers, no joint gap and 10% spare allowance needs ceil(100 ÷ 1 × 1.10) = 110 pavers. Base and bedding layers are separate quantities.",
    uses: ["Count pavers for a simple patio footprint.", "Explore the effect of joint width and edge cutting."],
    errors: ["Using a paver's face size without including the planned joint.", "Assuming all cut fragments can be reused on another edge."],
    faq: [["Does the count include base gravel?", "The paver count is separate; the calculator also estimates base and bedding volumes."], ["Can irregular pieces alter the count?", "Yes. Curves and patterns may require a higher cutting allowance."]],
  },
  {
    slug: "roof-area", calc: "roofing", related: "roof-pitch",
    intro: "A pitched roof surface is longer than its horizontal plan. Multiply the adjusted horizontal footprint by the pitch multiplier obtained from rise divided by run, then price covering separately.",
    example: "A 1,000 ft² horizontal roof footprint at 6:12 pitch has a multiplier sqrt(1 + (6 ÷ 12)²) ≈ 1.118034. Sloped area is about 1,118.03 ft² before shingle waste or bundle rounding.",
    uses: ["Convert a measured roof footprint into sloped surface area.", "Compare roof area at different pitches with the same plan size."],
    errors: ["Applying the pitch factor to an area already measured on the slope.", "Ignoring overhangs or separate roof planes in the footprint."],
    faq: [["Is a roofing square 100 ft²?", "Yes, for the US roofing quantity convention; check product packaging separately."], ["Does this determine structural capacity?", "No. It estimates surface and material quantities only."]],
  },
  {
    slug: "roof-pitch", calc: "roof-pitch", related: "roofing",
    intro: "Pitch is rise divided by horizontal run. Use that ratio for percent slope, the arctangent for angle and the Pythagorean relationship for slope length.",
    example: "A roof rising 6 in over 12 in horizontal run has a 6:12 pitch and 50% slope. Its angle is arctan(6 ÷ 12) ≈ 26.565° and its slope factor is sqrt(1 + 0.5²) ≈ 1.118034.",
    uses: ["Translate a measured rise and run into pitch and angle.", "Determine the geometric area multiplier for a roof plane."],
    errors: ["Using sloped rafter length instead of horizontal run.", "Treating a 6:12 pitch as a 6° angle."],
    faq: [["Is 6:12 a 50% slope?", "Yes. Six units of rise per twelve horizontal units is 0.5, or 50%."], ["Does the ratio depend on inches?", "No. Rise and run only need to use the same length unit."]],
  },
  {
    slug: "tile-quantity", calc: "tile", related: "flooring",
    intro: "Divide net tiled area by one tile's face area, apply the chosen allowance for cuts and breakage, then round pieces and cartons according to the product packaging.",
    example: "A 100 ft² surface with 12 in by 12 in tile has 100 one-square-foot tile areas. Ten percent waste raises the piece requirement to 110; if a box holds 10 tiles, buy 11 boxes.",
    uses: ["Estimate tile pieces and whole boxes for a measured surface.", "Compare large and small tiles by coverage per piece."],
    errors: ["Using nominal tile dimensions that differ from the actual product face size.", "Forgetting that patterned layouts can raise cutting waste."],
    faq: [["Does grout spacing change this estimate?", "The calculator's face-area method does not credit grout area; adjust the allowance or use a detailed layout."], ["Can I mix tile sizes?", "Calculate each product separately and combine the purchase list."]],
  },
  {
    slug: "concrete-volume", calc: "concrete", related: "concrete-slab",
    intro: "Multiply plan area by depth in a consistent length unit. Sum individual pours, convert cubic feet to cubic yards by dividing by 27, then add any selected ordering allowance.",
    example: "A 10 ft by 10 ft slab at 6 in depth has 10 × 10 × 0.5 = 50 ft³ of concrete before waste. That is 50 ÷ 27 ≈ 1.852 yd³, before any order increment or delivery minimum.",
    uses: ["Estimate bulk concrete for simple slabs and combined pours.", "Compare bag yield with a computed pour volume."],
    errors: ["Multiplying feet by inches without converting depth.", "Adding waste twice when a supplier quote already includes an allowance."],
    faq: [["Is 1 cubic yard 27 cubic feet?", "Yes, exactly for international feet and yards."], ["Does the volume approve a slab design?", "No. Structural thickness and reinforcement require separate design decisions."]],
  },
  {
    slug: "board-foot", calc: "board-foot", related: "linear-feet",
    intro: "A board foot is a volume of 144 cubic inches. Multiply thickness in inches, width in inches and length in feet, then divide by 12 to express that volume in board feet.",
    example: "One board that is 2 in thick, 6 in wide and 8 ft long contains 2 × 6 × 8 ÷ 12 = 8 board feet. Use actual dimensions when the transaction is priced on actual volume.",
    uses: ["Estimate lumber volume from board dimensions.", "Convert a lumber takeoff into a board-foot purchase quantity."],
    errors: ["Using nominal dimensions without checking the pricing basis.", "Dividing by 144 while the length is still entered in feet."],
    faq: [["Is a board foot a length?", "No. It is a volume unit equal to 144 cubic inches."], ["Can I add different boards?", "Yes. Calculate each board's volume and add the board-foot totals."]],
  },
];

export const formulas: FormulaGuide[] = drafts.map((d) => {
  const method = constructionMethods[d.calc] || extraById[d.calc]?.method;
  if (!method) throw Error("Missing formula source for " + d.calc);
  const name = d.slug.split("-").map((p) => p[0].toUpperCase() + p.slice(1)).join(" ") + " Formula";
  return {
    id: d.slug + "-formula", name, group: "Construction",
    keyword: name.toLowerCase(),
    description: `Explain the ${d.slug.replaceAll("-", " ")} calculation and its measurement units.`,
    snippet: `Learn the ${d.slug.replaceAll("-", " ")} formula with variable definitions, checked arithmetic, use cases and common measurement errors.`,
    related: [d.calc + "-calculator", d.related + "-calculator"],
    intro: d.intro, equations: method.equations,
    variables: method.variables.map(([symbol, meaning]) => [symbol, meaning, ""]),
    example: d.example, applications: d.uses, mistakes: d.errors,
    faq: d.faq, sources: method.sources,
  };
});

