import { count, n, pos, pct, type Field } from "../../calc-fields";
import type { Ctx } from "../../calc-ctx";
import type { ExtraCalc } from "../types";

// Roadmap names this pack merged into another calculator: { "roadmap-id": "covering-id" }.
export const covers: Record<string, string> = {
  "construction-labor-cost": "labor-cost",
  "contractor-hourly-rate": "hourly-rate",
};
type Entry = {
  id: string; description: string; secondary: string; fields: Field[]; help: Record<string, string>;
  faq: [string, string][];
  related: string[]; formula: string; equation: string; variables: [string, string][];
  example: string; limits: string; interpretation: string; mistakes: string[];
  examples: [string, string][]; compute: (c: Ctx) => void;
  visual: (c: Ctx) => { labels: string[]; ratios: number[] };
};
// Subtract and divide in a common decimal scale so a one-cent margin
// cannot introduce a phantom extra sale at an exact break-even point.
function breakEven(c: Ctx) {
  const parts = ["fixed", "price", "variable"].map((key) => {
    const [mantissa, exponent = "0"] = String(c.num(key)).split("e");
    const [whole, fraction = ""] = mantissa.split(".");
    return { digits: BigInt(whole + fraction), places: fraction.length - Number(exponent) };
  });
  const places = Math.max(0, ...parts.map((part) => part.places));
  const [fixed, price, variable] = parts.map(
    (part) => part.digits * 10n ** BigInt(places - part.places),
  );
  const margin = price - variable;
  if (margin <= 0n) throw Error("Price per unit must exceed variable cost per unit.");
  const units = Number((fixed + margin - 1n) / margin);
  if (!Number.isSafeInteger(units)) throw Error("Break-even quantity exceeds the supported range.");
  const contribution = Number(margin) / 10 ** places;
  return { units, contribution, revenue: units * c.num("price") };
}

function define(e: Entry): ExtraCalc {
  const name = e.id.split("-").map((part) => part[0].toUpperCase() + part.slice(1)).join(" ") + " Calculator";
  const specialSource: Record<string, [string, string]> = {
    "break-even": ["Break-even point: contribution and fixed costs", "https://en.wikipedia.org/wiki/Break-even_(economics)"],
    revenue: ["Revenue: definition and use", "https://en.wikipedia.org/wiki/Revenue"],
    "net-profit": ["Net income: definition and equation", "https://en.wikipedia.org/wiki/Net_income"],
    "payback-period": ["Payback period: method and limitations", "https://en.wikipedia.org/wiki/Payback_period"],
    "cleaning-cost": ["Plan your business: fixed and variable costs", "https://www.sba.gov/counseling/plan-your-business/"],
    "employee-cost": ["Employer costs for employee compensation", "https://www.bls.gov/ecec/factsheets.htm"],
    "job-costing": ["Plan your business: costs and expenses", "https://www.sba.gov/counseling/plan-your-business/"],
    overhead: ["Plan your business: fixed costs", "https://www.sba.gov/counseling/plan-your-business/"],
    overtime: ["Overtime pay overview", "https://www.dol.gov/general/topic/workhours/overtime"],
  };
  const [sourceTitle, sourceUrl] = specialSource[e.id] || ["Percentage: definition and calculations", "https://en.wikipedia.org/wiki/Percentage"];
  return {
    id: e.id, name, category: "business-calculators", group: "Business & estimating",
    keyword: name.toLowerCase(), description: e.description,
    snippet: e.description,
    related: e.related, spec: { fields: e.fields, tip: e.formula }, help: e.help,
    settings: {
      advanced: e.fields.slice(2).map((f) => f.key), secondary: e.secondary,
      measure: "Enter values for the same transaction or period. Check rates against your own records.",
      scope: e.limits, estimate: false,
    },
    compute: (c) => { e.compute(c); c.step(e.formula); },
    diagram: (c) => ({
      kind: "bars", title: `${name} comparison`, description: "Scaled comparison of related money amounts.",
      caption: "The result table below gives the calculated amounts.",
      ...e.visual(c),
    }),
    guide: {
      formula: e.formula, example: e.example,
      steps: ["Enter the first amount for the transaction or period.", "Enter the remaining rate or cost inputs.", "Review the breakdown and check the assumptions before using the result."],
      limits: e.limits,
      faq: e.faq,
    },
    method: {
      equations: e.equation.split(",\\quad ").map((part, i) => [i ? "Related result" : "Primary formula", part]), variables: e.variables,
      interpretation: e.interpretation, referenceTitle: "Example calculations",
      referenceHeaders: ["Inputs", "Result"], referenceRows: [...e.examples, ["Worked example", e.example]],
      mistakes: [...e.mistakes, "Using inputs from different transactions or periods."],
      sources: [{ title: sourceTitle, url: sourceUrl }],
    },
  };
}
export const calcs: ExtraCalc[] = [
  define({
    id: "discount", description: "Enter the original price and discount percentage to see how much you save and the sale price before tax.", secondary: "Discount amount",
    faq: [
      ["How do I combine two discounts?","Apply the second discount to the reduced price. Two successive 10% discounts take $100 to $90 and then $81, for a combined 19% discount."],
      ["How do I calculate the cash saving?","Multiply the original price by the discount percentage divided by 100. Subtract that saving from the original price to get the sale price."],
    ],
    fields: [pos("price", "Original price ($)", 100), pct("rate", "Discount (%)", 20)],
    help: { price: "Price before discount, tax and shipping.", rate: "Percentage removed from the original price." },
    related: ["markup", "sales-tax"],
    formula: "Multiply original price by the percentage divided by 100, then subtract the saving.",
    equation: String.raw`D=P\frac{r}{100},\quad S=P-D`,
    variables: [["P", "Original price in dollars."], ["r", "Discount percentage."], ["D", "Saving in dollars."], ["S", "Sale price before tax in dollars."]],
    example: "$100 at 20% off saves $20 and costs $80 before tax.",
    limits: "Applies one percentage discount. Tax, shipping and successive discounts are excluded.",
    interpretation: "The sale price is due before tax, freight or further promotions.",
    mistakes: ["Adding successive discounts instead of applying them one at a time.", "Calculating savings from an already reduced price."],
    examples: [["$100 at 10%", "$90"], ["$100 at 20%", "$80"], ["$100 at 100%", "$0"]],
    visual: (c) => ({ labels: ["Original", "After discount"], ratios: [c.num("price"), c.num("price") * (1 - c.num("rate") / 100)] }),
    compute: (c) => { const p = c.num("price"), d = p * c.num("rate") / 100; c.money("Original price", p); c.money("Discount amount", d); c.total("Sale price before tax", p - d); c.step(`${c.f(p)} × ${c.f(c.num("rate"))}% = ${c.f(d)} saved; ${c.f(p)} − ${c.f(d)} = ${c.f(p - d)}.`); },
  }),
  define({
    id: "sales-tax", description: "Calculate sales tax and the total including tax from a taxable subtotal and your local percentage rate.", secondary: "Calculated sales tax",
    faq: [
      ["Which amount goes in the taxable subtotal?","Enter the portion of the sale subject to the rate you selected, before adding tax. Calculate items with different rates separately."],
      ["How can I check a tax-inclusive price?","Divide the total by one plus the decimal rate. At 8%, a $108 total contains a $100 base and $8 tax."],
    ],
    fields: [pos("subtotal", "Taxable subtotal ($)", 100), pct("rate", "Sales tax rate (%)", 8.5)],
    help: { subtotal: "Only the amount subject to the entered tax rate.", rate: "Combined percentage for this transaction; verify independently." },
    related: ["discount", "material-cost"],
    formula: "Multiply the taxable subtotal by the entered rate divided by 100, then add tax.",
    equation: String.raw`T=B\frac{r}{100},\quad A=B+T`,
    variables: [["B", "Taxable base in dollars."], ["r", "Entered tax percentage."], ["T", "Calculated tax in dollars."], ["A", "Subtotal plus tax in dollars."]],
    example: "$100 at 8.5% tax produces $8.50 tax and a $108.50 total.",
    limits: "Does not determine jurisdiction, exemptions, taxable shipping or invoice rounding rules.",
    interpretation: "The total adds arithmetic tax to the entered taxable base; verify the base and rate before invoicing.",
    mistakes: ["Applying tax to exempt items.", "Using a rate for the wrong location."],
    examples: [["$100 at 0%", "$100.00"], ["$100 at 5%", "$105.00"], ["$100 at 8.5%", "$108.50"]],
    visual: (c) => ({ labels: ["Before tax", "After tax"], ratios: [c.num("subtotal"), c.num("subtotal") * (1 + c.num("rate") / 100)] }),
    compute: (c) => { const b = c.num("subtotal"), t = b * c.num("rate") / 100; c.money("Taxable subtotal", b); c.money("Calculated sales tax", t); c.total("Total including tax", b + t); c.step(`${c.f(b)} × ${c.f(c.num("rate"))}% = ${c.f(t)} tax; total = ${c.f(b + t)}.`); },
  }),
  define({
    id: "commission", description: "Calculate flat sales commission and revenue remaining after commission.", secondary: "Commission",
    faq: [
      ["What counts as eligible sales?","Use the sales amount defined in your commission agreement. Deduct returns or discounts first if the agreement excludes them."],
      ["How do I handle tiered commissions?","For a marginal tier plan, calculate each portion of sales at its own rate and add the commissions."],
    ],
    fields: [pos("sales", "Eligible sales ($)", 1000), pct("rate", "Commission rate (%)", 10)],
    help: { sales: "Sales eligible under your commission agreement.", rate: "Flat commission percentage of eligible sales." },
    related: ["gross-profit", "markup"],
    formula: "Commission is eligible sales multiplied by the commission rate divided by 100.",
    equation: String.raw`C=S\frac{r}{100},\quad R=S-C`,
    variables: [["S", "Eligible sales in dollars."], ["r", "Commission percentage."], ["C", "Commission in dollars."], ["R", "Sales after commission in dollars."]],
    example: "$1,000 of eligible sales at 10% pays $100 commission, leaving $900 before other costs.",
    limits: "One flat rate only. Tiers, returns, caps, payroll deductions and payment timing are excluded.",
    interpretation: "Revenue after commission still has to cover goods and other expenses.",
    mistakes: ["Applying commission to excluded revenue or sales tax.", "Treating revenue after commission as net profit."],
    examples: [["$1,000 at 5%", "$50 commission"], ["$1,000 at 10%", "$100 commission"]],
    visual: (c) => ({ labels: ["Eligible sales", "After commission"], ratios: [c.num("sales"), c.num("sales") * (1 - c.num("rate") / 100)] }),
    compute: (c) => { const s = c.num("sales"), v = s * c.num("rate") / 100; c.money("Eligible sales", s); c.money("Commission", v); c.total("Revenue after commission", s - v); c.step(`${c.f(s)} × ${c.f(c.num("rate"))}% = ${c.f(v)} commission.`); },
  }),
  define({
    id: "deposit", description: "Split a contract price into an upfront deposit and remaining balance.", secondary: "Deposit due",
    faq: [
      ["How much is left after the deposit?","Subtract the upfront payment from the contract total. A 30% deposit leaves 70% of the price outstanding."],
      ["Can I use this for several deposits?","For payments based on the same original price, add their percentages and enter the combined percentage. Payments based on the remaining balance need separate calculations."],
    ],
    fields: [pos("contract", "Contract price ($)", 5000), pct("rate", "Deposit (%)", 25)],
    help: { contract: "Agreed contract amount on which the deposit is based.", rate: "Deposit percentage agreed with the customer." },
    related: ["project-cost", "invoice-generator"],
    formula: "Multiply the contract price by the deposit percentage divided by 100, then subtract it for the balance.",
    equation: String.raw`D=P\frac{r}{100},\quad B=P-D`,
    variables: [["P", "Contract price in dollars."], ["r", "Deposit percentage."], ["D", "Deposit in dollars."], ["B", "Remaining balance in dollars."]],
    example: "A $5,000 contract at 25% requires $1,250 upfront and leaves $3,750.",
    limits: "One planned deposit only. Later payments, changes, tax treatment and legal limits are excluded.",
    interpretation: "The balance is the initial contract less the planned deposit, before later changes.",
    mistakes: ["Using a different contract amount than the signed agreement.", "Treating the balance as a final invoice after change orders."],
    examples: [["$5,000 at 10%", "$500 deposit"], ["$5,000 at 25%", "$1,250 deposit"]],
    visual: (c) => ({ labels: ["Contract price", "Remaining balance"], ratios: [c.num("contract"), c.num("contract") * (1 - c.num("rate") / 100)] }),
    compute: (c) => { const p = c.num("contract"), d = p * c.num("rate") / 100; c.money("Contract price", p); c.money("Deposit due", d); c.total("Remaining balance", p - d); c.step(`${c.f(p)} × ${c.f(c.num("rate"))}% = ${c.f(d)} deposit; balance = ${c.f(p - d)}.`); },
  }),
  define({
    id: "gross-profit", description: "Enter sales revenue and direct costs to calculate gross profit in dollars and gross margin as a percentage.", secondary: "Gross margin",
    faq: [
      ["Why does gross margin use revenue?","Gross margin measures the share of each sales dollar left after direct costs. Dividing profit by direct cost gives markup."],
      ["What does negative gross profit mean?","Direct costs exceed sales revenue. The difference is the loss before overhead and other expenses."],
    ],
    fields: [pos("revenue", "Revenue ($)", 1200), n("cost", "Direct cost ($)", 800)],
    help: { revenue: "Sales for the same scope and period as direct cost.", cost: "Direct costs attributable to the revenue." },
    related: ["profit-margin", "markup"],
    formula: "Gross profit is revenue minus direct cost; divide it by revenue for gross margin.",
    equation: String.raw`G=R-C,\quad M=100\frac{G}{R}`,
    variables: [["R", "Revenue in dollars, greater than zero."], ["C", "Direct cost in dollars."], ["G", "Gross profit or loss in dollars."], ["M", "Gross margin percentage of revenue."]],
    example: "$1,200 revenue less $800 direct cost gives $400 gross profit and 33.33% margin.",
    limits: "Direct cost classification varies by business. Gross profit is not net profit or cash flow.",
    interpretation: "Negative gross profit means direct cost exceeds revenue. Indirect overhead is not deducted.",
    mistakes: ["Dividing profit by cost and calling it gross margin.", "Comparing revenue and cost from different periods."],
    examples: [["$1,200 revenue, $800 cost", "$400; 33.33%"], ["$800 revenue, $1,000 cost", "−$200; −25%"]],
    visual: (c) => ({ labels: ["Revenue", "Direct cost"], ratios: [c.num("revenue"), c.num("cost")] }),
    compute: (c) => { const r = c.num("revenue"), p = r - c.num("cost"); c.money("Revenue", r); c.money("Direct cost", c.num("cost")); c.total("Gross profit", p); c.line("Gross margin", 100 * p / r, "%"); c.step(`${c.f(r)} − ${c.f(c.num("cost"))} = ${c.f(p)}; divide by ${c.f(r)} for margin.`); },
  }),
  define({
    id: "break-even", description: "Find whole units needed to cover fixed costs from unit contribution.", secondary: "Contribution per unit",
    faq: [
      ["Why round break-even units up?","If each sale contributes $30 toward $1,000 of fixed costs, 33 sales cover only $990. The 34th sale covers the remaining $10."],
      ["What happens if the selling price equals the variable cost?","Each sale contributes zero toward fixed costs. With positive fixed costs, no sales volume can cover them at that price."],
    ],
    fields: [pos("fixed", "Fixed costs ($)", 1000), pos("price", "Price per unit ($)", 50), n("variable", "Variable cost per unit ($)", 30)],
    help: { fixed: "Fixed costs over the planned period.", price: "Selling price per unit before tax.", variable: "Cost per unit; must be less than the price." },
    related: ["gross-profit", "markup"],
    formula: "Subtract variable cost from unit price, divide fixed cost by contribution, then round up.",
    equation: String.raw`U=\left\lceil\frac{F}{P-V}\right\rceil,\quad R=UP`,
    variables: [["F", "Fixed costs in dollars."], ["P", "Unit price in dollars."], ["V", "Variable cost per unit in dollars."], ["U", "Whole break-even units."], ["R", "Revenue at that quantity."]],
    example: "$1,000 fixed cost, $50 price and $30 variable cost give $20 contribution; 50 units and $2,500 revenue break even.",
    limits: "Assumes constant price and cost, one product and all units sold. Capacity and tax are excluded.",
    interpretation: "This is the first whole-unit level whose contribution covers entered fixed costs.",
    mistakes: ["Dividing fixed cost by selling price rather than contribution.", "Mixing monthly fixed cost with annual sales assumptions."],
    examples: [["$1,000 fixed; $20 contribution", "50 units"], ["$1,000 fixed; $30 contribution", "34 units"]],
    visual: (c) => ({
      labels: ["Fixed costs", "Sales at break-even"],
      ratios: [c.num("fixed"), breakEven(c).revenue],
    }),
    compute: (c) => {
      const { units, contribution, revenue } = breakEven(c);
      const exact = c.num("fixed") / contribution;
      c.money("Contribution per unit", contribution);
      c.line("Unrounded break-even units", exact);
      c.main("Whole units to break even", units, "units");
      c.money("Revenue at break-even units", revenue);
      c.step(`${c.f(c.num("fixed"))} ÷ (${c.f(c.num("price"))} − ${c.f(c.num("variable"))}) = ${c.f(exact)}. Round up to ${units} whole units.`);
    },
  }),
  define({
    id: "revenue", description: "Multiply whole units sold by their selling price to estimate gross sales.", secondary: "Units sold",
    faq: [
      ["How do I combine products with different prices?","Multiply units sold by the actual selling price for each product and add the sales amounts."],
      ["Does gross sales revenue tell me how much I earned?","Gross sales measure sales before costs. Subtract direct costs for gross profit and account for overhead and other expenses when estimating net profit."],
    ],
    fields: [count("units", "Units sold", 50), pos("price", "Price per unit ($)", 30)],
    help: { units: "Whole units expected to sell.", price: "Selling price per unit before returns, discounts and tax." },
    related: ["gross-profit", "break-even"],
    formula: "Multiply whole units sold by selling price per unit.",
    equation: String.raw`R=QP,\quad P=\frac{R}{Q}`,
    variables: [["R", "Gross sales revenue in dollars."], ["Q", "Whole units sold."], ["P", "Selling price per unit in dollars."]],
    example: "50 units at $30 each produce $1,500 gross sales revenue.",
    limits: "One product and one price. Returns, discounts, sales tax, uncollected invoices and costs are excluded.",
    interpretation: "Gross sales revenue is before expenses and does not equal profit or cash collected.",
    mistakes: ["Treating sales tax collected for a government as business revenue.", "Using ordered units rather than units actually sold."],
    examples: [["50 units at $30", "$1,500"], ["10 units at $25", "$250"]],
    visual: (c) => ({ labels: ["Unit price", "Gross revenue"], ratios: [c.num("price"), c.num("units") * c.num("price")] }),
    compute: (c) => { const q = c.num("units"), p = c.num("price"); c.line("Units sold", q, "units"); c.money("Price per unit", p); c.total("Gross sales revenue", q * p); c.step(`${c.f(q)} units × ${c.f(p)} per unit = ${c.f(q * p)}.`); },
  }),
  define({
    id: "net-profit", description: "Subtract direct costs, overhead and tax from revenue to estimate net profit.", secondary: "Net margin",
    faq: [
      ["What does a 12% net margin mean?","For each $100 of revenue, $12 remains after the costs and tax expense you entered."],
      ["Why is my profit different from my bank balance?","Unpaid invoices, supplier payment dates and loan repayments can change cash on hand independently of profit for the period."],
    ],
    fields: [pos("revenue", "Revenue ($)", 5000), n("direct", "Direct costs ($)", 2500), n("overhead", "Overhead ($)", 750), n("tax", "Tax expense ($)", 250)],
    help: { revenue: "Revenue for the same accounting period as all entered expenses.", direct: "Costs directly attributable to this revenue.", overhead: "Allocated operating expense for this period.", tax: "Tax expense amount supplied from your own records, not a tax rate." },
    related: ["gross-profit", "profit-margin"],
    formula: "Subtract direct costs, overhead and entered tax expense from revenue; divide by revenue for net margin.",
    equation: String.raw`N=R-D-O-T,\quad M=100\frac{N}{R}`,
    variables: [["N", "Estimated net profit or loss in dollars."], ["R", "Revenue in dollars."], ["D", "Direct costs in dollars."], ["O", "Operating overhead in dollars."], ["T", "Entered tax expense in dollars."], ["M", "Net margin percentage of revenue."]],
    example: "$5,000 revenue less $2,500 direct cost, $750 overhead and $250 tax leaves $1,500 net profit and 30% margin.",
    limits: "Simple period estimate. Debt principal, depreciation, accrual adjustments and tax calculation are not modeled.",
    interpretation: "Negative net profit indicates entered expenses exceed revenue; margin compares that result with revenue.",
    mistakes: ["Leaving an expense category out and overstating profit.", "Mixing expenses from one period with revenue from another."],
    examples: [["$5,000 revenue; $3,500 total expenses", "$1,500 profit"], ["$1,000 revenue; $1,200 total expenses", "−$200 loss"]],
    visual: (c) => ({ labels: ["Revenue", "Entered expenses"], ratios: [c.num("revenue"), c.num("direct") + c.num("overhead") + c.num("tax")] }),
    compute: (c) => { const r = c.num("revenue"), d = c.num("direct"), o = c.num("overhead"), t = c.num("tax"), net = r - d - o - t; c.money("Revenue", r); c.money("Direct costs", d); c.money("Overhead", o); c.money("Tax expense", t); c.total("Estimated net profit", net); c.line("Net margin", 100 * net / r, "%"); c.step(`${c.f(r)} − ${c.f(d)} − ${c.f(o)} − ${c.f(t)} = ${c.f(net)}; divide by revenue for margin.`); },
  }),
  define({
    id: "payback-period", description: "Estimate simple investment payback time from steady annual net cash inflow.", secondary: "Annual net cash inflow",
    faq: [
      ["Should I enter sales or cash inflow?","Use the extra cash the investment generates each year after its related cash expenses. Gross sales alone can make recovery appear too fast."],
      ["How do I handle uneven yearly inflows?","Track cumulative net cash inflows year by year until they cover the investment. The simple payback formula assumes equal yearly amounts."],
    ],
    fields: [pos("investment", "Initial investment ($)", 10000), pos("annual", "Annual net cash inflow ($)", 2500)],
    help: { investment: "Initial cash outlay to recover.", annual: "Expected net cash inflow per year after operating costs, assumed constant." },
    related: ["roi", "project-cost"],
    formula: "Divide initial investment by constant annual net cash inflow; multiply years by 12 for approximate months.",
    equation: String.raw`Y=\frac{I}{A},\quad M=12Y`,
    variables: [["Y", "Simple payback time in years."], ["I", "Initial cash investment in dollars."], ["A", "Constant annual net cash inflow in dollars per year."], ["M", "Approximate payback time in months."]],
    example: "$10,000 initial investment and $2,500 yearly net inflow give 4 years, or about 48 months.",
    limits: "Assumes constant annual inflow. Does not discount future cash, account for irregular timing or include resale value.",
    interpretation: "Shorter payback means the entered initial cash outlay is recovered sooner under these assumptions.",
    mistakes: ["Using gross revenue instead of net cash inflow.", "Treating simple payback as a profitability or discounted-value measure."],
    examples: [["$10,000 investment; $2,500 annual inflow", "4 years"], ["$6,000 investment; $2,000 annual inflow", "3 years"]],
    visual: (c) => ({ labels: ["Initial investment", "Annual net inflow"], ratios: [c.num("investment"), c.num("annual")] }),
    compute: (c) => { const y = c.num("investment") / c.num("annual"); c.money("Annual net cash inflow", c.num("annual")); c.main("Simple payback", y, "years"); c.line("Approximate payback", 12 * y, "months"); c.step(`${c.f(c.num("investment"))} ÷ ${c.f(c.num("annual"))} = ${c.f(y)} years; × 12 = ${c.f(12 * y)} months.`); },
  }),
  define({
    id: "roi", description: "Calculate simple return on investment from proceeds and total cost.", secondary: "Net gain or loss",
    faq: [
      ["What should I include in investment cost?","Use the costs associated with the proceeds you entered. Count each fee once, either as a cost or as a reduction in proceeds."],
      ["Is a two-year ROI an annual return?","The result covers the full holding period. A 21% gain over two years corresponds to 10% a year compounded if there are no interim cash flows."],
    ],
    fields: [pos("proceeds", "Total proceeds ($)", 1300), pos("investment", "Investment cost ($)", 1000)],
    help: { proceeds: "Total value received over the measured period.", investment: "Full original cost basis, greater than zero." },
    related: ["gross-profit", "payback-period"],
    formula: "Subtract cost from proceeds, divide the gain by cost and multiply by 100.",
    equation: String.raw`G=V-I,\quad ROI=100\frac{G}{I}`,
    variables: [["V", "Proceeds or ending value in dollars."], ["I", "Investment cost in dollars."], ["G", "Net gain or loss in dollars."], ["ROI", "Simple return percentage of cost."]],
    example: "$1,300 proceeds from $1,000 cost give $300 gain and 30% simple ROI.",
    limits: "Does not annualize or value interim cash flows. Fees and tax count only if included in entered cost.",
    interpretation: "A negative percentage is a loss relative to entered cost. Simple ROI is not an annual rate.",
    mistakes: ["Calling simple ROI an annual return without accounting for time.", "Omitting fees from cost basis when comparing investments."],
    examples: [["$1,300 proceeds; $1,000 cost", "30%"], ["$800 proceeds; $1,000 cost", "−20%"]],
    visual: (c) => ({ labels: ["Investment cost", "Proceeds"], ratios: [c.num("investment"), c.num("proceeds")] }),
    compute: (c) => { const i = c.num("investment"), gain = c.num("proceeds") - i; c.money("Net gain or loss", gain); c.main("Simple ROI", 100 * gain / i, "%"); c.step(`(${c.f(c.num("proceeds"))} − ${c.f(i)}) ÷ ${c.f(i)} × 100 = ${c.f(100 * gain / i)}%.`); },
  }),
];

