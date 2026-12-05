export type ChartTable = {
  title: string;
  headers: string[];
  rows: string[][];
  note?: string;
};
export type Chart = {
  /** Full slug, ending in "-chart"; the page lives at /charts/<id>/. */
  id: string;
  name: string;
  group: string;
  keyword: string;
  description: string;
  /** Meta description, 110-170 characters. */
  snippet: string;
  /** Tool ids or slugs; unresolved ids are dropped by the registry. */
  related: string[];
  intro: string;
  /** Country, standard, edition and limitations are shown on every chart. */
  scope: { region: string; standard: string; edition: string; limits: string };
  tables: ChartTable[];
  howTo: string[];
  faq: [string, string][];
  sources: { title: string; url: string }[];
};
