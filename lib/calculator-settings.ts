import type { Field } from "./calculators";
import { extras, extraById } from "./extras";
type Settings = {
  advanced: string[];
  secondary: string;
  scope: string;
  measure: string;
  estimate?: boolean;
};
export const settings: Record<string, Settings> = {
  drywall: {
    advanced: ["sheetW", "sheetL", "waste", "price"],
    secondary: "Drywall sheets",
    measure:
      "Measure each finished face once. For individual walls, enter the room footprint only when the ceiling is included.",
    scope:
      "Includes one board layer and the entered openings and cutting allowance. Joint compound, fasteners, specialty boards and labor are separate.",
  },
  fence: {
    advanced: [
      "rails",
      "section",
      "postPrice",
      "railPrice",
      "picketPrice",
      "panelPrice",
      "gatePrice",
      "waste",
    ],
    secondary: "Posts",
    measure:
      "Walk each straight boundary in order. Measure gate offsets from that run’s starting post. Use clockwise bearings from north for the plan.",
    scope:
      "Includes entered posts, infill, separately purchased rails and gate assemblies. Spares apply to rails and infill. Footings, fittings and labor are separate. Material takeoff only; structural design and code approval require separate review.",
  },
  tile: {
    advanced: ["box", "waste", "basis", "price"],
    secondary: "Boxes required",
    measure:
      "Measure the surface in the large unit and tile faces in the small unit printed beside each input.",
    scope:
      "Includes tile faces, cutting allowance and the selected purchase basis. Grout joints, adhesives, trim and installation are separate.",
  },
  flooring: {
    advanced: ["waste", "price", "install"],
    secondary: "Boxes required",
    measure:
      "Split L-shaped rooms into rectangles. Read the square-area coverage of an unopened carton from the product label.",
    scope:
      "Includes complete cartons and installation on measured floor area. Subfloor repair, underlay, transitions and disposal are separate.",
  },
  decking: {
    advanced: ["gap", "waste", "price"],
    secondary: "Boards with waste",
    measure:
      "Enter length in the board direction. Use actual face width and the intended gap between neighboring rows.",
    scope:
      "Includes surface boards with each row ordered in full stock lengths. Offcut reuse, framing, stairs, fasteners and structural capacity require separate review.",
  },
  concrete: {
    advanced: ["waste", "basis", "price", "volumePrice"],
    secondary: "Bags required",
    measure:
      "Measure inside formwork. Use diameter across circular sections and thickness or height in the smaller displayed unit.",
    scope:
      "Includes entered pours, repeat counts and volume allowance. Bag orders round up; bulk orders use volume. Reinforcement, pumping, delivery and labor are separate.",
  },
  roofing: {
    advanced: ["waste", "price"],
    secondary: "Bundles with waste",
    measure:
      "Use horizontal footprint dimensions for each pitch section. Enter overhang only where it is absent from the measured footprint.",
    scope:
      "Includes sloped surface and field bundles. Ridge caps, valleys, flashings and underlayment need separate takeoffs. No structural or code assessment.",
  },
  paint: {
    advanced: ["coverage", "price"],
    secondary: "Paint required",
    measure:
      "Measure wall height and perimeter, then deduct unpainted openings. Enter the product’s coverage for one coat.",
    scope:
      "Includes wall finish paint at the entered coverage and coats. Primer, ceilings, container rounding and application labor are separate.",
  },
  carpet: {
    advanced: ["waste", "price", "install"],
    secondary: "Roll material with waste",
    measure:
      "Measure the room in two perpendicular directions. Check the stock roll width and whether pile direction allows rotation.",
    scope:
      "Includes the smaller of two rectangular roll layouts, waste and measured-area installation. Pattern repeats, stairs, seams and padding need a separate layout.",
  },
  "material-cost": {
    advanced: ["shipping", "tax"],
    secondary: "Materials subtotal",
    measure:
      "Enter a separate line for each supplier unit. Keep the measured quantity and unit price on the same basis.",
    scope:
      "Includes item-level waste, material tax and freight entered once. Quantities can be fractional. Labor and tax on freight are separate.",
  },
  markup: {
    advanced: ["mode", "selling"],
    secondary: "Gross profit",
    measure:
      "Enter one cost basis. Choose the known selling price for reverse calculations, or enter a markup on cost.",
    scope:
      "Includes gross profit and gross margin for entered costs. Unentered overhead, tax and delivery charges are separate.",
  },
  "profit-margin": {
    advanced: ["margin"],
    secondary: "Profit margin",
    measure:
      "Match revenue and costs to the same project or accounting period.",
    scope:
      "Shows realized gross profit and the price required for a target gross margin. Net income, financing costs and tax are separate.",
  },
  "labor-cost": {
    advanced: ["overtime", "multiplier", "employer", "benefits", "overhead"],
    secondary: "Effective hourly cost",
    measure:
      "Enter regular and overtime hours per worker for the same pay period. Enter benefits and overhead once for the whole team.",
    scope:
      "Includes gross wages, entered employer charges, benefits and overhead. Carried material costs apply only when transferring. Local payroll obligations must be determined separately.",
  },
  "hourly-rate": {
    advanced: ["util"],
    secondary: "Weekly revenue target",
    measure:
      "Estimate the weeks and hours actually available. Billable utilization is the fraction of working time that customers can be charged.",
    scope:
      "Includes the income goal and listed annual expenses. Taxes, collection losses and unlisted profit reserves are separate.",
  },
  "freelance-rate": {
    advanced: ["vacation", "tax", "profit", "day"],
    secondary: "Daily rate",
    measure:
      "Use weekly billable hours after administrative time. Enter vacation separately as weeks away per year.",
    scope:
      "Includes operating expenses and the entered reserves as shares of revenue. This is a planning estimate; it does not determine tax liability.",
  },
  "project-cost": {
    advanced: ["overhead", "contingency", "markup"],
    secondary: "Estimated profit",
    measure:
      "Use matching cost estimates for the same project scope. Enter subcontractor quotes once to avoid overlapping labor and materials.",
    scope:
      "Includes five direct cost categories, overhead, contingency and markup. Estimated gross profit assumes the full cost allowance is consumed. Sales tax and financing are separate.",
  },
};
for (const x of extras) settings[x.id] = x.settings;
const help: Record<string, string> = {
  length: "Measure along the first side or run using the indicated unit.",
  width: "Measure perpendicular to length, edge to edge.",
  height: "Measure vertically from the base to the intended top.",
  waste:
    "Allowance for cuts or spare stock, entered as a percentage of the base quantity.",
  price: "Use the supplier price for one unit on the selected purchase basis.",
  install: "Rate per unit of measured floor area.",
  coverage: "Use the coverage printed on the selected product.",
  bearing: "0° = north, 90° = east, 180° = south, 270° = west.",
  end: "Choose closure only for a connected chain returning to its first post.",
  shared:
    "Reuse the previous end post for a connected corner. Start a new chain for a separate boundary.",
  run: "One-based straight run number for this gate.",
  at: "Distance along the selected run to the near edge of the gate.",
  spacing: "Maximum spacing between adjacent fence posts.",
  section:
    "Longest usable panel or rail span. The smaller of this and post spacing controls bays.",
  picket: "Actual face width of one picket.",
  gap: "Clear spacing between adjacent pieces.",
  rails: "Set zero when rails are already included in the panel price.",
  yield: "Mixed concrete volume produced by one bag, from its datasheet.",
  pitch:
    "Enter the rise for 12 horizontal units. A 6:12 pitch has a rise of 6.",
  overhang: "Extra horizontal projection added on each side of this footprint.",
  coats: "Number of complete coats on each painted face.",
  tax: "Enter your project-specific percentage.",
  markup: "Percentage added to cost, calculated on the cost base.",
  margin: "Target share of the selling price retained as gross profit.",
  util: "Percent of scheduled time that can be billed to customers.",
  unit: "Match this unit to the supplier’s quoted price.",
  overhead: "Include only the overhead allocated to the period or job shown.",
  benefits: "One dollar amount for the entire crew for this period.",
  qty: "Number of identical sections, openings or material units.",
  box: "Use the count or coverage indicated on the packaging.",
  selling: "Price paid by the customer for the cost basis entered.",
};
export function guidance(id: string, f: Field) {
  const own = extraById[id]?.help[f.key];
  if (own) return own;
  if (id === "freelance-rate" && f.key === "tax")
    return "Share of annual revenue you choose to reserve for tax.";
  if (id === "fence" && f.key === "waste")
    return "Spare stock applies to rails and infill. Posts and gates retain their installed counts.";
  return (
    help[f.key] ||
    (f.choices
      ? "Choose the option matching this job."
      : f.text
        ? "Use a short identifying description."
        : f.label.includes("price") || f.label.includes("Price")
          ? "Enter the quoted price for one component."
          : f.dim
            ? "Enter the measured " +
              f.label.toLowerCase() +
              " using the unit shown."
            : "Enter " +
              f.label.toLowerCase() +
              " for the job or period being priced.")
  );
}
