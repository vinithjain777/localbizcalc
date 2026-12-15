import { count, n, pos, pct, type Field } from "../../calc-fields";
import type { Ctx } from "../../calc-ctx";
import type { ExtraCalc } from "../types";

export const covers: Record<string, string> = {};
type Entry = {
  id: string; description: string; secondary: string; fields: Field[];
  faq: [string, string][];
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
    snippet: e.description,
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
      faq: e.faq,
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
    id: "service-pricing", description: "Price a service from work hours, loaded hourly cost, materials, overhead and a target gross margin.", secondary: "Estimated service cost",
    faq: [
      ["How do I price a service for a 20% margin?","Divide the complete service cost by 0.8. A $400 cost requires a $500 selling price to leave $100 of gross profit."],
      ["Where should I include overhead?","Enter the share of overhead assigned to this job. Exclude any overhead already built into your hourly rate."],
    ],
    fields: [pos("hours", "Service hours", 4), pos("rate", "Loaded cost per hour ($)", 30), n("materials", "Materials and supplies ($)", 20), n("overhead", "Allocated overhead ($)", 10), n("margin", "Target gross margin (%)", 25, undefined, 0, 99.99)],
    help: { hours: "Total productive labor hours for this service, including all workers.", rate: "Your cost per productive labor hour, including employee burden if applicable.", materials: "Consumables and materials directly attributable to the service.", overhead: "Allocated indirect cost not already included in your hourly rate.", margin: "Desired gross profit as a percentage of the selling price, below 100%." },
    related: ["labor-burden", "markup", "profit-margin"],
    formula: "Service cost equals hours times loaded hourly cost plus materials and allocated overhead. Divide cost by one minus the target margin fraction to find the selling price.",
    equations: [["Service cost", String.raw`C=hr+M+O`], ["Price and gross profit", String.raw`P=\frac{C}{1-g/100},\quad G=P-C`]],
    variables: [["h", "Productive labor hours."], ["r", "Loaded labor cost in dollars per hour."], ["M", "Materials in dollars."], ["O", "Allocated overhead in dollars."], ["C", "Total entered cost in dollars."], ["g", "Target gross margin percentage, below 100."], ["P", "Calculated selling price in dollars."], ["G", "Gross profit in dollars before excluded costs."]],
    example: "Four hours at $30 plus $20 materials and $10 overhead costs $150. At a 25% target margin, $150 / 0.75 = $200, leaving $50 gross profit.",
    limits: "Estimate uses only entered costs and a target margin on selling price. It excludes sales tax, income taxes, payment fees and costs not entered; it does not set market prices.",
    interpretation: "The price covers entered costs and the selected gross margin. Compare it against market conditions and the scope of the job.",
    mistakes: ["Applying margin as a markup on cost rather than a share of price.", "Counting overhead in both the hourly cost and the separate overhead field."],
    examples: [["$150 cost at 25% margin", "$200 price"], ["$150 cost at 0% margin", "$150 price"]], source: ["U.S. Small Business Administration: contribution margin", "https://legacy.sba.gov/business-guide/plan-your-business/calculate-your-startup-costs/break-even-point"],
    bars: (c) => { const labor=c.num("hours")*c.num("rate"), cost=labor+c.num("materials")+c.num("overhead"), price=cost/(1-c.num("margin")/100); return { labels: ["Labor", "Materials", "Overhead", "Gross profit"], ratios: [labor,c.num("materials"),c.num("overhead"),price-cost] }; },
    compute: (c) => { const labor=c.num("hours")*c.num("rate"), cost=labor+c.num("materials")+c.num("overhead"), price=cost/(1-c.num("margin")/100); c.money("Labor cost",labor);c.money("Materials",c.num("materials"));c.money("Allocated overhead",c.num("overhead"));c.money("Estimated service cost",cost);c.money("Gross profit",price-cost);c.total("Suggested service price",price);c.step(`${c.f(c.num("hours"))} hours × ${c.f(c.num("rate"))} plus ${c.f(c.num("materials"))} and ${c.f(c.num("overhead"))} = ${c.f(cost)}; divide by ${c.f(1-c.num("margin")/100)} = ${c.f(price)}.`); },
  }),
  define({
    id: "commercial-cleaning-bid", description: "Estimate a recurring commercial cleaning bid from area, productivity, labor cost and target margin.", secondary: "Cost per visit",
    faq: [
      ["How do I estimate cleaning labor hours?","Divide cleanable floor area by the area one worker cleans per hour. At 2,000 square feet per labor hour, 6,000 square feet requires three labor hours."],
      ["How do I turn a weekly schedule into monthly visits?","Count scheduled visits in the billing month. For a level monthly budget, three visits a week over 52 weeks average 13 visits a month."],
    ],
    fields: [pos("area", "Cleanable area", 10000, "area"), pos("productivity", "Area cleaned per labor hour", 2500, "area"), pos("rate", "Loaded labor cost per hour ($)", 25), count("visits", "Visits per month", 12), n("supplies", "Supplies and travel per visit ($)", 20), n("overhead", "Allocated overhead per visit ($)", 10), n("margin", "Target gross margin (%)", 20, undefined, 0, 99.99)],
    help: { area: "Area actually cleaned on each visit, excluding areas outside the scope.", productivity: "Area one worker can clean in one labor hour at this scope; use the same area unit as the area field.", rate: "Loaded employer labor cost for one worker-hour, including payroll burden if applicable.", visits: "Whole cleaning visits per month at the same scope.", supplies: "Consumables, transport and other direct costs for one visit.", overhead: "Indirect costs allocated to each visit and not already included in hourly cost.", margin: "Desired gross profit as a percentage of selling price, below 100%." },
    related: ["cleaning-cost", "labor-burden", "cost-per-square-foot"],
    formula: "Divide cleanable area by area cleaned per labor hour. Multiply the labor hours by loaded cost, add per-visit supplies and overhead, then divide by one minus the margin fraction. Multiply by monthly visits.",
    equations: [["Hours and cost per visit", String.raw`h=A/q,\quad C=hr+S+O`], ["Bid", String.raw`P_v=\frac{C}{1-g/100},\quad P_m=nP_v`]],
    variables: [["A", "Cleanable area per visit in ft² or m²."], ["q", "Area cleaned per labor hour in matching area units."], ["h", "Labor hours per visit."], ["r", "Loaded labor cost per hour in dollars."], ["S,O", "Supplies and allocated overhead per visit in dollars."], ["C", "Estimated cost per visit in dollars."], ["g", "Target margin percentage below 100."], ["P_v,P_m", "Bid per visit and monthly bid in dollars."], ["n", "Visits per month."]],
    example: "10,000 ft² at 2,500 ft² per labor hour takes four hours. At $25 per hour plus $20 supplies and $10 overhead, cost is $130 per visit. A 20% margin gives $162.50 per visit, or $1,950 for 12 visits.",
    limits: "Productivity is an input, not a standard rate. Frequency, restrooms, specialty cleaning, equipment, travel, taxes and contract conditions can change the bid; include applicable costs explicitly.",
    interpretation: "The monthly amount assumes identical visits and excludes costs and taxes not entered. Validate productivity with a site walkthrough.",
    mistakes: ["Using square meters for area with a square-foot productivity rate.", "Confusing elapsed crew time with total labor hours."],
    examples: [["10,000 ft²; 2,500 ft²/hour", "4 labor hours per visit"], ["$130 cost; 20% margin; 12 visits", "$1,950 monthly"]], source: ["U.S. Small Business Administration: contribution margin", "https://legacy.sba.gov/business-guide/plan-your-business/calculate-your-startup-costs/break-even-point"],
    bars: (c) => { const labor=c.us("area")/c.us("productivity")*c.num("rate");return { labels: ["Labor", "Supplies", "Overhead"], ratios: [labor,c.num("supplies"),c.num("overhead")] }; },
    compute: (c) => { const hours=c.us("area")/c.us("productivity"), labor=hours*c.num("rate"), cost=labor+c.num("supplies")+c.num("overhead"), visit=cost/(1-c.num("margin")/100), monthly=visit*c.num("visits"); c.line("Labor hours per visit",hours,"hours");c.money("Labor cost per visit",labor);c.money("Supplies and travel per visit",c.num("supplies"));c.money("Allocated overhead per visit",c.num("overhead"));c.money("Cost per visit",cost);c.money("Bid per visit",visit);c.money("Gross profit per visit",visit-cost);c.total("Monthly bid",monthly);c.step(`${c.f(c.num("area"))} ÷ ${c.f(c.num("productivity"))} = ${c.f(hours)} labor hours; cost ${c.f(cost)} ÷ ${c.f(1-c.num("margin")/100)} = ${c.f(visit)} per visit; × ${c.num("visits")} = ${c.f(monthly)} per month.`); },
  }),
  define({
    id: "labor-burden", description: "Calculate employer labor burden from payroll, employer taxes, insurance and benefits for one period.", secondary: "Burden rate",
    faq: [
      ["What is the base for labor burden?","Divide added employer costs by wages for the same period. A $2,000 burden on $10,000 of wages is 20%."],
      ["Why use productive hours?","Dividing total employer cost by hours available for project work spreads paid nonproductive time across the hours that earn revenue."],
    ],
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
    id: "cleaning-cost", description: "Estimate repeated cleaning visits using floor area, a unit rate and per-visit extras.", secondary: "Cost per visit",
    faq: [
      ["Which square footage should I enter?","Measure the spaces covered by this visit. Exclude rooms that fall outside the cleaning agreement."],
      ["How do I include a one-time supply purchase?","The calculator repeats supplies and travel for each visit. Add a one-time purchase separately to the full period total."],
    ],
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
    id: "employee-cost", description: "Estimate annual employer compensation from scheduled hours, wages, entered burden and benefits.", secondary: "Annual base wages",
    faq: [
      ["How do I enter a part-time schedule?","Use average paid hours per week and the number of paid weeks in the year. At 20 hours for 48 weeks, base wages cover 960 hours."],
      ["Should fixed benefits be part of the burden percentage?","Enter a fixed annual benefit once. If the percentage already includes that benefit, leave it out of the separate benefit amount."],
    ],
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
    id: "job-costing", description: "Compare a job cost budget with actual materials, labor, equipment and subcontract spending.", secondary: "Budget less actual",
    faq: [
      ["What does a negative budget variance mean?","Actual costs exceed the budget. A $5,000 budget and $5,300 actual cost produce a variance of −$300, or −6%."],
      ["Which budget should I compare with actual costs?","Use the cost budget for the same work and time period. Include approved changes on both sides of the comparison."],
    ],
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
    id: "overhead", description: "Allocate annual indirect operating expenses across planned billable hours.", secondary: "Annual indirect overhead",
    faq: [
      ["Why does overhead per hour increase when billable hours fall?","The same annual expenses are divided among fewer hours. Halving billable hours doubles the overhead each hour must recover."],
      ["How do I allocate overhead to one job?","Multiply overhead per billable hour by the billable hours on the job. At $15 per hour, an eight-hour job absorbs $120."],
    ],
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
    id: "overtime", description: "Estimate gross straight-time and overtime pay using an entered hourly rate and multiplier.", secondary: "Overtime pay",
    faq: [
      ["What does a 1.5 multiplier mean?","Each entered overtime hour pays 1.5 times the base rate. At $20 per hour, five overtime hours add $150 to gross pay."],
      ["Should regular hours include overtime hours?","Enter each hour once. For 40 regular hours and five overtime hours, enter 40 and five in the separate fields."],
    ],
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
