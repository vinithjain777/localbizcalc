import type { Chart } from "./types";
import { charts as fasteners } from "./fasteners";
import { charts as finishing } from "./finishing";
import { charts as lumberRoofing } from "./lumber-roofing";
import { charts as roofing } from "./roofing";
import { charts as conversions } from "./conversions";
import { charts as priority } from "./priority";
import { charts as fastenerSizes } from "./fastener-sizes";
import { pipeSizeChart } from "./pipe-size";
import { materials } from "./materials";
import { plumbingCharts } from "./plumbing";
import { workshop } from "./workshop";
import { tradeCharts } from "./trade-reference";

export const charts: Chart[] = [
  ...fasteners,
  ...finishing,
  ...lumberRoofing,
  ...roofing,
  ...conversions,
  ...priority,
  ...fastenerSizes,
  pipeSizeChart,
  ...materials,
  ...plumbingCharts,
  ...workshop,
  ...tradeCharts,
];
export const chartById: Record<string, Chart> = Object.fromEntries(
  charts.map((c) => [c.id, c]),
);
