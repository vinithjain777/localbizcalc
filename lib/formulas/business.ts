import type { FormulaGuide } from "./types";
import { businessMethods } from "../business-methods";
import { extraById } from "../extras";

type Draft = {
  slug: string; calc: string; intro: string; example: string;
  uses: [string, string]; errors: [string, string]; faq: [string, string][]; related: string;
};
const drafts: Draft[] = [
  {
    slug: "break-even", calc: "break-even", related: "gross-profit",
    intro: "One sold unit contributes its price minus variable cost toward fixed costs. Divide fixed costs by that contribution and round upward because a partial sold unit cannot close the remaining gap.",
    example: "$1,800 fixed costs, an $80 unit price and $35 variable cost leave $45 contribution per unit. $1,800 ÷ $45 = 40 whole units; revenue at that point is 40 × $80 = $3,200.",
    uses: ["Set a minimum unit-sales target for one product.", "Compare how a price or variable-cost change moves that threshold."],
    errors: ["Dividing fixed costs by selling price instead of contribution.", "Rounding a fractional break-even quantity down."],
    faq: [["Why round units up?", "Only whole units can be sold in this model, so use the first whole quantity covering fixed costs."], ["What if unit cost equals price?", "Contribution is zero, so no finite sales quantity breaks even."]],
  },
  {
    slug: "cost-per-square-foot", calc: "cost-per-square-foot", related: "square-footage",
    intro: "The numerator must cover the same project scope as the measured area in the denominator. Add costs and selected contingency before dividing to compare like with like.",
    example: "$18,000 of costs over 600 ft² gives $30/ft². A 10% contingency raises total cost to $19,800, so the adjusted rate is $19,800 ÷ 600 = $33/ft².",
    uses: ["Compare bids that use the same area definition.", "Turn an area rate into an early project budget."],
    errors: ["Comparing finished floor area with gross building area.", "Adding contingency to a rate that already includes it."],
    faq: [["Should labor be included?", "Include it if the rate represents installed cost and state that scope."], ["Can $/m² and $/ft² be compared directly?", "Convert the area unit first; the numerical rates differ."]],
  },
  {
    slug: "discount", calc: "discount", related: "sales-tax",
    intro: "A percentage discount is a fraction of the original price. Multiply by that fraction for savings, or by one minus it to calculate the remaining price directly.",
    example: "For a $250 item at 15% off, savings are $250 × 0.15 = $37.50. The sale price before tax is $250 − $37.50 = $212.50.",
    uses: ["Check an advertised supplier discount.", "Calculate a pre-tax price after one promotion."],
    errors: ["Subtracting 15 dollars for a 15% discount.", "Adding successive discounts instead of applying each to the remaining price."],
    faq: [["Are two successive discounts additive?", "No. For example, 20% then 10% gives a 28% combined reduction."], ["Is sales tax included?", "No. Tax treatment depends on the taxable amount and transaction rules."]],
  },
  {
    slug: "hourly-rate", calc: "hourly-rate", related: "freelance-rate",
    intro: "Required annual revenue includes the owner's income target and operating expenses. Divide it by billable hours, rather than every working hour, to account for unpaid administration.",
    example: "$52,000 income plus $13,000 expenses requires $65,000 revenue. At 50 working weeks, 40 hours per week and 65% billable time, capacity is 1,300 billable hours and the required rate is $50/hour.",
    uses: ["Plan a minimum service rate.", "Measure how reduced billable capacity affects that rate."],
    errors: ["Treating all working hours as billable.", "Leaving annual business expenses out of required revenue."],
    faq: [["Where does vacation enter?", "Reduce working weeks to reflect planned time off."], ["What happens if utilization falls?", "Billable hours fall, so the same revenue goal requires a higher rate."]],
  },
  {
    slug: "labor-cost", calc: "labor-cost", related: "hourly-rate",
    intro: "Direct wages include regular and overtime pay for every worker. Employer costs are applied to wages; fixed benefits and overhead enter once for the crew and period.",
    example: "Two workers each work 40 hours at $30/hour, making $2,400 direct wages. Ten percent employer costs add $240, benefits $100 and overhead $200. Total is $2,940 for 80 person-hours, or $36.75/hour.",
    uses: ["Compare base wages with a fully burdened crew cost.", "Carry an effective hourly cost into a project estimate."],
    errors: ["Multiplying a whole-crew benefit expense by crew size again.", "Counting overtime hours in both regular and overtime inputs."],
    faq: [["Why is effective cost higher than wage?", "It includes the entered employer costs, benefits and overhead."], ["Does an overtime hour count as multiple hours?", "No. It is one worked hour at a higher pay rate."]],
  },
  {
    slug: "markup", calc: "markup", related: "profit-margin",
    intro: "Markup divides profit by cost, while margin divides it by the selling price. The same profit amount produces different percentages because the bases differ.",
    example: "$150 of cost at 40% markup yields $60 gross profit and a $210 selling price. Gross margin is $60 ÷ $210 ≈ 28.57%, not 40%.",
    uses: ["Price an item from a known cost.", "Check what gross margin a cost-based markup produces."],
    errors: ["Calling a 40% markup a 40% margin.", "Leaving overhead out of cost while expecting the price to recover it."],
    faq: [["Why is margin lower than markup?", "Margin uses the larger selling price as its denominator for a profitable sale."], ["Can markup be negative?", "Yes. A price below positive cost produces negative profit and markup."]],
  },
  {
    slug: "payback-period", calc: "payback-period", related: "roi",
    intro: "Simple payback divides an initial outlay by steady annual net cash inflow. It measures recovery time; it does not price the timing or risk of future cash flows.",
    example: "A $12,000 initial outlay and $3,000 of annual net inflow yield $12,000 ÷ $3,000 = 4 years, or about 48 months of simple payback.",
    uses: ["Screen similar equipment purchases by recovery time.", "Estimate how long a steady annual saving takes to repay an upgrade."],
    errors: ["Using gross revenue instead of net cash inflow.", "Treating simple payback as a discounted return measure."],
    faq: [["Does this include time value of money?", "No. Discounted payback requires a different model."], ["What if annual cash flow varies?", "Use a year-by-year cumulative cash-flow schedule instead."]],
  },
  {
    slug: "profit-margin", calc: "profit-margin", related: "markup",
    intro: "Gross margin is the part of selling price left after entered costs. A target margin reserves that fraction of the future selling price, so divide cost by one minus the target fraction.",
    example: "$800 revenue less $500 cost leaves $300 profit and a 37.5% actual margin. To target 40% margin on $500 cost, required price is $500 ÷ 0.60 ≈ $833.33.",
    uses: ["Audit margin on a completed job.", "Find a price implied by a target margin and known cost."],
    errors: ["Dividing profit by cost and calling it margin.", "Seeking 100% margin with positive cost and a finite price."],
    faq: [["What is the denominator?", "Gross margin uses sales revenue, not cost."], ["Can margin be negative?", "Yes. Costs above positive revenue produce a negative margin."]],
  },
  {
    slug: "return-on-investment", calc: "roi", related: "payback-period",
    intro: "Simple ROI divides gain by investment cost. Time is absent from the equation, so state the holding period before comparing two returns.",
    example: "$1,500 proceeds less $1,200 cost gives $300 gain. $300 ÷ $1,200 × 100 = 25% simple return on investment.",
    uses: ["Summarize gain relative to capital invested.", "Compare simple returns across similar time periods and cost bases."],
    errors: ["Calling a multi-year simple ROI an annual rate.", "Omitting applicable transaction fees from the cost basis."],
    faq: [["Does 25% ROI mean 25% per year?", "No. The simple formula has no time component."], ["Can ROI be negative?", "Yes. Proceeds below cost produce a negative percentage."]],
  },
  {
    slug: "sales-tax", calc: "sales-tax", related: "discount",
    intro: "The formula multiplies a taxable base by the entered rate. Determining which items are taxable and which rate applies is a separate transaction-specific step.",
    example: "A $250 taxable subtotal at an entered 6% rate produces $250 × 0.06 = $15 calculated tax and a $265 arithmetic total.",
    uses: ["Check tax arithmetic on a classified taxable subtotal.", "Compare a pre-tax amount with the arithmetic total."],
    errors: ["Applying the rate to exempt items.", "Using a rate for another location or transaction type."],
    faq: [["Does the formula decide what is taxable?", "No. Supply a taxable base established separately."], ["Is tax rounded per line or invoice?", "That depends on applicable rules; this equation shows unrounded arithmetic."]],
  },
];

export const formulas: FormulaGuide[] = drafts.map((d) => {
  const method = businessMethods[d.calc] || extraById[d.calc]?.method;
  if (!method) throw Error("Missing formula source for " + d.calc);
  const name = d.slug.split("-").map((p) => p[0].toUpperCase() + p.slice(1)).join(" ") + " Formula";
  return {
    id: d.slug + "-formula", name, group: "Business & estimating",
    keyword: name.toLowerCase(),
    description: `Explain the ${d.slug.replaceAll("-", " ")} equation and its units.`,
    snippet: `Learn the ${d.slug.replaceAll("-", " ")} formula with variable definitions, checked arithmetic, practical uses and common mistakes.`,
    related: [d.calc + "-calculator", d.related + "-calculator"],
    intro: d.intro, equations: method.equations,
    variables: method.variables.map(([symbol, meaning]) => [symbol, meaning, ""]),
    example: d.example, applications: d.uses, mistakes: d.errors,
    faq: d.faq, sources: method.sources,
  };
});

