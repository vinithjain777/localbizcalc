export type FormulaGuide = {
  /** Full slug, ending in "-formula"; the page lives at /formulas/<id>/. */
  id: string;
  name: string;
  group: string;
  keyword: string;
  description: string;
  /** Meta description, 110-170 characters. */
  snippet: string;
  /** Tool ids or slugs; the matching calculator should come first. */
  related: string[];
  intro: string;
  equations: [string, string][];
  /** [KaTeX symbol, meaning, unit] */
  variables: [string, string, string][];
  /** Worked example with numbers that a test re-computes. */
  example: string;
  applications: string[];
  mistakes: string[];
  faq: [string, string][];
  sources: { title: string; url: string }[];
};
