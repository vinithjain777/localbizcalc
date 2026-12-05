import type { Chart } from "./types";

const nist = {
  title: "NIST Guide to the SI, Appendix B: conversion factors",
  url: "https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors",
};
const nistTemperature = {
  title: "NIST SI Units: exact temperature conversion",
  url: "https://www.nist.gov/pml/owm/si-units-temperature",
};
const fmt = (n: number) => new Intl.NumberFormat("en-US", { maximumFractionDigits: 6 }).format(n);
type Conversion = {
  id: string; name: string; from: string; to: string; factor: number;
  inputs: number[]; description: string; note: string; related: string[];
};
function linear(c: Conversion): Chart {
  const result = (x: number) => fmt(x * c.factor);
  return {
    id: c.id + "-chart", name: c.name + " Chart", group: "Units & measurements",
    keyword: c.name.toLowerCase() + " chart", description: c.description,
    snippet: `${c.description} See common values, conversion factors and a downloadable reference table.`,
    related: c.related,
    intro: `${c.description} Multiply the ${c.from} value by ${fmt(c.factor)} to obtain ${c.to}. The table shows rounded display values; keep the full factor for intermediate calculations.`,
    scope: {
      region: "International; US customary values use the international foot and US liquid gallon where relevant.",
      standard: "NIST Guide to the SI, Appendix B conversion factors.",
      edition: "Online NIST SP 811 appendix; factors checked against the linked source.",
      limits: c.note,
    },
    tables: [{
      title: `${c.from} to ${c.to}`, headers: [`Input (${c.from})`, `Output (${c.to})`],
      rows: c.inputs.map((v) => [fmt(v), result(v)]),
      note: `Formula: ${c.to} = ${c.from} × ${fmt(c.factor)}. ${c.note}`,
    }],
    howTo: [
      `Find your ${c.from} value in the first column or multiply it by the stated factor.`,
      `Read the matching ${c.to} value in the second column; round only to the precision your measurement supports.`,
    ],
    faq: [
      [`How do I convert ${c.to} back to ${c.from}?`, `Divide the ${c.to} value by ${fmt(c.factor)}.`],
      ["Why might a calculator display a slightly different last digit?", "The table rounds to six decimal places, while calculation code can retain more digits."],
    ],
    sources: [nist],
  };
}
const linearCharts: Conversion[] = [
  {
    id: "cubic-feet-to-cubic-yards", name: "Cubic Feet to Cubic Yards", from: "ft³", to: "yd³", factor: 1 / 27,
    inputs: [1, 5, 10, 27, 54, 100], related: ["cubic-feet", "cubic-yards"],
    description: "Convert measured cubic feet to cubic yards for bulk-material orders using 27 cubic feet per cubic yard.",
    note: "A cubic yard is exactly 27 cubic feet; this table does not add waste or round to truckload sizes.",
  },
  {
    id: "feet-to-meters", name: "Feet to Meters", from: "ft", to: "m", factor: 0.3048,
    inputs: [1, 3, 10, 25, 50, 100], related: ["linear-feet", "feet-and-inches"],
    description: "Convert lengths from international feet to meters with the exact 0.3048 meter per foot definition.",
    note: "Uses the international foot, not the historical US survey foot.",
  },
  {
    id: "gallons-to-liters", name: "Gallons to Liters", from: "US gal", to: "L", factor: 3.785411784,
    inputs: [0.5, 1, 2, 5, 10, 55], related: ["pool-volume", "pipe-volume"],
    description: "Convert US liquid gallons to liters for water, paint and container volumes.",
    note: "Uses the US liquid gallon; an Imperial gallon is a different volume.",
  },
  {
    id: "inches-to-millimeters", name: "Inches to Millimeters", from: "in", to: "mm", factor: 25.4,
    inputs: [0.125, 0.25, 0.5, 1, 6, 12], related: ["feet-and-inches", "linear-feet"],
    description: "Convert decimal inches to millimeters using the exact 25.4 millimeters per inch definition.",
    note: "Convert a fraction to a decimal first, then multiply by 25.4.",
  },
  {
    id: "pounds-to-kilograms", name: "Pounds to Kilograms", from: "lb", to: "kg", factor: 0.45359237,
    inputs: [1, 5, 10, 25, 50, 100], related: ["concrete-block", "gravel"],
    description: "Convert avoirdupois pounds to kilograms using the exact mass conversion factor.",
    note: "These are mass units; pound-force is a separate force unit.",
  },
  {
    id: "pressure-conversion", name: "Pressure Conversion", from: "psi", to: "kPa", factor: 6.894757293168,
    inputs: [1, 10, 30, 60, 100, 150], related: ["pipe-volume", "pool-volume"],
    description: "Compare pounds-force per square inch with kilopascals for pressure readings.",
    note: "Converts pressure units only; it does not rate pipes or equipment for safe operating pressure.",
  },
  {
    id: "square-feet-to-square-meters", name: "Square Feet to Square Meters", from: "ft²", to: "m²", factor: 0.09290304,
    inputs: [1, 10, 100, 250, 500, 1000], related: ["square-footage", "flooring"],
    description: "Convert measured square feet to square meters for area takeoffs and material coverage.",
    note: "The factor is the square of the international foot conversion; no waste allowance is included.",
  },
];

const angle: Chart = {
  id: "angle-conversion-chart", name: "Angle Conversion Chart", group: "Units & measurements",
  keyword: "angle conversion chart", description: "Compare degrees and radians for common angles used in layout and slope calculations.",
  snippet: "Look up common angles in degrees and radians, including 30°, 45° and 90°, with a precise conversion formula and downloadable table.",
  related: ["roof-pitch", "square-footage"],
  intro: "A complete turn is 360 degrees or 2π radians. Convert degrees to radians by multiplying by π/180; reverse with 180/π.",
  scope: { region: "International", standard: "SI angular unit (radian) and degree conversion", edition: "NIST SP 811 online appendix", limits: "Displayed radians are rounded; trigonometric calculations should use the unrounded angle." },
  tables: [{ title: "Degrees and radians", headers: ["Degrees", "Radians", "Exact form"], rows: [["0°", "0", "0"], ["15°", fmt(Math.PI / 12), "π/12"], ["30°", fmt(Math.PI / 6), "π/6"], ["45°", fmt(Math.PI / 4), "π/4"], ["60°", fmt(Math.PI / 3), "π/3"], ["90°", fmt(Math.PI / 2), "π/2"], ["180°", fmt(Math.PI), "π"]], note: "Radians = degrees × π/180. The exact forms avoid rounding error." }],
  howTo: ["Locate the angle in degrees or multiply a different angle by π/180.", "Use the exact form when calculating a slope or trigonometric function."],
  faq: [["How many radians make a full turn?", "A full 360° turn is 2π radians."], ["Can I use degrees directly in a function expecting radians?", "No. Convert to radians first or switch the calculator's angle mode."]],
  sources: [nist],
};

const fraction: Chart = {
  id: "fraction-to-decimal-chart", name: "Fraction to Decimal Chart", group: "Units & measurements",
  keyword: "fraction to decimal chart", description: "Read common inch fractions as decimal inches and millimeters.",
  snippet: "Convert common inch fractions from sixteenths through whole inches to decimal inches and millimeters using exact arithmetic and inch definitions.",
  related: ["feet-and-inches", "linear-feet"],
  intro: "Divide the numerator by the denominator for decimal inches. Multiply decimal inches by 25.4 for millimeters. For example, 3/8 in is 0.375 in or 9.525 mm.",
  scope: { region: "International", standard: "Exact arithmetic and 25.4 mm per international inch", edition: "NIST SP 811 online appendix", limits: "Read the smallest graduation on your actual measuring tool; tabulated precision does not imply measurement accuracy." },
  tables: [{ title: "Common inch fractions", headers: ["Fraction (in)", "Decimal (in)", "Millimeters"], rows: [[1,16],[1,8],[3,16],[1,4],[5,16],[3,8],[1,2],[5,8],[3,4],[7,8],[1,1]].map(([a,b]) => [`${a}/${b}`, fmt(a / b), fmt(a / b * 25.4)]), note: "Decimal inches = numerator ÷ denominator; millimeters = decimal inches × 25.4." }],
  howTo: ["Match the fraction on your tape or drawing to the first column.", "Use decimal inches for decimal-only inputs or millimeters for metric dimensions."],
  faq: [["Is 3/8 inch exactly 0.375 inch?", "Yes. Dividing 3 by 8 gives exactly 0.375."], ["Does a long decimal mean my tape is that accurate?", "No. Round the converted result to the precision supported by the original measurement."]],
  sources: [nist],
};

const temperature: Chart = {
  id: "temperature-conversion-chart", name: "Temperature Conversion Chart", group: "Units & measurements",
  keyword: "temperature conversion chart", description: "Compare Fahrenheit, Celsius and kelvin at familiar reference temperatures.",
  snippet: "Look up Fahrenheit, Celsius and kelvin equivalents for freezing, room and boiling temperatures using exact conversion equations from NIST.",
  related: ["paint", "concrete"],
  intro: "Celsius equals (Fahrenheit − 32) × 5/9. Kelvin equals Celsius + 273.15. Temperature differences use a different conversion because the zero offsets cancel.",
  scope: { region: "International", standard: "NIST exact temperature conversion", edition: "NIST SI Units: Temperature online table", limits: "Water boiling and freezing points vary with pressure and composition; listed temperatures are unit conversions, not process specifications." },
  tables: [{ title: "Common temperatures", headers: ["Fahrenheit (°F)", "Celsius (°C)", "Kelvin (K)"], rows: [0,32,50,68,77,100,212].map((f) => { const c=(f-32)*5/9; return [fmt(f),fmt(c),fmt(c+273.15)]; }), note: "°C = (°F − 32) × 5/9; K = °C + 273.15." }],
  howTo: ["Find a Fahrenheit reading in the first column or use the equation for another temperature.", "Read Celsius or kelvin in the matching row, keeping the measurement precision appropriate to your instrument."],
  faq: [["Is a temperature difference converted the same way?", "For differences, multiply °F change by 5/9; do not subtract 32."], ["Is 0 °C equal to 273.15 K?", "Yes, by the exact Celsius–kelvin offset."]],
  sources: [nistTemperature],
};

export const charts: Chart[] = [...linearCharts.map(linear), angle, fraction, temperature];

