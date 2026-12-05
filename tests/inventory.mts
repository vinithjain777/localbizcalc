import { tools } from "../lib/registry";
import { extraById, extraCovers } from "../lib/extras";
import { calcGuides } from "../lib/calc-guides";

// The registry determines publication. A source or a passing test suite does
// not by itself establish an independent or qualified professional review.
const inventory = tools.map((tool) => {
  const id = tool.slug.replace(/-calculator$/, "");
  const extra = extraById[id];
  return {
    name: tool.name,
    category: tool.category,
    url: tool.path + "/",
    keyword: tool.keyword,
    method: extra?.guide.formula ?? calcGuides[tool.slug]?.formula ?? null,
    references: extra?.method.sources ?? [],
    testStatus: "See automated test suite; independent review not established by registry",
    publicationStatus: "registered for static export",
    related: tool.related,
  };
});
console.log(JSON.stringify({ generatedFrom: "lib/registry.ts", tools: inventory, coveredCalculatorNames: extraCovers }, null, 2));
