// A stock count very close to an integer can be a unit-conversion artifact.
export function wholeUnits(quantity: number) {
  const nearest = Math.round(quantity);
  return nearest > 0 &&
    Math.abs(quantity - nearest) <= 4 * Number.EPSILON * Math.max(1, quantity)
    ? nearest
    : Math.ceil(quantity);
}
const measureFormatter = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 4,
});
const smallMeasureFormatter = new Intl.NumberFormat("en-US", {
  maximumSignificantDigits: 5,
});
export function readable(value: number) {
  if (value !== 0 && Math.abs(value) < 0.0001) return value.toExponential(3);
  if (Math.abs(value) < 0.1) return smallMeasureFormatter.format(value);
  return measureFormatter.format(value);
}
export type CostRow = {
  name: string;
  quantity: number;
  unit: string;
  rate: number;
  amount: number;
};
export type ResultLine = { label: string; value: number | null; unit: string; display?: string };
export type CalculationReport = {
  lines: ResultLine[];
  amount: number;
  primary: string;
  steps: string[];
  costs: CostRow[];
};
