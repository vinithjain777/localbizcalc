import type { FormulaGuide } from "./types";
import { formulas as business } from "./business";
import { formulas as construction } from "./construction";
import { formulas as measurement } from "./measurement";

export const formulas: FormulaGuide[] = [
  ...business,
  ...construction,
  ...measurement,
];
export const formulaById: Record<string, FormulaGuide> = Object.fromEntries(
  formulas.map((f) => [f.id, f]),
);
