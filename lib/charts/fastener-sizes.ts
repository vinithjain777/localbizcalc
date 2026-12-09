import { dimensions } from "../calc-fields";
import { rebarSizes, rebarSource } from "../rebar-sizes";
import type { Chart } from "./types";

const nails: Chart = {
  id: "nail-size-chart", name: "Nail Size Chart", group: "Fasteners & workshop", keyword: "nail size chart",
  description: "Compare shank diameters and lengths for common and box nails by penny size.",
  snippet: "Look up US penny nail sizes with lengths and shank diameters in inches and millimeters. Compare smooth box and bright common wire nails.",
  related: ["screw-size-chart", "drill-bit-size-chart", "inches-to-millimeters-chart"],
  intro: "Penny size identifies a traditional length family. An 8d common nail and an 8d smooth box nail are both 2½ inches long in these tables, but their shanks are 0.131 and 0.113 inches respectively.",
  scope: { region: "US penny sizes.", standard: "USDA Forest Products Laboratory Wood Handbook tables 8–1 and 8–2.", edition: "FPL–GTR–190, chapter 8.", limits: "Common and smooth box wire nails only. Verify the supplier’s actual dimensions and the required fastener specification for the job." },
  tables: [
    {
      title: "Bright common wire nails",
      headers: ["Penny size", "Length (in)", "Shank (in)", "Length (mm)", "Shank (mm)"],
      rows: nailRows([[6, 2, 0.113], [8, 2.5, 0.131], [10, 3, 0.148], [12, 3.25, 0.148], [16, 3.5, 0.162], [20, 4, 0.192], [30, 4.5, 0.207], [40, 5, 0.225], [50, 5.5, 0.244], [60, 6, 0.262]]),
    },
    {
      title: "Smooth box nails",
      headers: ["Penny size", "Length (in)", "Shank (in)", "Length (mm)", "Shank (mm)"],
      rows: nailRows([[3, 1.25, 0.076], [4, 1.5, 0.080], [5, 1.75, 0.080], [6, 2, 0.099], [7, 2.25, 0.099], [8, 2.5, 0.113], [10, 3, 0.128], [16, 3.5, 0.135], [20, 4, 0.148]]),
    },
  ],
  howTo: ["Look up the penny size in the table for the exact nail family.", "Compare shank diameter and length with the fastener spec."],
  faq: [["Is every 16d nail the same diameter?", "No. The listed common and box nails have different shank diameters, and other families can differ in both diameter and length."], ["Does the shank diameter include the nail head?", "No. It refers to the wire body below the head."]],
  sources: [{ title: "USDA Forest Products Laboratory Wood Handbook, chapter 8", url: "https://www.fpl.fs.usda.gov/documnts/fplgtr/fpl_gtr190.pdf#page=189" }],
};

function nailRows(values: [number, number, number][]) {
  return values.map(([size, length, diameter]) => [
    size + "d", String(length), diameter.toFixed(3), (length * 25.4).toFixed(2), (diameter * 25.4).toFixed(2),
  ]);
}

const screws: Chart = {
  id: "screw-size-chart", name: "Screw Size Chart", group: "Fasteners & workshop", keyword: "screw size chart",
  description: "Identify Unified inch and ISO metric machine screw diameters and coarse thread pitches.",
  snippet: "Look up nominal machine screw diameters, threads per inch and metric coarse pitch. Compare common Unified inch and ISO metric screw sizes.",
  related: ["nail-size-chart", "drill-bit-size-chart", "length-conversion"],
  intro: "A machine screw size has both a diameter and a thread pitch. A #8-32 screw has a nominal 0.164 in major diameter and 32 threads per inch. An M4 × 0.7 screw has a nominal 4 mm diameter and 0.7 mm thread pitch.",
  scope: { region: "US Unified inch and international ISO metric machine threads.", standard: "Nominal major diameters and selected coarse series listed by the manufacturer.", edition: "Supplier reference for ASME B1.1 and ISO 261.", limits: "Coarse pitches only. Diameter alone does not establish compatibility. Head dimensions, lengths, tolerances and load ratings depend on the product." },
  tables: [
    {
      title: "Common Unified coarse machine threads",
      headers: ["Size", "Major diameter (in)", "Major diameter (mm)", "Threads per inch"],
      rows: [
        ["#2", 0.086, 56], ["#4", 0.112, 40], ["#6", 0.138, 32], ["#8", 0.164, 32], ["#10", 0.190, 24], ["#12", 0.216, 24], ["1/4", 0.25, 20], ["5/16", 0.3125, 18], ["3/8", 0.375, 16], ["1/2", 0.5, 13],
      ].map(([size, diameter, tpi]) => [String(size), String(diameter), (Number(diameter) * 25.4).toFixed(3), String(tpi)]),
    },
    {
      title: "Common ISO metric coarse machine threads",
      headers: ["Size", "Major diameter (mm)", "Coarse pitch (mm)"],
      rows: [[2, 0.4], [2.5, 0.45], [3, 0.5], [4, 0.7], [5, 0.8], [6, 1], [8, 1.25], [10, 1.5], [12, 1.75]].map(([d, p]) => ["M" + d, String(d), String(p)]),
    },
  ],
  howTo: ["Identify the thread system and measure the outside thread diameter.", "Use a pitch gauge to confirm pitch or threads per inch before choosing a mating part."],
  faq: [["Can an M4 nut replace a #8-32 nut?", "No. Their diameters and pitches differ and the threads can bind."], ["What does the second number in M6 × 1 mean?", "The 1 is the 1 mm axial spacing between adjacent thread crests."]],
  sources: [{ title: "Prince Fastener metric and imperial screw dimensions", url: "https://princefastener.com/screw-size-chart-metric-imperial-conversion-guide/" }],
};

const rebar: Chart = {
  id: "rebar-size-chart", name: "Rebar Size Chart", group: "Concrete & masonry", keyword: "rebar size chart",
  description: "Look up nominal US reinforcing bar diameters and weights per foot and meter.",
  snippet: "Find nominal diameters and unit weights for US rebar sizes #3 through #18, with metric equivalents and a worked bar weight example.",
  related: ["rebar-calculator", "concrete-calculator", "steel-weight-calculator"],
  intro: "Rebar size is a nominal designation. A #4 bar has a 0.500 in nominal diameter and weighs 0.668 lb per foot. A 20 ft length therefore weighs about 13.36 lb.",
  scope: { region: "US inch-pound reinforcing bar designations.", standard: "Nominal ASTM inch-pound values from the supplier’s reference.", edition: "Re-Steel Supply Company published conversion table.", limits: "Nominal properties for quantity estimates. Diameter across ribs varies. Grade, spacing, laps, anchorage and design are outside this chart." },
  tables: [{
    title: "US reinforcing bars",
    headers: ["Bar size", "Nominal diameter (in)", "Diameter (mm, converted)", "Weight (lb/ft)", "Weight (kg/m, converted)"],
    rows: rebarSizes.map(([size, d, weight]) => [size, d.toFixed(3), (d * 25.4).toFixed(2), weight.toFixed(3), (weight * dimensions.weightPerLength[2]).toFixed(3)]),
    note: "Metric columns convert the displayed US nominal values. They are not metric bar designations.",
  }],
  howTo: ["Match the US bar number on the plans or tags.", "Multiply unit weight by total length using the corresponding measurement system."],
  faq: [["Can I identify rebar by measuring across the ribs?", "Use the bar markings or supplier documentation when possible. Rib-to-rib diameter can differ from the nominal diameter."], ["How much does a 20-foot #5 bar weigh?", "At 1.043 lb/ft it weighs approximately 20.86 lb."]],
  sources: [rebarSource],
};

export const charts = [nails, screws, rebar];
