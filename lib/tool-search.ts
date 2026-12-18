import type { Tool } from "./registry";

export type SearchItem = Pick<Tool, "name" | "path" | "category"> & {
  description?: string;
  group?: string;
  keyword?: string;
};

const aliases: Record<string, string> = {
  "google-review-qr-code-generator": "reviews sign feedback google maps link",
  "barcode-label-generator": "batch inventory labels code 128 code 39 printing",
  "pdf417-barcode-generator": "pdf 417 stacked barcode",
  "local-business-schema-generator": "json ld markup structured data",
  "bolt-to-wrench-size-chart": "socket hex wrench sizes",
  "janka-wood-hardness-chart": "flooring rating scale hardwood",
  "v-belt-size-chart": "drive belts profiles",
  "retaining-wall-calculator": "cost blocks caps price landscaping",
  "weld-symbol-chart": "welding symbols fillet groove",
  "metal-gauge-chart": "sheet aluminum stainless thickness",
  "gross-annual-income-calculator": "salary paycheck wages yearly",
  "seer-savings-calculator": "seer2 hvac energy air conditioning",
  "bolt-grade-chart": "sae markings strength",
  "c-channel-size-chart": "steel sizes dimensions",
  "horsepower-calculator": "hp torque rpm",
  "tank-volume-calculator": "water gallons capacity horizontal cylinder",
  "pipe-size-chart": "steel pipe schedule 10 40 80 comparison",
  "pex-tubing-size-chart": "pex pipe sizes diameters",
  "npt-thread-dimensions-chart": "npt pipe thread size pitch tpi",
  "water-pressure-calculator": "hydrostatic water head",
  "plumbing-invoice-template": "plumber billing service",
  "feet-and-inches-calculator": "ft in inch fractions ruler",
  "square-footage-calculator": "sq ft sqft area square feet",
  "board-foot-calculator": "board feet timber",
  "quotation-generator": "quote maker",
  "estimate-generator": "bid maker",
  "profit-margin-calculator": "profitability",
  "drywall-calculator": "sheetrock plasterboard",
  "roofing-calculator": "shingles",
  "invoice-generator": "bill maker",
};

function normalize(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function searchTools<T extends SearchItem>(
  items: T[],
  query: string,
): T[] {
  const phrase = normalize(query);
  if (!phrase) return items;
  const words = phrase.split(" ").filter((word) => word !== "and");
  const hits = [];
  for (const item of items) {
    const name = normalize(item.name);
    const slug = item.path.split("/").at(-1)!;
    const keywords = normalize(
      [name, aliases[slug], item.keyword, item.category].join(" "),
    );
    const text = normalize([keywords, item.description, item.group].join(" "));
    if (
      !words.every((word) =>
        word.length <= 2 && words.length > 1
          ? text.split(" ").includes(word)
          : text.includes(word),
      )
    )
      continue;
    let score = 0;
    if (name === phrase) score = 5;
    else if (name.startsWith(phrase)) score = 4;
    else if (name.includes(phrase)) score = 3;
    else if (words.every((word) => name.includes(word))) score = 2;
    else if (words.every((word) => keywords.includes(word))) score = 1;
    hits.push({ item, score });
  }
  return hits.sort((a, b) => b.score - a.score).map((hit) => hit.item);
}
