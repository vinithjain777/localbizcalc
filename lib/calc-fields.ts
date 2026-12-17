export type System = "US" | "Metric";
export type Data = Record<string, string>;
export type Inputs = {
  values: Data;
  rows: Record<string, Data[]>;
  system: System;
};
export type Dimension =
  | "length"
  | "small"
  | "area"
  | "volume"
  | "liquid"
  | "fluidOunce"
  | "coverage"
  | "areaPrice"
  | "volumePrice"
  | "liquidPrice"
  | "yard"
  | "yardPrice"
  | "tonnage"
  | "tonPrice"
  | "density"
  | "weight"
  | "flow"
  | "thousandGalPrice"
  | "linearPrice"
  | "pressure"
  | "speed"
  | "depth"
  | "acre"
  | "force"
  | "torque"
  | "power"
  | "hp"
  | "energy"
  | "weightPerLength"
  | "weightPerArea"
  | "airflow"
  | "weightPrice"
  | "rvalue";
// [US unit, metric unit, metric value of one US unit]. Prices use the inverse
// factor, so metric = US * factor holds for every dimension.
export const dimensions: Record<Dimension, [string, string, number]> = {
  length: ["ft", "m", 0.3048],
  small: ["in", "cm", 2.54],
  area: ["ft²", "m²", 0.09290304],
  volume: ["ft³", "m³", 0.028316846592],
  liquid: ["gal", "L", 3.785411784],
  fluidOunce: ["US fl oz", "mL", 29.5735295625],
  coverage: ["ft²/gal", "m²/L", 0.09290304 / 3.785411784],
  areaPrice: ["$/ft²", "$/m²", 1 / 0.09290304],
  volumePrice: ["$/ft³", "$/m³", 1 / 0.028316846592],
  liquidPrice: ["$/gal", "$/L", 1 / 3.785411784],
  yard: ["yd³", "m³", 0.764554857984],
  yardPrice: ["$/yd³", "$/m³", 1 / 0.764554857984],
  tonnage: ["ton", "tonne", 0.90718474],
  tonPrice: ["$/ton", "$/tonne", 1 / 0.90718474],
  density: ["lb/ft³", "kg/m³", 0.45359237 / 0.3048 ** 3],
  weight: ["lb", "kg", 0.45359237],
  flow: ["gal/min", "L/min", 3.785411784],
  thousandGalPrice: ["$/1,000 gal", "$/m³", 1 / 3.785411784],
  linearPrice: ["$/ft", "$/m", 1 / 0.3048],
  pressure: ["psi", "kPa", 6.894757293168],
  speed: ["ft/s", "m/s", 0.3048],
  depth: ["in", "mm", 25.4],
  acre: ["acre", "ha", 0.40468564224],
  force: ["lbf", "N", 4.4482216152605],
  torque: ["lbf·ft", "N·m", 1.3558179483314],
  power: ["BTU/h", "W", 0.29307107017222],
  hp: ["hp", "kW", 0.745699871582],
  energy: ["BTU", "kJ", 1.05505585262],
  weightPerLength: ["lb/ft", "kg/m", 1.48816394357],
  weightPerArea: ["lb/ft²", "kg/m²", 4.88242763638],
  airflow: ["ft³/min", "m³/h", 60 * 0.3048 ** 3],
  weightPrice: ["$/lb", "$/kg", 1 / 0.45359237],
  rvalue: ["R (ft²·°F·h/BTU)", "RSI (m²·K/W)", 0.1761101838],
};
export type Field = {
  key: string;
  label: string;
  initial: string;
  dim?: Dimension;
  min?: number;
  max?: number;
  integer?: boolean;
  choices?: string[];
  text?: boolean;
};
export type Group = {
  key: string;
  label: string;
  fields: Field[];
  initial: number;
};
export type Spec = { fields: Field[]; groups?: Group[]; tip?: string };
export function fieldBounds(field: Field, system: System) {
  const factor = field.dim && system === "Metric" ? dimensions[field.dim][2] : 1;
  return {
    min: (field.min ?? 0) * factor,
    max: (field.max ?? 1e12) * factor,
  };
}
export const n = (
  key: string,
  label: string,
  v: number,
  dim?: Dimension,
  min = 0,
  max = 1e12,
): Field => ({ key, label, initial: String(v), dim, min, max });
export const pos = (key: string, label: string, v: number, dim?: Dimension) =>
  n(key, label, v, dim, 0.000000001);
export const count = (k: string, l: string, v: number, min = 1): Field => ({
  ...n(k, l, v, undefined, min, 10000000),
  integer: true,
});
export const pct = (k: string, l: string, v: number, max = 100) =>
  n(k, l, v, undefined, 0, max);
export const select = (
  key: string,
  label: string,
  choices: string[],
): Field => ({
  key,
  label,
  initial: choices[0],
  choices,
});
export const txt = (key: string, label: string, initial: string): Field => ({
  key,
  label,
  initial,
  text: true,
});
export const g = (
  key: string,
  label: string,
  fields: Field[],
  initial = 1,
): Group => ({ key, label, fields, initial });
