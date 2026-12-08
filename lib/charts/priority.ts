import type { Chart } from "./types";

const nist = { title: "NIST: conversion factors for length", url: "https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors" };
const gcd = (a: number, b: number): number => b ? gcd(b, a % b) : a;
const fractionRows = Array.from({ length: 64 }, (_, i) => {
  const n = i + 1, divisor = gcd(n, 64), inches = n / 64;
  return [n === 64 ? "1" : `${n / divisor}/${64 / divisor}`, inches.toFixed(6).replace(/0+$/, "").replace(/\.$/, ""), (inches * 25.4).toFixed(4)];
});
const numberRows: [string, number][] = [["#80", 0.0135], ["#60", 0.04], ["#40", 0.098], ["#30", 0.1285], ["#21", 0.159], ["#7", 0.201], ["#1", 0.228], ["A", 0.234], ["E", 0.25], ["F", 0.257], ["Z", 0.413]];
const drill: Chart = {
  id: "drill-bit-size-chart", name: "Drill Bit Size Chart", group: "Fasteners & workshop", keyword: "drill bit size chart",
  description: "Compare common fractional, numbered and letter drill diameters in inches and millimeters.",
  snippet: "Find fractional drill bit diameters from 1/64 to 1 inch plus selected number and letter sizes, with decimal inch and millimeter equivalents.",
  related: ["inches-to-millimeters-chart", "fraction-to-decimal-chart", "length-conversion"],
  intro: "Find the fractional, numbered or letter designation, then compare its nominal diameter in inches and millimeters. A 1/4 inch bit is exactly 6.35 mm; nearby metric sizes are not automatically interchangeable.",
  scope: { region: "US fractional, number and letter drill designations; international millimeter equivalents.", standard: "Fractional inch arithmetic and selected nominal drill designations from the linked supplier chart.", edition: "Supplier drill naming chart; inch-to-millimeter conversion uses the international inch.", limits: "Selected number and letter sizes only. Values describe nominal diameters, not hole tolerance, tap drill selection or a guarantee of fit." },
  tables: [
    { title: "Fractional drill diameters in 1/64-inch steps", headers: ["Fraction (in)", "Decimal (in)", "Diameter (mm)"], rows: fractionRows, note: "Fractions are reduced. Millimeters are rounded to four decimal places." },
    { title: "Selected number and letter drills", headers: ["Designation", "Nominal diameter (in)", "Diameter (mm)"], rows: numberRows.map(([label, inches]) => [label, inches.toFixed(4), (inches * 25.4).toFixed(4)]), note: "Numbers and letters name nominal diameters; close values should not be treated as exact matches." },
  ],
  howTo: ["Find the designation printed on the bit or specified on the drawing.", "Read its nominal diameter and compare the millimeter equivalent; verify fit and tolerances against the job specification."],
  faq: [["Is a 1/4 inch bit the same as 6 mm?", "No. A quarter inch is 6.35 mm, which is 0.35 mm larger."], ["Does this table identify the correct tap drill?", "No. Tap drill selection depends on the thread, material and desired thread engagement; follow the tap manufacturer's specification."]],
  sources: [{ title: "Fastener SuperStore: drill bit naming chart", url: "https://www.fastenersuperstore.com/fastener-guides/drill-bit-naming-guide" }, nist],
};
const roof: Chart = {
  id: "roof-pitch-chart", name: "Roof Pitch Chart", group: "Roofing & exterior", keyword: "roof pitch chart",
  description: "Compare roof rise per 12 inches of horizontal run with slope angle, grade and roof area factor.",
  snippet: "Look up common roof pitches from 1:12 through 12:12 with slope degrees, percent grade and slope factors for roof area estimates.",
  related: ["roof-pitch", "roofing", "roof-pitch-formula", "roof-area-formula"],
  intro: "Roof pitch is expressed here as vertical rise over 12 units of horizontal run. For example, 6:12 has a 50% grade, a 26.565° angle and a slope factor of about 1.118.",
  scope: { region: "International; pitch values use equal units for rise and horizontal run.", standard: "Right-triangle geometry using rise divided by horizontal run.", edition: "Calculated from the US Geological Survey slope definitions.", limits: "Area factor applies to a plane of constant pitch and its own horizontal projection. Valleys, hips, dormers and overhangs require separate measurement." },
  tables: [{ title: "Roof pitch, angle and area factor", headers: ["Rise : 12 run", "Angle (degrees)", "Grade (%)", "Slope factor"], rows: Array.from({length: 12}, (_, i) => {const rise=i+1, ratio=rise/12;return [`${rise}:12`, (Math.atan(ratio)*180/Math.PI).toFixed(3), (ratio*100).toFixed(2), Math.hypot(1,ratio).toFixed(4)];}), note: "Angle = arctan(rise/12). Grade = 100 × rise/12. Factor = √(1 + (rise/12)²)." }],
  howTo: ["Measure vertical rise and horizontal run, then scale the rise to a 12-unit run.", "Read the angle and multiply the horizontal projection of that roof plane by the slope factor."],
  faq: [["Does 6:12 mean 50% slope?", "Yes. Six units of rise divided by 12 units of horizontal run is 0.5, or 50%."], ["Can one factor calculate a complex roof?", "Calculate each distinct plane separately and account for overhangs, hips and openings rather than applying one factor to an entire complex roof."]],
  sources: [{ title: "US Geological Survey: percent slope and slope angle", url: "https://www.usgs.gov/educational-resources/determine-percent-slope-and-angle-slope" }],
};
const markupMargin: Chart = {
  id: "markup-vs-margin-chart",
  name: "Markup vs Margin Chart",
  group: "Business pricing",
  keyword: "markup vs margin chart",
  description: "Compare markup on cost with profit margin on selling price.",
  snippet: "Convert markup percentages to equivalent profit margins and see the selling price on a $100 cost with a searchable comparison table.",
  related: ["markup-calculator", "profit-margin-calculator", "service-pricing-calculator"],
  intro: "Markup divides profit by cost. Margin divides that same profit by selling price. For a $100 cost and a $125 selling price, the markup is 25% and the margin is 20%.",
  scope: {
    region: "Any currency. Table examples use dollars.",
    standard: "Price, cost and gross profit arithmetic.",
    edition: "Calculated comparison using the stated cost basis.",
    limits: "Margin reflects the cost basis entered. Fees, taxes and overhead only affect the result if included in that basis.",
  },
  tables: [{
    title: "Markup and margin on a $100 cost",
    headers: ["Markup (%)", "Margin (%)", "Selling price ($)"],
    rows: [0, 10, 20, 25, 30, 50, 75, 100, 150, 200].map((markup) => [
      String(markup),
      (100 * markup / (100 + markup)).toFixed(2),
      (100 + markup).toFixed(2),
    ]),
    note: "Margin (%) = 100 × markup (%) ÷ (100 + markup (%)).",
  }],
  howTo: ["Find the markup you apply to cost and read its equivalent margin.", "For a target margin, divide cost by one minus the margin expressed as a decimal."],
  faq: [["Are 25% markup and 25% margin equivalent?", "No. A 25% markup yields 20% margin. A 25% margin requires about 33.33% markup."], ["Can markup exceed 100%?", "Yes. A 100% markup doubles cost and gives 50% margin."]],
  sources: [{ title: "University of Maine Cooperative Extension: Basic pricing strategies", url: "https://extension.umaine.edu/publications/3000e/" }],
};
export const charts: Chart[] = [drill, roof, markupMargin];
