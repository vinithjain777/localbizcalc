import type { Chart } from "./types";
import { charts as fasteners } from "./fasteners";
import { charts as finishing } from "./finishing";
import { charts as lumberRoofing } from "./lumber-roofing";
import { charts as roofing } from "./roofing";
import { charts as conversions } from "./conversions";
import { charts as priority } from "./priority";

export const charts: Chart[] = [
  ...fasteners,
  ...finishing,
  ...lumberRoofing,
  ...roofing,
  ...conversions,
  ...priority,
];
export const chartById: Record<string, Chart> = Object.fromEntries(
  charts.map((c) => [c.id, c]),
);
