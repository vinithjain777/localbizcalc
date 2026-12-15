import { n, select } from "../../calc-fields";
import type { Ctx } from "../../calc-ctx";
import type { ExtraCalc } from "../types";

// Roadmap names this pack merged into another calculator: { "roadmap-id": "covering-id" }.
export const covers: Record<string, string> = {};
const source = { title: "NIST Guide to the SI, Appendix B: conversion factors", url: "https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors" };
type Unit = [string, number];
type Converter = { id: string; label: string; units: Unit[]; description: string; note: string; related: string[]; exampleValue: number };
const conversionFormat = new Intl.NumberFormat("en-US", { maximumSignificantDigits: 12 });
const nice = (x: number) => Math.abs(x) > 0 && Math.abs(x) < 1e-8
  ? x.toExponential(8)
  : conversionFormat.format(x);
function linear(t: Converter): ExtraCalc {
  const name = t.label + " Calculator";
  const names = t.units.map(([unit]) => unit);
  const [first, second] = names;
  const factor = (from: string, to: string) => t.units.find(([u]) => u === from)![1] / t.units.find(([u]) => u === to)![1];
  const sample = t.exampleValue * factor(first, second);
  const rows: [string, string][] = [1, 10, 100].map((value) => [`${value} ${first}`, `${nice(value * factor(first, second))} ${second}`]);
  return {
    id: t.id, name, group: "Measurements & conversions", category: "construction-calculators",
    keyword: name.toLowerCase(), description: t.description,
    snippet: `${t.description} Choose source and target units, see the conversion factor and check a worked example.`,
    related: t.related,
    spec: { fields: [n("value", "Measured value", t.exampleValue), select("from", "Convert from", names), { ...select("to", "Convert to", names), initial: second }], tip: "Choose the source and target units explicitly. Enter the measured value without rounding it first." },
    help: { value: "Nonnegative quantity to convert. Keep its original measurement precision in mind.", from: "Unit used for the input measurement.", to: "Unit you want in the result." },
    settings: { advanced: [], secondary: "Input value", estimate: false, measure: `Enter a value in the selected ${t.label.toLowerCase()} source unit, then choose a target unit.`, scope: `${t.note} The converter changes units only; it does not certify a material or design.` },
    compute: (c) => {
      const value = c.num("value"), from = c.v.from, to = c.v.to, k = factor(from, to), result = value * k;
      c.line("Input value", value, from, `${nice(value)} ${from}`);
      c.main("Converted value", result, to, `${nice(result)} ${to}`);
      c.line("Conversion factor", k, `${to}/${from}`, `${nice(k)} ${to}/${from}`);
      c.step(`${nice(value)} ${from} × ${nice(k)} ${to}/${from} = ${nice(result)} ${to}.`);
      c.step(`Reverse check: ${nice(result)} ${to} ÷ ${nice(k)} = ${nice(value)} ${from}.`);
    },
    diagram: (c) => { const value = c.num("value"), k = factor(c.v.from, c.v.to); return { kind: "bars", title: `${t.label} unit comparison`, description: "The same measured quantity written in two units.", caption: "Bar heights show numeric values in their labeled units, not different physical quantities.", labels: [`${nice(value)} ${c.v.from}`, `${nice(value * k)} ${c.v.to}`], ratios: [value, value * k] }; },
    guide: {
      formula: `Express each unit using the shared reference unit, then divide the source-unit factor by the target-unit factor. ${t.note}`,
      example: `${nice(t.exampleValue)} ${first} × ${nice(factor(first, second))} = ${nice(sample)} ${second}. The reverse conversion divides by the same factor.`,
      steps: ["Enter a nonnegative measured value.", `Select its source unit and the ${t.label.toLowerCase()} unit you need.`, "Read the converted amount and factor, retaining suitable measurement precision."],
      limits: `${t.note} This is a unit conversion, so it does not add waste, tolerances or material-specific assumptions.`,
      faq: [
        [`How do I convert ${first} to ${second}?`, `Multiply the value in ${first} by ${nice(factor(first, second))}. For example, ${nice(t.exampleValue)} ${first} converts to approximately ${nice(sample)} ${second}.`],
        [`How do I convert ${second} back to ${first}?`, `Choose ${second} as the source and ${first} as the target. The reverse multiplier is approximately ${nice(factor(second, first))}. Keep the full original reading until the final step.`],
      ],
    },
    method: {
      equations: [["Convert through reference units", String.raw`y=x\frac{f_{\mathrm{from}}}{f_{\mathrm{to}}}`], ["Reverse conversion", String.raw`x=y\frac{f_{\mathrm{to}}}{f_{\mathrm{from}}}`]],
      variables: [["x", "Input value in the selected source unit."], ["y", "Output value in the selected target unit."], [String.raw`f_{\mathrm{from}}`, "Number of shared reference units in one source unit."], [String.raw`f_{\mathrm{to}}`, "Number of shared reference units in one target unit."]],
      interpretation: `The output is the same ${t.label.toLowerCase()} expressed in another unit. ${t.note}`,
      referenceTitle: `Common ${first} to ${second} values`, referenceHeaders: [`Input (${first})`, `Output (${second})`], referenceRows: rows,
      mistakes: ["Selecting the wrong source unit for the number entered.", "Rounding the factor before multiplying a large measurement.", `Ignoring this conversion's scope: ${t.note}`],
      sources: [source],
    },
  };
}

const linearConverters: Converter[] = [
  { id: "angle-conversion", label: "Angle Conversion", units: [["degree", Math.PI / 180], ["radian", 1], ["turn", 2 * Math.PI]], exampleValue: 90, description: "Convert angle measures among degrees, radians and complete turns.", note: "The radian relationships use π; displayed decimals are approximations.", related: ["angle-conversion-chart", "roof-pitch"] },
  { id: "length-conversion", label: "Length Conversion", units: [["ft", 0.3048], ["m", 1], ["in", 0.0254], ["cm", 0.01], ["mm", 0.001]], exampleValue: 10, description: "Convert measured lengths among feet, meters, inches, centimeters and millimeters.", note: "Feet are international feet; the historical US survey foot is not an option.", related: ["feet-to-meters-chart", "linear-feet"] },
  { id: "weight-conversion", label: "Weight Conversion", units: [["lb", 0.45359237], ["kg", 1], ["oz", 0.028349523125], ["g", 0.001]], exampleValue: 10, description: "Convert mass between avoirdupois pounds, kilograms, ounces and grams.", note: "These are mass units, not pound-force or force conversion.", related: ["pounds-to-kilograms-chart", "gravel"] },
  { id: "pressure-conversion", label: "Pressure Conversion", units: [["psi", 6.894757293168], ["kPa", 1], ["bar", 100]], exampleValue: 30, description: "Convert pressure readings among psi, kilopascals and bar.", note: "Unit conversion does not establish safe operating pressure or equipment ratings.", related: ["pressure-conversion-chart", "pipe-volume"] },
  { id: "speed-conversion", label: "Speed Conversion", units: [["mph", 0.44704], ["km/h", 1 / 3.6], ["m/s", 1], ["ft/s", 0.3048]], exampleValue: 60, description: "Convert speed among miles per hour, kilometers per hour, meters per second and feet per second.", note: "Uses the international mile and foot; it does not model acceleration.", related: ["feet-to-meters-chart", "linear-feet"] },
  { id: "flow-rate-conversion", label: "Flow Rate Conversion", units: [["US gal/min", 3.785411784], ["L/min", 1], ["m³/h", 1000 / 60]], exampleValue: 10, description: "Convert volumetric flow among US gallons per minute, liters per minute and cubic meters per hour.", note: "US liquid gallons are used; actual flow depends on the system and conditions.", related: ["gallons-to-liters-chart", "pipe-volume"] },
];

const temperature: ExtraCalc = {
  id: "temperature-conversion", name: "Temperature Conversion Calculator", group: "Measurements & conversions", category: "construction-calculators",
  keyword: "temperature conversion calculator", description: "Convert temperatures among Fahrenheit, Celsius and kelvin with the required zero offsets.",
  snippet: "Convert Fahrenheit, Celsius and kelvin temperatures using exact offsets and scale factors, with absolute-zero validation and worked examples.",
  related: ["temperature-conversion-chart", "paint"],
  spec: { fields: [n("value", "Temperature", 68, undefined, -459.67, 1e9), select("from", "Convert from", ["°F", "°C", "K"]), { ...select("to", "Convert to", ["°F", "°C", "K"]), initial: "°C" }], tip: "Choose both temperature scales. A temperature reading differs from a temperature difference." },
  help: { value: "Temperature reading in the selected source scale, at or above absolute zero.", from: "Temperature scale used for the entered reading.", to: "Scale used for the converted reading." },
  settings: { advanced: [], secondary: "Input value", estimate: false, measure: "Read a temperature from the instrument and select its scale before converting.", scope: "Converts temperature readings using exact scale offsets. It does not check material application or process requirements." },
  compute: (c) => {
    const value = c.num("value"), from = c.v.from, to = c.v.to;
    const minimum = from === "K" ? 0 : from === "°C" ? -273.15 : -459.67;
    if (value < minimum) throw Error("Temperature cannot be below absolute zero.");
    const k = value === minimum ? 0 : kelvin(value, from);
    const result = from === to ? value : fromKelvin(k, to);
    c.line("Input value", value, from, `${nice(value)} ${from}`);
    c.main("Converted value", result, to, `${nice(result)} ${to}`);
    c.line("Temperature in kelvin", k, "K", `${nice(k)} K`);
    c.step(`Convert ${nice(value)} ${from} to ${nice(k)} K using the source scale offset.`);
    c.step(`Convert ${nice(k)} K to ${nice(result)} ${to} using the target scale offset.`);
  },
  diagram: (c) => { const k = kelvin(c.num("value"), c.v.from); return { kind: "bars", title: "Temperature scale comparison", description: "One temperature reading expressed in source and target scales.", caption: "Numeric bar heights use different scale origins; use the labeled result for comparison.", labels: [`${c.f(c.num("value"))} ${c.v.from}`, `${c.f(fromKelvin(k, c.v.to))} ${c.v.to}`], ratios: [Math.abs(c.num("value")), Math.abs(fromKelvin(k, c.v.to))] }; },
  guide: { formula: "Convert the source reading to kelvin, then convert kelvin to the target scale. Fahrenheit and Celsius require zero offsets, so they cannot be converted by multiplication alone.", example: "68 °F becomes (68 − 32) × 5/9 = 20 °C and 20 + 273.15 = 293.15 K.", steps: ["Enter a temperature reading.", "Choose its source scale and the target scale.", "Check the converted reading and absolute-zero validation."], limits: "Applies to temperature readings. For temperature differences, the 32 and 273.15 offsets cancel; use the scale ratio instead.", faq: [["Is −40 °F equal to −40 °C?", "Yes. That is the point where the two scales have the same numeric reading."], ["Can kelvin be negative?", "No. Absolute temperature below 0 K is rejected."]] },
  method: { equations: [["Fahrenheit to Celsius", String.raw`C=(F-32)\frac{5}{9}`], ["Celsius to kelvin", String.raw`K=C+273.15`], ["Kelvin to Fahrenheit", String.raw`F=(K-273.15)\frac{9}{5}+32`]], variables: [["F", "Temperature reading in degrees Fahrenheit."], ["C", "Temperature reading in degrees Celsius."], ["K", "Absolute temperature reading in kelvin."]], interpretation: "The result expresses the same thermal state on another scale; instrument error and physical conditions are separate.", referenceTitle: "Common temperature equivalents", referenceHeaders: ["°F", "°C"], referenceRows: [["32", "0"], ["68", "20"], ["212", "100"]], mistakes: ["Multiplying a Fahrenheit reading by 5/9 without first subtracting 32.", "Adding 273.15 to Fahrenheit rather than Celsius.", "Using reading offsets when converting a temperature difference."], sources: [{ title: "NIST SI Units: exact temperature conversion", url: "https://www.nist.gov/pml/owm/si-units-temperature" }] },
};
function kelvin(value: number, unit: string) { return unit === "K" ? value : unit === "°C" ? value + 273.15 : (value - 32) * 5 / 9 + 273.15; }
function fromKelvin(value: number, unit: string) { return unit === "K" ? value : unit === "°C" ? value - 273.15 : (value - 273.15) * 9 / 5 + 32; }
export const calcs: ExtraCalc[] = [...linearConverters.map(linear), temperature];

