import type { Method } from "./method-type";

export const businessMethods: Record<string, Method> = {
  markup: {
    equations: [
      ["Set the selling price", "S=C(1+k)"],
      ["Find the profit", "P=S-C"],
      ["Recover the markup from a price", "k=\\frac{P}{C}\\quad(C>0)"],
      ["Find the margin on the sale", "m=\\frac{P}{S}\\quad(S>0)"],
    ],
    variables: [
      ["C", "Cost in dollars for one item or the entire quoted job."],
      ["S", "Selling price in dollars for the same item or job."],
      ["P", "Gross profit in dollars after the entered cost."],
      ["k", "Markup as a fraction of cost. A 20% markup uses 0.20."],
      [
        "m",
        "Margin as a fraction of selling price. Multiply by 100 to read it as a percentage.",
      ],
    ],
    interpretation:
      "At a 50% markup, each dollar of cost earns 50 cents of gross profit. The customer pays $1.50, so one third of the sale is profit. In reverse mode, an agreed price below cost produces a negative markup when cost is positive.",
    referenceTitle: "Selling a $240 item at different markups",
    referenceHeaders: ["Markup on cost", "Selling price and gross margin"],
    referenceRows: [
      ["0%", "$240 · 0% margin"],
      ["20%", "$288 · 16.67% margin"],
      ["50%", "$360 · 33.33% margin"],
      ["100%", "$480 · 50% margin"],
    ],
    mistakes: [
      "Using the shelf price before a customer discount. Enter the agreed price to recover the markup on the actual sale.",
      "Comparing a per-item cost with a selling price for the entire order. Use the same quantity on both sides.",
    ],
    sources: [
      {
        title:
          "Business Development Bank of Canada — determining markup on cost",
        url: "https://www.bdc.ca/en/articles-tools/marketing-sales-export/marketing/steps-setting-right-price-your-products-services",
      },
    ],
  },
  "profit-margin": {
    equations: [
      ["Actual gross profit", "G=R-C"],
      ["Actual gross margin", "m=\\frac{G}{R}\\quad(R>0)"],
      ["Actual markup", "k=\\frac{G}{C}\\quad(C>0)"],
      [
        "Price required for a target margin",
        "S=\\frac{C}{1-t}\\quad(0\\le t<1)",
      ],
    ],
    variables: [
      ["R", "Actual revenue in dollars for the selected sale or period."],
      ["C", "Matching cost in dollars for the same sale or period."],
      ["G", "Actual gross profit in dollars."],
      ["m", "Actual gross margin as a fraction of revenue."],
      ["k", "Actual markup as a fraction of cost."],
      [
        "t",
        "Desired gross margin as a fraction of the target price. Enter 30% in the form for t = 0.30.",
      ],
      [
        "S",
        "Required selling price in dollars at the entered cost and target margin.",
      ],
    ],
    interpretation:
      "A target margin of 40% leaves 60 cents of each sales dollar for cost. Divide the cost by 0.60 to price the work. Changing the target changes the required selling price. The actual margin continues to reflect the revenue and cost you entered.",
    referenceTitle: "Target prices for $180 of cost",
    referenceHeaders: ["Target gross margin", "Required selling price"],
    referenceRows: [
      ["0%", "$180"],
      ["10%", "$200"],
      ["25%", "$240"],
      ["40%", "$300"],
      ["55%", "$400"],
    ],
    mistakes: [
      "Dividing gross profit by cost when reporting margin. That calculation gives markup.",
      "Averaging the margin percentages of several jobs with different sales totals. Add their revenues and matching costs first to find the combined margin.",
    ],
    sources: [
      {
        title: "Business Development Bank of Canada — gross profit margin",
        url: "https://www.bdc.ca/en/articles-tools/entrepreneur-toolkit/templates-business-guides/glossary/gross-profit-margin-ratio",
      },
    ],
  },
  "labor-cost": {
    equations: [
      ["Direct wages", "W=nw(h+fo)"],
      ["Additional employment costs", "A=eW+B"],
      ["Total labor cost", "T=W+A+O"],
      ["Hours actually worked", "H=n(h+o)"],
      ["Effective hourly cost", "r=\\frac{T}{H}\\quad(H>0)"],
    ],
    variables: [
      ["n", "Number of workers with the same hourly wage and schedule."],
      ["w", "Base wage in dollars per hour per worker."],
      ["h, o", "Regular hours and overtime hours per worker in the period."],
      [
        "f",
        "Overtime pay multiplier. A value of 1.5 pays one and a half times the base wage.",
      ],
      ["W", "Direct wages in dollars for the whole crew."],
      [
        "e",
        "Employer costs as a fraction of direct wages, including overtime pay.",
      ],
      [
        "B, O",
        "Team benefits and allocated overhead, each in dollars for the whole period.",
      ],
      ["A, T", "Additional employment costs and total labor cost, in dollars."],
      [
        "H, r",
        "Total person-hours worked and effective cost in dollars per person-hour.",
      ],
    ],
    interpretation:
      "The overtime multiplier increases wages for overtime hours. Each such hour still contributes one hour per person to the hourly-cost denominator. Fixed benefits and overhead enter the period total once for the crew.",
    referenceTitle:
      "Two workers at $30 per hour, plus 10% employer costs, $110 benefits and $100 overhead",
    referenceHeaders: [
      "Hours per worker (overtime at 1.5×)",
      "Total and cost per person-hour",
    ],
    referenceRows: [
      ["35 regular + 0 overtime", "$2,520 · $36.00/hour"],
      ["35 regular + 2 overtime", "$2,718 · $36.73/hour"],
      ["35 regular + 5 overtime", "$3,015 · $37.69/hour"],
    ],
    mistakes: [
      "Including the overtime hours in both the regular and overtime boxes. Enter the two sets of hours separately.",
      "Entering a benefit in the employer-cost percentage and again as a flat benefit. Assign each expense to one input.",
    ],
    sources: [
      {
        title:
          "U.S. Bureau of Labor Statistics — wages and benefits per employee hour worked",
        url: "https://www.bls.gov/ecec/",
      },
    ],
  },
  "hourly-rate": {
    equations: [
      ["Revenue needed for the year", "A=I+E"],
      ["Billable capacity for the year", "B=WHu"],
      ["Hourly rate", "r=\\frac{A}{B}"],
      [
        "Working-week and calendar-month targets",
        "R_w=\\frac{A}{W},\\qquad R_m=\\frac{A}{12}",
      ],
    ],
    variables: [
      [
        "I, E",
        "Owner income goal and business expenses, each in dollars per year.",
      ],
      ["A", "Required revenue in dollars per year."],
      [
        "W, H",
        "Working weeks per year and total working hours per working week.",
      ],
      [
        "u",
        "Billable hours divided by working hours. A 75% utilization uses 0.75.",
      ],
      [
        "B, r",
        "Billable hours per year and the rate in dollars per billable hour.",
      ],
      [
        "R (week), R (month)",
        "Average revenue per working week and per calendar month, in dollars.",
      ],
    ],
    interpretation:
      "If you spend ten of forty working hours a week on quoting and administration, thirty hours remain billable and utilization is 75%. Lowering billable capacity raises the rate required to cover the same annual budget. The weekly target applies to the weeks you plan to work.",
    referenceTitle: "Hourly rate for $72,000 over 45 working weeks of 40 hours",
    referenceHeaders: [
      "Billable share and hours per week",
      "Required hourly rate",
    ],
    referenceRows: [
      ["50% · 20 hours", "$80.00"],
      ["60% · 24 hours", "$66.67"],
      ["75% · 30 hours", "$53.33"],
      ["90% · 36 hours", "$44.44"],
    ],
    mistakes: [
      "Entering only billable hours as weekly working hours and then reducing them again with the utilization field. Start with total working hours.",
      "Multiplying the working-week target by four to find a calendar-month target. Use annual revenue divided by twelve for the monthly average.",
    ],
    sources: [
      {
        title:
          "Australian Government — setting an hourly price that covers business costs",
        url: "https://business.gov.au/products-and-services/choose-a-pricing-strategy",
      },
    ],
  },
  "freelance-rate": {
    equations: [
      [
        "Annual revenue including reserves",
        "A=\\frac{I+E}{1-t-p}\\quad(t+p<1)",
      ],
      ["Annual billable hours", "B=(52-v)h"],
      ["Hourly rate", "r=\\frac{A}{B}"],
      ["Daily fee and calendar-month target", "D=rd,\\qquad M=\\frac{A}{12}"],
    ],
    variables: [
      [
        "I, E",
        "Personal income target and business expenses, each in dollars per year.",
      ],
      [
        "t, p",
        "Tax reserve and target profit, each a fraction of revenue. Enter the percentages you choose in the form.",
      ],
      ["A", "Required revenue in dollars per year, including both reserves."],
      ["v, h", "Vacation weeks per year and billable hours per working week."],
      [
        "B, r",
        "Billable hours per year and the rate in dollars per billable hour.",
      ],
      [
        "d, D",
        "Billable hours per day and the corresponding daily fee in dollars.",
      ],
      ["M", "Average revenue target in dollars per calendar month."],
    ],
    interpretation:
      "When the two reserves total 25%, each billed dollar leaves 75 cents for the income goal and business expenses. A $60,000 combined goal therefore needs $80,000 of revenue. The tax reserve is a planning choice. Your actual tax liability requires a separate calculation.",
    referenceTitle:
      "A $60,000 combined goal with 24 billable hours a week and two weeks off",
    referenceHeaders: [
      "Tax reserve and profit target",
      "Annual revenue and hourly rate",
    ],
    referenceRows: [
      ["0% reserve + 0% profit", "$60,000 · $50.00/hour"],
      ["15% reserve + 5% profit", "$75,000 · $62.50/hour"],
      ["15% reserve + 10% profit", "$80,000 · $66.67/hour"],
      ["25% reserve + 15% profit", "$100,000 · $83.33/hour"],
    ],
    mistakes: [
      "Adding a reserve percentage to expenses when the intended reserve is a share of sales. A 20% revenue reserve leaves 80% to meet the stated income and expense goals.",
      "Counting travel, prospecting or bookkeeping in weekly billable hours when clients do not pay for that time.",
    ],
    sources: [
      {
        title:
          "Australian Government — defining hourly and daily fees in a contract",
        url: "https://business.gov.au/people/contractors/prepare-a-contract",
      },
    ],
  },
  "project-cost": {
    equations: [
      ["Direct costs", "D=M+L+E+S+T"],
      ["Cost after overhead and contingency", "C=D(1+o)(1+c)"],
      ["Suggested selling price", "V=C(1+k)"],
      [
        "Estimated profit and margin",
        "P=V-C,\\qquad m=\\frac{P}{V}\\quad(V>0)",
      ],
    ],
    variables: [
      [
        "M, L, E",
        "Material, labor and equipment costs for the project, in dollars.",
      ],
      [
        "S, T",
        "Subcontractor and transportation costs for the same scope, in dollars.",
      ],
      ["D, C", "Direct cost and total estimated project cost, in dollars."],
      ["o", "Overhead as a fraction of direct cost."],
      ["c", "Contingency as a fraction of direct cost plus overhead."],
      ["k", "Markup as a fraction of project cost including contingency."],
      ["V, P", "Suggested selling price and estimated profit, in dollars."],
      [
        "m",
        "Estimated profit as a fraction of selling price. Multiply by 100 for a percentage.",
      ],
    ],
    interpretation:
      "Contingency applies after overhead. With $8,000 of direct cost and 12.5% overhead, an 8% contingency adds $720. Markup then applies to the resulting $9,720. Actual profit depends on the cost incurred to deliver the agreed scope.",
    referenceTitle: "Building a quote from $8,000 of direct costs",
    referenceHeaders: ["Pricing step", "Running amount"],
    referenceRows: [
      ["Direct job costs", "$8,000"],
      ["Add 12.5% overhead ($1,000)", "$9,000"],
      ["Add 8% contingency ($720)", "$9,720"],
      ["Apply 25% markup ($2,430)", "$12,150"],
      ["Profit divided by selling price", "$2,430 ÷ $12,150 = 20%"],
    ],
    mistakes: [
      "Applying contingency to direct costs alone when reconciling the total. Its base here includes allocated overhead.",
      "Adding the full subcontract price and separately entering materials the subcontractor already supplies. Check each quote against the cost breakdown.",
    ],
    sources: [
      {
        title:
          "U.S. Government Accountability Office — cost estimating, assumptions and uncertainty",
        url: "https://www.gao.gov/products/gao-20-195g",
      },
      {
        title:
          "Business Development Bank of Canada — cost-based pricing and markup",
        url: "https://www.bdc.ca/en/articles-tools/marketing-sales-export/marketing/steps-setting-right-price-your-products-services",
      },
    ],
  },
};
