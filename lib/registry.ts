import { extras, extraCovers } from "./extras";
import { charts } from "./charts";
import { formulas } from "./formulas";
import { planners } from "./planners";
import { roadmapTemplates } from "./doc-presets";
import { roadmapGenerators } from "./doc-generator-packs";
import { businessGenerators } from "./business-generators";
export const categories = {
  "construction-calculators": {
    name: "Construction Calculators",
    short: "Construction",
    description:
      "Measure your site, plan material quantities and price the supplies for your next job.",
  },
  "business-calculators": {
    name: "Business Calculators",
    short: "Business",
    description:
      "Work out labor costs, set sustainable rates and price jobs with a clear margin.",
  },
  "document-generators": {
    name: "Document Generators",
    short: "Documents",
    description:
      "Prepare business documents, create printable signs and barcode labels, or generate local business schema.",
  },
  templates: {
    name: "Editable Templates",
    short: "Templates",
    description:
      "Start with a trade-specific scope and sample line items, then adapt the document to your job.",
  },
  "reference-charts": {
    name: "Reference Charts",
    short: "Charts",
    description:
      "Searchable size, coverage and conversion tables with the standard, region and limits stated for each chart.",
  },
  "formula-guides": {
    name: "Formula Guides",
    short: "Formulas",
    description:
      "Plain-language guides to the equations behind the calculators, with variables, units and worked examples.",
  },
  planners: {
    name: "Interactive Planners",
    short: "Planners",
    description:
      "Visual planning tools that turn layouts, cut lists and schedules into quantities and costs.",
  },
} as const;
export type Category = keyof typeof categories;
const descriptions: Record<string, string> = {
  drywall: "Measure wall coverage and estimate the sheets you need.",
  fence: "Plan posts, panels, pickets and rails for each fence run.",
  tile: "Convert surface dimensions into tiles, boxes and cost.",
  flooring: "Estimate floor coverage, material boxes and installation costs.",
  decking: "Plan deck boards, spacing and purchasing quantities.",
  concrete: "Estimate concrete volume and bags across multiple pours.",
  roofing: "Convert roof pitch and footprint into area and bundles.",
  paint: "Account for coats, openings and coverage to price your paint.",
  carpet: "Plan roll quantities and price carpet installation.",
  "material-cost":
    "Build an itemized material list with waste, shipping and tax.",
  markup: "Find your selling price, profit and margin from cost.",
  "profit-margin": "Compare gross margin with markup and target pricing.",
  "labor-cost": "Estimate wages, overtime, benefits and overhead.",
  "hourly-rate": "Turn your income goal and billable time into an hourly rate.",
  "freelance-rate": "Plan a freelance rate with vacation and reserves.",
  "project-cost": "Combine job costs, contingency and markup into one price.",
  estimate: "Build an itemized project estimate and download a PDF.",
  quotation: "Quote prices, optional services and acceptance terms.",
  invoice: "Bill for work and show the balance after payments.",
  receipt: "Document payment with a method and transaction reference.",
  proposal: "Present your objectives, deliverables and project timeline.",
  "purchase-order":
    "Order supplies with agreed quantities and delivery details.",
  "change-order": "Record scope changes, price adjustments and approvals.",
  "work-order": "Assign work, materials and scheduling details.",
  "scope-of-work":
    "Define project boundaries, milestones and acceptance criteria.",
  "price-list": "Create a branded catalog of products and service prices.",
};
const title = (s: string) =>
  s
    .split("-")
    .map((x) =>
      x === "hvac"
        ? "HVAC"
        : x === "of"
          ? "of"
          : x[0].toUpperCase() + x.slice(1),
    )
    .join(" ");
const groups: [Category, string[]][] = [
  [
    "construction-calculators",
    "drywall fence tile flooring decking concrete roofing paint carpet material-cost".split(
      " ",
    ),
  ],
  [
    "business-calculators",
    "markup profit-margin labor-cost hourly-rate freelance-rate project-cost".split(
      " ",
    ),
  ],
  [
    "document-generators",
    "estimate quotation invoice receipt proposal purchase-order change-order work-order scope-of-work price-list".split(
      " ",
    ),
  ],
  [
    "templates",
    "construction roofing landscaping hvac painting cleaning plumbing handyman flooring change-order".split(
      " ",
    ),
  ],
];
const templateDetails = [
  "Scope site preparation, materials and trade labor.",
  "Itemize tear-off, underlayment and roofing bundles.",
  "Estimate planting beds, mulch and installation.",
  "Quote equipment, ductwork and commissioning.",
  "Price surface preparation, paint and finish coats.",
  "Plan service areas, visits and cleaning supplies.",
  "Itemize fixtures, fittings and installation time.",
  "Bundle repairs, callout time and small supplies.",
  "Quote subfloor preparation, flooring and transitions.",
  "Record contract changes and revised job pricing.",
];
export type Tool = {
  slug: string;
  path: string;
  name: string;
  category: Category;
  group?: string;
  icon: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  keyword: string;
  related: string[];
};
const coreGroups: Record<string, string> = {
  drywall: "Framing, drywall & lumber",
  fence: "Fencing, decking & outdoor",
  decking: "Fencing, decking & outdoor",
  tile: "Flooring & finishing",
  flooring: "Flooring & finishing",
  paint: "Flooring & finishing",
  carpet: "Flooring & finishing",
  concrete: "Concrete & masonry",
  roofing: "Roofing & exterior",
  "material-cost": "Business & estimating",
  markup: "Business & estimating",
  "profit-margin": "Business & estimating",
  "labor-cost": "Business & estimating",
  "hourly-rate": "Business & estimating",
  "freelance-rate": "Business & estimating",
  "project-cost": "Business & estimating",
};
const calculatorSnippets: Record<string, string> = {
  drywall:
    "Calculate wall and ceiling area, deduct doors and windows, and price whole drywall sheets with waste. Compare US and metric measures and download a takeoff.",
  fence:
    "Plan straight runs, shared corners, gates and closed fence layouts. Compare posts, rails, pickets or panels and export an itemized material estimate.",
  tile: "Convert a floor or wall measurement into tile pieces and whole boxes. Account for waste and compare prices per tile or carton.",
  flooring:
    "Measure multiple rooms, round flooring orders to full cartons and calculate installation on net area. Review the material and labor breakdown.",
  decking:
    "Estimate board rows, stock lengths, spacing and waste for a rectangular deck. Price the surface boards and download a materials report.",
  concrete:
    "Combine slabs, footings and columns in one concrete estimate. Compare cubic feet, yards, meters, bag yields and bulk pricing.",
  roofing:
    "Estimate sloped roof area from footprint, pitch and overhang. Convert roofing squares to bundles with a cutting allowance and supplier pricing.",
  paint:
    "Deduct openings from wall area, apply the number of coats and calculate gallons or liters using the paint label’s coverage.",
  carpet:
    "Compare two carpet-roll orientations for a rectangular room. Estimate purchased area, waste, material price and installation.",
  "material-cost":
    "Build a material order with editable quantities, prices and waste per item. Add freight and material tax, then copy or download the cost breakdown.",
  markup:
    "Calculate selling price from markup on cost, or work backward from a known price. See gross profit, markup and margin together.",
  "profit-margin":
    "Compare actual gross margin with a target selling price. Review gross profit and markup, including losses and zero-revenue cases.",
  "labor-cost":
    "Price regular and overtime crew-hours, employer costs, benefits and overhead. See total labor cost and effective cost per hour.",
  "hourly-rate":
    "Set an hourly rate from annual income, expenses, working weeks and billable utilization. Review weekly and monthly revenue targets.",
  "freelance-rate":
    "Estimate an hourly and daily freelance rate after vacation, expenses and your selected revenue reserves for tax and profit.",
  "project-cost":
    "Combine materials, labor, equipment, subcontractors and transport. Apply overhead, contingency and markup in order to estimate your quote.",
};
const relatedCalculators: Record<string, string[]> = {
  drywall: ["drywall-mud", "paint", "material-cost"],
  fence: ["concrete", "material-cost"],
  tile: ["flooring", "material-cost"],
  flooring: ["carpet", "labor-cost"],
  decking: ["material-cost", "project-cost"],
  concrete: ["concrete-footing", "material-cost", "labor-cost"],
  roofing: ["material-cost", "project-cost"],
  paint: ["drywall", "labor-cost"],
  carpet: ["flooring", "material-cost"],
  "material-cost": ["project-cost", "markup"],
  markup: ["profit-margin", "project-cost"],
  "profit-margin": ["markup", "hourly-rate"],
  "labor-cost": ["hourly-rate", "project-cost"],
  "hourly-rate": ["freelance-rate", "labor-cost"],
  "freelance-rate": ["hourly-rate", "profit-margin"],
  "project-cost": ["material-cost", "markup"],
};
const coreTools: Tool[] = groups.flatMap(([category, keys]) =>
  keys.map((key, i) => {
    const slug =
      category === "templates"
        ? key + (key === "change-order" ? "-template" : "-estimate-template")
        : category === "document-generators"
          ? key + (key === "price-list" ? "-maker" : "-generator")
          : key + "-calculator";
    const name = title(slug),
      description =
        category === "templates" ? templateDetails[i] : descriptions[key];
    const related =
      category === "templates"
        ? ["estimate-generator", "material-cost-calculator"]
        : category === "document-generators"
          ? [
              "construction-estimate-template",
              key === "invoice" ? "receipt-generator" : "invoice-generator",
            ]
          : [
              ...relatedCalculators[key].map((id) => id + "-calculator"),
              "estimate-generator",
            ];
    return {
      slug,
      path: (category === "templates" ? "/templates/" : "/") + slug,
      name,
      category,
      group: coreGroups[key],
      icon: key,
      description,
      seoTitle: "Free " + name,
      seoDescription: category.endsWith("-calculators")
        ? calculatorSnippets[key]
        : description +
          " Use it in your browser and edit the results for your project.",
      keyword: name.toLowerCase(),
      related,
    };
  }),
);
const extraTools: Tool[] = extras.map((x) => ({
  slug: x.id + "-calculator",
  path: "/" + x.id + "-calculator",
  name: x.name,
  category: x.category,
  group: x.group,
  icon: x.id,
  description: x.description,
  seoTitle: "Free " + x.name,
  seoDescription: x.snippet,
  keyword: x.keyword,
  related: [...x.related, "estimate-generator"],
}));
const resourceTool = (
  r: {
    id: string;
    name: string;
    keyword: string;
    description: string;
    snippet: string;
    related: string[];
    group?: string;
  },
  category: Category,
  prefix: string,
  icon: string,
): Tool => ({
  slug: r.id,
  path: prefix + r.id,
  name: r.name,
  category,
  group: r.group,
  icon,
  description: r.description,
  seoTitle: r.name,
  seoDescription: r.snippet,
  keyword: r.keyword,
  related: r.related,
});
const resourceTools: Tool[] = [
  ...businessGenerators.map(g=>resourceTool({...g,group:"Business & marketing"},"document-generators","/","estimate")),
  ...charts.map((c) => resourceTool(c, "reference-charts", "/charts/", "chart")),
  ...formulas.map((f) =>
    resourceTool(f, "formula-guides", "/formulas/", "formula"),
  ),
  ...planners.map((p) => resourceTool(p, "planners", "/planners/", "planner")),
];
const templateCalculator: Record<string, string> = {
  carpentry: "board-foot", concrete: "concrete", decking: "decking", drywall: "drywall",
  electrical: "material-cost", fencing: "fence", masonry: "concrete-block",
  "pressure-washing": "square-footage", siding: "siding", tile: "tile",
};
const businessTemplateLinks: Record<string, string[]> = {
  "plumbing-invoice-template": ["plumbing-estimate-template", "work-order-generator", "receipt-generator"],
  "work-estimate-template": ["labor-cost-calculator", "estimate-generator"],
  "contractor-estimate-template": ["project-cost-calculator", "change-order-generator"],
  "job-estimate-template": ["cost-per-square-foot-calculator", "estimate-generator"],
  "construction-proposal-template": ["proposal-generator", "construction-estimate-template"],
  "scope-of-work-template": ["scope-of-work-generator", "work-order-generator"],
  "service-proposal-template": ["proposal-generator", "service-pricing-calculator"],
};
const roadmapTemplateTools: Tool[] = Object.entries(roadmapTemplates).map(([slug, preset]) => {
  const name = title(slug);
  const trade = slug.replace(/-estimate-template$/, "");
  const businessLinks = businessTemplateLinks[slug];
  return {
    slug, path: "/templates/" + slug, name, category: "templates",
    group: businessLinks ? "Business templates" : "Trade estimate templates", icon: "estimate", description: preset.intro,
    seoTitle: "Free " + name,
    seoDescription: preset.intro + " Edit scope, line items and rates, then download a PDF.",
    keyword: name.toLowerCase(), related: businessLinks ?? [templateCalculator[trade] + "-calculator", "estimate-generator"],
  };
});
const generatorRelated: Record<string, string> = {
  "credit-note-generator": "invoice-generator",
  "expense-report-generator": "job-costing-calculator",
  "material-list-generator": "material-cost-calculator",
  "payment-request-generator": "invoice-generator",
  "timesheet-generator": "labor-cost-calculator",
  "delivery-note-generator": "purchase-order-generator",
  "packing-slip-generator": "delivery-note-generator",
  "job-completion-certificate-generator": "work-order-generator",
  "progress-report-generator": "project-schedule-generator",
  "project-schedule-generator": "work-order-generator",
};
const roadmapGeneratorTools: Tool[] = Object.entries(roadmapGenerators).map(([slug, preset]) => ({
  slug, path: "/" + slug, name: title(slug), category: "document-generators",
  group: "Business documents", icon: "estimate", description: preset.intro,
  seoTitle: "Free " + title(slug),
  seoDescription: preset.intro + " Edit the example, save a draft and download a PDF.",
  keyword: title(slug).toLowerCase(),
  related: [generatorRelated[slug], "estimate-generator"],
}));
const categoryOrder = Object.keys(categories);
const everyTool = [...coreTools, ...extraTools, ...roadmapTemplateTools, ...roadmapGeneratorTools, ...resourceTools];
const known = new Set(everyTool.map((t) => t.slug));
/** Accept slugs, calculator ids and ids merged into another calculator. */
function resolveRelated(list: string[], self: string) {
  const out = new Set<string>();
  for (const r of list) {
    const hit = [r, r + "-calculator", extraCovers[r] + "-calculator"].find(
      (s) => known.has(s),
    );
    if (hit && hit !== self) out.add(hit);
  }
  return [...out];
}
// Array.prototype.sort is stable, so each category keeps core tools first.
export const tools: Tool[] = everyTool
  .map((t) => ({ ...t, related: resolveRelated(t.related, t.slug) }))
  .sort(
    (a, b) =>
      categoryOrder.indexOf(a.category) - categoryOrder.indexOf(b.category),
  );
export const activeCategories = Object.fromEntries(
  Object.entries(categories).filter(([key]) =>
    tools.some((tool) => tool.category === key),
  ),
) as Partial<typeof categories>;
export const findTool = (slug: string) => tools.find((t) => t.slug === slug);
export const popular = [
  "drywall-calculator",
  "markup-calculator",
  "estimate-generator",
  "fence-calculator",
].map((slug) => findTool(slug)!);
