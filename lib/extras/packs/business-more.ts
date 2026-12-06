import { count, n, pos, pct, type Field } from "../../calc-fields";
import type { Ctx } from "../../calc-ctx";
import type { ExtraCalc } from "../types";

export const covers: Record<string, string> = {};
type Entry = {
  id: string; description: string; secondary: string; fields: Field[];
  help: Record<string, string>; related: string[]; formula: string;
  equations: [string, string][]; variables: [string, string][];
  example: string; limits: string; interpretation: string;
  mistakes: string[]; examples: [string, string][];
  source: [string, string]; compute: (c: Ctx) => void;
  bars: (c: Ctx) => { labels: string[]; ratios: number[] };
};
function define(e: Entry): ExtraCalc {
  const name = e.id.split("-").map((s) => s[0].toUpperCase() + s.slice(1)).join(" ") + " Calculator";
  return {
    id: e.id, name, category: "business-calculators", group: "Business & estimating",
    keyword: name.toLowerCase(), description: e.description,
    snippet: `${e.description} Review the formula, worked example and itemized results.`,
    related: e.related, spec: { fields: e.fields, tip: e.formula }, help: e.help,
    settings: {
      advanced: e.fields.slice(2).map((f) => f.key), secondary: e.secondary,
      measure: "Enter values for the same job or accounting period. Use rates from your own records.",
      scope: e.limits, estimate: false,
    },
    compute: (c) => { e.compute(c); c.step(e.formula); },
    diagram: (c) => ({
      kind: "bars", title: `${name} comparison`,
      description: "Bars respond to the entered amounts.",
      caption: "Exact amounts appear in the results below.", ...e.bars(c),
    }),
    guide: {
      formula: e.formula, example: e.example,
      steps: ["Enter the primary amount or rate.", "Add the remaining costs, quantities or hours for the same scope.", "Review the itemized result and assumptions."],
      limits: e.limits,
      faq: [["Does this provide local prices or tax rates?", "No. Enter rates from your own records."], ["Are intermediate amounts rounded?", "No. Only displayed values are rounded for readability."]],
    },
    method: {
      equations: e.equations, variables: e.variables, interpretation: e.interpretation,
      referenceTitle: "Example calculations", referenceHeaders: ["Inputs", "Result"],
      referenceRows: [...e.examples, ["Worked example", e.example]],
      mistakes: [...e.mistakes, "Combining costs from different jobs or periods."],
      sources: [{ title: e.source[0], url: e.source[1] }],
    },
  };
}
const sba: [string, string] = ["U.S. SBA business planning and costs", "https://www.sba.gov/counseling/plan-your-business/"];
export const calcs: ExtraCalc[] = [
  define({
    id: "labor-burden", description: "Calculate employer labor burden from payroll, employer taxes, insurance and benefits for one period.", secondary: "Burden rate",
    fields: [pos("wages", "Gross wages for period ($)", 50000), n("taxes", "Employer payroll taxes ($)", 4000), n("insurance", "Workers compensation and insurance ($)", 2500), n("benefits", "Additional benefits ($)", 3500), n("other", "Other employer labor costs ($)", 0), pos("hours", "Productive hours in period", 1800)],
    help: { wages: "Gross wages for this period, including paid leave already in payroll. Use the same period for every cost.", taxes: "Employer-paid payroll taxes for the period, excluding employee withholding.", insurance: "Employer-paid workers compensation and employment insurance not included elsewhere.", benefits: "Employer-paid benefits beyond gross wages and the other categories.", other: "Other employer labor costs not included in wages or the categories above.", hours: "Productive hours used to spread total labor cost; paid hours may be higher." },
    related: ["labor-cost", "employee-cost", "hourly-rate"],
    formula: "Add employer taxes, insurance, benefits and other costs for burden. Divide burden by gross wages for the burden rate; add wages and divide by productive hours for cost per productive hour.",
    equations: [["Employer burden", String.raw`B=T+I+E+O`], ["Burden rate and loaded cost", String.raw`r=100B/W,\quad C=W+B,\quad H=C/h`]],
    variables: [["W", "Gross wages for the selected period in dollars."], ["T", "Employer-paid payroll taxes in dollars."], ["I", "Insurance and workers compensation in dollars."], ["E", "Other employer-paid benefits in dollars."], ["O", "Other employer labor costs in dollars."], ["B", "Total additional employer burden in dollars."], ["r", "Burden as a percentage of gross wages."], ["C", "Wages plus employer burden in dollars."], ["h", "Productive hours in the same period."], ["H", "Loaded cost per productive hour in dollars."]],
    example: "$50,000 wages plus $4,000 taxes, $2,500 insurance and $3,500 benefits gives $10,000 burden, a 20% burden rate and $60,000 total. Across 1,800 productive hours that is $33.33 per hour.",
    limits: "Enter actual employer costs for one period. Overtime, paid leave, caps, tax rules and benefits depend on circumstances and are not calculated automatically. Excludes business overhead and profit.",
    interpretation: "The burden rate uses wages as its denominator; cost per productive hour uses the entered productive hours. This differs from benefits as a share of total compensation.",
    mistakes: ["Counting paid leave a second time when it is already included in gross wages.", "Confusing employer contributions with amounts withheld from employee wages.", "Using a percentage of total compensation as if it were a percentage of wages."],
    examples: [["$50,000 wages; $10,000 burden", "20%; $60,000 loaded cost"], ["$40,000 wages; $0 burden", "0%; $40,000 loaded cost"]],
    source: ["U.S. Bureau of Labor Statistics: employer compensation concepts", "https://www.bls.gov/opub/hom/ecec/concepts.htm"],
    bars: (c) => ({ labels: ["Gross wages", "Employer burden"], ratios: [c.num("wages"), c.num("taxes") + c.num("insurance") + c.num("benefits") + c.num("other")] }),
    compute: (c) => { const w=c.num("wages"), b=c.num("taxes")+c.num("insurance")+c.num("benefits")+c.num("other"), loaded=w+b; c.money("Gross wages",w); c.money("Employer taxes",c.num("taxes")); c.money("Insurance",c.num("insurance")); c.money("Benefits",c.num("benefits")); c.money("Other employer costs",c.num("other")); c.money("Total employer burden",b); c.line("Burden rate",100*b/w,"%"); c.main("Cost per productive hour",loaded/c.num("hours"),"$/hour"); c.money("Total loaded labor cost",loaded); c.step(`${c.f(c.num("taxes"))} + ${c.f(c.num("insurance"))} + ${c.f(c.num("benefits"))} + ${c.f(c.num("other"))} = ${c.f(b)} burden; ${c.f(b)} ÷ ${c.f(w)} × 100 = ${c.f(100*b/w)}%. Loaded cost ${c.f(loaded)} ÷ ${c.f(c.num("hours"))} productive hours = ${c.f(loaded/c.num("hours"))} per hour.`); },
  }),
  define({
    id: "cleaning-cost", description: "Estimate repeated cleaning visits using floor area, a unit rate and per-visit extras.", secondary: "Total for all visits",
    fields: [pos("area", "Floor area", 1200, "area"), pos("rate", "Cleaning rate per area", 0.12, "areaPrice"), count("visits", "Visits", 3), n("supplies", "Supplies per visit ($)", 15), n("travel", "Travel per visit ($)", 20)],
    help: { area: "Floor area serviced on each visit; exclude inaccessible space.", rate: "Your charge per square foot or square meter; use matching area units.", visits: "Whole visits at the same scope.", supplies: "Consumables cost for one visit.", travel: "Travel cost for one visit." },
    related: ["cost-per-square-foot", "labor-cost", "project-cost"],
    formula: "Area times unit rate plus supplies and travel gives one visit; multiply by visits.",
    equations: [["Cost per visit", String.raw`C_v=Ar+S+T`], ["Total", String.raw`C=VC_v`]],
    variables: [["C_v", "Cost per visit in dollars."], ["C", "Total cost in dollars."], ["V", "Whole visits."], ["A", "Area per visit in ft^2 or m^2."], ["r", "Dollars per matching area unit."], ["S", "Supplies per visit in dollars."], ["T", "Travel per visit in dollars."]],
    example: "1,200 ft^2 at $0.12/ft^2 plus $15 supplies and $20 travel costs $179 per visit; three visits cost $537.",
    limits: "Deep cleaning, equipment rental, taxes and unusually soiled areas require separate allowances. Enter your own local rate.",
    interpretation: "The total is for identical visits at the entered scope.",
    mistakes: ["Using the full property area when only part is cleaned.", "Forgetting to multiply extras by the visit count."],
    examples: [["1,200 ft^2 at $0.12 plus $35 extras; one visit", "$179"], ["Same scope; three visits", "$537"]], source: sba,
    bars: (c) => ({ labels: ["Area service", "Supplies", "Travel"], ratios: [c.us("area") * c.us("rate"), c.num("supplies"), c.num("travel")] }),
    compute: (c) => { const base = c.us("area") * c.us("rate"), extras = c.num("supplies") + c.num("travel"), visits = c.num("visits"); c.money("Area service per visit", base); c.money("Supplies per visit", c.num("supplies")); c.money("Travel per visit", c.num("travel")); c.money("Cost per visit", base + extras); c.total("Total for all visits", (base + extras) * visits); c.step(`${c.f(c.num("area"))} ${c.unit("area")} x ${c.f(c.num("rate"))} ${c.unit("areaPrice")} = ${c.f(base)}; (${c.f(base)} + ${c.f(extras)}) x ${visits} = ${c.f((base + extras) * visits)}.`); },
  }),
  define({
    id: "employee-cost", description: "Estimate annual employer compensation from scheduled hours, wages, entered burden and benefits.", secondary: "Annual employer cost",
    fields: [pos("wage", "Hourly wage ($)", 25), pos("hours", "Paid hours per week", 40), count("weeks", "Paid weeks per year", 52), pct("burden", "Additional wage burden (%)", 18, 500), n("benefits", "Other annual benefits ($)", 6000)],
    help: { wage: "Base wage before employer costs.", hours: "Paid weekly hours; count paid leave only once.", weeks: "Paid weeks in the estimate year.", burden: "Employer tax, insurance and wage-linked benefits percentage from your records.", benefits: "Other annual benefits not included in burden." },
    related: ["labor-cost", "hourly-rate", "overhead"],
    formula: "Multiply hourly wage by paid hours and weeks; add the entered percentage burden and fixed benefits.",
    equations: [["Base wages", String.raw`W=rhw`], ["Annual employer cost", String.raw`C=W(1+b/100)+B`]],
    variables: [["W", "Annual base wages in dollars."], ["r", "Hourly wage in dollars."], ["h", "Paid hours per week."], ["w", "Paid weeks per year."], ["b", "Entered burden percentage."], ["B", "Other annual benefits in dollars."], ["C", "Annual employer cost in dollars."]],
    example: "$25/hour for 40 hours over 52 weeks gives $52,000 wages; 18% burden is $9,360, plus $6,000 benefits gives $67,360.",
    limits: "Arithmetic cost estimate, not payroll advice. Overtime, varying wages and jurisdiction-specific tax rules are excluded.",
    interpretation: "The annual total includes only the entered wage-linked and fixed benefit costs; billable hours may differ from paid hours.",
    mistakes: ["Double-counting benefits in burden and fixed benefits.", "Treating paid hours as billable hours."],
    examples: [["$25 x 40 hours x 52 weeks; 18% plus $6,000", "$67,360"], ["$20 x 40 hours x 50 weeks; no extras", "$40,000"]],
    source: ["BLS employer costs for employee compensation", "https://www.bls.gov/ecec/factsheets.htm"],
    bars: (c) => { const w = c.num("wage") * c.num("hours") * c.num("weeks"); return { labels: ["Base wages", "Wage burden", "Other benefits"], ratios: [w, w * c.num("burden") / 100, c.num("benefits")] }; },
    compute: (c) => { const w = c.num("wage") * c.num("hours") * c.num("weeks"), b = w * c.num("burden") / 100, benefits = c.num("benefits"); c.money("Annual base wages", w); c.money("Additional wage burden", b); c.money("Other annual benefits", benefits); c.total("Annual employer cost", w + b + benefits); c.step(`${c.f(c.num("wage"))} x ${c.f(c.num("hours"))} x ${c.f(c.num("weeks"))} = ${c.f(w)}; add ${c.f(b)} burden and ${c.f(benefits)} benefits.`); },
  }),
  define({
    id: "job-costing", description: "Compare a job cost budget with actual materials, labor, equipment and subcontract spending.", secondary: "Total actual job cost",
    fields: [pos("budget", "Approved cost budget ($)", 10000), n("materials", "Actual materials ($)", 3500), n("labor", "Actual labor ($)", 4000), n("equipment", "Actual equipment ($)", 700), n("subcontract", "Actual subcontractors ($)", 1200)],
    help: { budget: "Approved job cost budget, not selling price.", materials: "Actual invoiced material and freight cost.", labor: "Actual payroll and burden allocated to this job.", equipment: "Actual equipment rental or allocation.", subcontract: "Actual subcontractor charges." },
    related: ["project-cost", "material-cost", "gross-profit"],
    formula: "Sum actual costs, then subtract that amount from the approved cost budget.",
    equations: [["Actual cost", String.raw`A=M+L+E+S`], ["Budget variance", String.raw`V=B-A`]],
    variables: [["A", "Total actual cost in dollars."], ["M", "Material cost in dollars."], ["L", "Labor cost in dollars."], ["E", "Equipment cost in dollars."], ["S", "Subcontract cost in dollars."], ["B", "Approved cost budget in dollars."], ["V", "Budget less actual cost; negative means overrun."]],
    example: "$3,500 materials + $4,000 labor + $700 equipment + $1,200 subcontractors = $9,400 actual; a $10,000 budget has $600 remaining.",
    limits: "Only entered actual cost categories count. Revenue, unbilled commitments, taxes and change orders are excluded.",
    interpretation: "A negative variance means actual cost exceeds budget; it does not measure job profit.",
    mistakes: ["Comparing actual cost with selling price rather than cost budget.", "Omitting accrued or subcontract costs already incurred."],
    examples: [["$10,000 budget; $9,400 actual", "$600 under budget"], ["$10,000 budget; $10,800 actual", "$800 over budget"]], source: sba,
    bars: (c) => ({ labels: ["Approved budget", "Actual costs"], ratios: [c.num("budget"), c.num("materials") + c.num("labor") + c.num("equipment") + c.num("subcontract")] }),
    compute: (c) => { const a = c.num("materials") + c.num("labor") + c.num("equipment") + c.num("subcontract"), v = c.num("budget") - a; c.money("Actual materials", c.num("materials")); c.money("Actual labor", c.num("labor")); c.money("Actual equipment", c.num("equipment")); c.money("Actual subcontractors", c.num("subcontract")); c.total("Total actual job cost", a); c.money("Budget less actual", v); c.line("Budget variance", 100 * v / c.num("budget"), "%"); c.step(`${c.f(c.num("materials"))} + ${c.f(c.num("labor"))} + ${c.f(c.num("equipment"))} + ${c.f(c.num("subcontract"))} = ${c.f(a)}; ${c.f(c.num("budget"))} - ${c.f(a)} = ${c.f(v)}.`); },
  }),
  define({
    id: "overhead", description: "Allocate annual indirect operating expenses across planned billable hours.", secondary: "Overhead per billable hour",
    fields: [n("rent", "Annual rent and utilities ($)", 24000), n("insurance", "Annual insurance and admin ($)", 12000), n("other", "Other annual overhead ($)", 6000), pos("hours", "Annual billable hours", 1500)],
    help: { rent: "Annual space and utility costs not billed directly to jobs.", insurance: "Annual insurance and admin costs not billed directly.", other: "Other indirect expenses, excluding direct job labor and materials.", hours: "Realistic annual hours expected to be billed to customers." },
    related: ["hourly-rate", "freelance-rate", "break-even"],
    formula: "Sum annual indirect costs and divide by planned annual billable hours.",
    equations: [["Annual overhead", String.raw`O=R+I+X`], ["Allocated hourly overhead", String.raw`H=\frac{O}{B}`]],
    variables: [["O", "Annual overhead in dollars."], ["R", "Rent and utilities in dollars."], ["I", "Insurance and admin in dollars."], ["X", "Other indirect expense in dollars."], ["B", "Planned billable hours per year."], ["H", "Overhead in dollars per billable hour."]],
    example: "$24,000 rent and utilities + $12,000 insurance and admin + $6,000 other = $42,000; over 1,500 billable hours this is $28/hour.",
    limits: "Simple allocation only. It does not forecast billable hours or replace accounting records.",
    interpretation: "Add allocated overhead to direct cost when setting a target rate; this is not a final selling price.",
    mistakes: ["Dividing by all paid hours when fewer hours are billable.", "Counting direct job expenses again as overhead."],
    examples: [["$42,000 overhead; 1,500 billable hours", "$28/hour"], ["$42,000 overhead; 2,000 billable hours", "$21/hour"]], source: sba,
    bars: (c) => ({ labels: ["Rent and utilities", "Insurance and admin", "Other overhead"], ratios: [c.num("rent"), c.num("insurance"), c.num("other")] }),
    compute: (c) => { const o = c.num("rent") + c.num("insurance") + c.num("other"), h = o / c.num("hours"); c.money("Annual indirect overhead", o); c.main("Overhead per billable hour", h, "$/hour"); c.step(`${c.f(c.num("rent"))} + ${c.f(c.num("insurance"))} + ${c.f(c.num("other"))} = ${c.f(o)}; divide by ${c.f(c.num("hours"))} hours = ${c.f(h)} per hour.`); },
  }),
  define({
    id: "overtime", description: "Estimate gross straight-time and overtime pay using an entered hourly rate and multiplier.", secondary: "Gross pay",
    fields: [pos("rate", "Regular hourly rate ($)", 25), n("regular", "Regular hours", 40), n("overtime", "Overtime hours", 5), n("multiplier", "Overtime pay multiplier", 1.5, undefined, 1, 5)],
    help: { rate: "Regular hourly rate from payroll records.", regular: "Hours paid at straight time.", overtime: "Hours paid at the entered multiplier.", multiplier: "Overtime rate divided by regular rate, such as 1.5." },
    related: ["labor-cost", "employee-cost", "hourly-rate"],
    formula: "Multiply regular hours by hourly rate and overtime hours by hourly rate times multiplier; add both pay amounts.",
    equations: [["Straight-time pay", String.raw`P_r=rH`], ["Total gross pay", String.raw`P=rH+rmo`]],
    variables: [["P_r", "Straight-time pay in dollars."], ["P", "Gross pay in dollars."], ["r", "Regular hourly rate in dollars."], ["H", "Straight-time hours."], ["m", "Entered overtime multiplier."], ["o", "Overtime hours."]],
    example: "40 regular hours at $25 plus 5 overtime hours at 1.5 times $25 gives $1,000 + $187.50 = $1,187.50 gross pay.",
    limits: "Arithmetic estimate only. Overtime eligibility, regular-rate adjustments, local rules, withholding and employer burden need separate review.",
    interpretation: "Gross pay is before withholding and excludes employer payroll costs.",
    mistakes: ["Applying the overtime multiplier to every hour.", "Assuming a contract rate determines legal regular rate or eligibility."],
    examples: [["40 regular + 5 overtime; $25/hour at 1.5x", "$1,187.50"], ["40 regular + 0 overtime; $25/hour", "$1,000"]],
    source: ["U.S. Department of Labor overtime overview", "https://www.dol.gov/general/topic/workhours/overtime"],
    bars: (c) => ({ labels: ["Straight-time pay", "Overtime pay"], ratios: [c.num("regular") * c.num("rate"), c.num("overtime") * c.num("rate") * c.num("multiplier")] }),
    compute: (c) => { const r = c.num("regular") * c.num("rate"), o = c.num("overtime") * c.num("rate") * c.num("multiplier"); c.money("Straight-time pay", r); c.money("Overtime pay", o); c.total("Gross pay", r + o); c.step(`${c.f(c.num("regular"))} x ${c.f(c.num("rate"))} + ${c.f(c.num("overtime"))} x ${c.f(c.num("rate"))} x ${c.f(c.num("multiplier"))} = ${c.f(r + o)}.`); },
  }),
];
