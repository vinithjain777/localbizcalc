import type { FormulaGuide } from "./types";

import { airChanges, ventilationSource } from "../extras/packs/volume-estimates";

export const formulas: FormulaGuide[] = [
  {
    id: "air-changes-per-hour-formula", name: "Air Changes per Hour Formula",
    group: "HVAC & building conditions", keyword: "air changes per hour formula",
    description: "Convert measured airflow to an hourly volume, then divide by room volume.",
    snippet: "Calculate air changes per hour using room volume and measured airflow. See when to multiply by 60 and follow a worked CFM example.",
    related: ["air-changes-per-hour-calculator", "cubic-feet-calculator"],
    intro: "Divide the air volume delivered in one hour by the room volume. When airflow is in CFM, multiply it by 60 before dividing.",
    equations: airChanges.method.equations,
    variables: [["V", "Room volume", "ft³ or m³"], ["Q_h", "Hourly airflow", "ft³/h or m³/h"], [String.raw`Q_{\mathrm{cfm}}`, "Airflow in US units", "ft³/min"]],
    example: "An enclosed room measuring 15 × 15 × 8 feet has a volume of 1,800 ft³. An airflow of 150 CFM delivers 9,000 ft³ per hour, so the rate is 9,000 ÷ 1,800 = 5 ACH.",
    applications: ["Compare measured airflow with the volume of a room.", "Calculate outdoor-air ACH when the outdoor-air portion is known."],
    mistakes: ["Applying the 60 multiplier to an hourly airflow.", "Using total supply flow as outdoor-air flow.", "Interpreting ACH alone as proof of adequate ventilation."],
    faq: [["Does this account for uneven mixing?", "No. The formula compares total airflow and volume."], ["How do I calculate room volume?", "For a rectangular room with a flat ceiling, multiply its length, width and height in matching units."]],
    sources: [ventilationSource],
  },
  {
    id: "percent-slope-formula",
    name: "Percent Slope Formula",
    group: "Measurements & conversions",
    keyword: "percent slope formula",
    description: "Find percent grade from vertical change and horizontal run, and convert the result to degrees.",
    snippet: "Calculate percent slope from vertical rise and horizontal run, convert grade to degrees, and see a worked example for a descending grade.",
    related: ["slope-calculator", "roof-pitch-calculator", "roof-pitch-chart"],
    intro: "Percent slope is the signed vertical change divided by the horizontal run, multiplied by 100. A rise of 2 feet over a horizontal run of 40 feet gives a 5% grade.",
    equations: [
      ["Percent grade", String.raw`g=100\frac{\Delta h}{r}`],
      ["Angle in degrees", String.raw`\theta=\frac{180}{\pi}\arctan(g/100)`],
    ],
    variables: [["g", "Grade", "%"], [String.raw`\Delta h`, "Signed vertical elevation change", "ft or m"], ["r", "Positive horizontal run", "same unit as rise"], [String.raw`\theta`, "Angle relative to horizontal", "degrees"]],
    example: "A path drops 3 feet over 60 horizontal feet. Divide −3 by 60 to get −0.05, then multiply by 100 for −5%. The angle is about −2.86°.",
    applications: ["Compare the slope of straight path or driveway segments.", "Convert between a measured grade and its angle before comparing drawings."],
    mistakes: ["Using distance along the slope as the horizontal run.", "Dividing measurements expressed in different units.", "Reading 5% as five degrees."],
    faq: [["Can slope exceed 100%?", "Yes. A vertical change larger than the horizontal run gives a grade magnitude above 100%."], ["What happens on a vertical face?", "The horizontal run is zero, so percent grade is undefined."]],
    sources: [{ title: "USGS: Percent and angle of slope", url: "https://www.usgs.gov/educational-resources/determine-percent-slope-and-angle-slope" }],
  },
  {
    id: "pipe-volume-formula",
    name: "Pipe Volume Formula",
    group: "Measurements & conversions",
    keyword: "pipe volume formula",
    description: "Calculate full pipe capacity from its actual inside diameter and length.",
    snippet: "Find full pipe volume from inside diameter and length using the cylinder formula, then convert cubic feet to US gallons or cubic meters to liters.",
    related: ["pipe-volume-calculator", "cubic-feet-calculator", "gallons-to-liters-chart"],
    intro: "A full straight pipe holds the volume of a cylinder. Divide its inside diameter by two, square that radius, multiply by π, then multiply by the pipe length.",
    equations: [
      ["Inside diameter from outside dimensions", String.raw`d=D-2t`],
      ["Full pipe capacity", String.raw`V=\pi(d/2)^2 L`],
    ],
    variables: [["D", "Outside diameter", "ft or m"], ["t", "Wall thickness", "same unit as diameter"], ["d", "Inside diameter", "ft or m"], ["L", "Length of this pipe segment", "same unit as diameter"], ["V", "Full internal capacity", "ft³ or m³"]],
    example: "A pipe with a 0.10 m inside diameter and a 10 m length holds π × 0.05² × 10 = 0.07854 m³, or about 78.54 L. Add the volumes of separate segments if the diameter changes.",
    applications: ["Estimate liquid needed to fill a known straight pipe run.", "Compare capacity when pipes have different wall thicknesses."],
    mistakes: ["Using nominal size or outside diameter as the bore.", "Mixing inches and feet in the cylinder formula.", "Treating full capacity as the volume in a partly filled pipe."],
    faq: [["Does flow rate affect capacity?", "No. Full geometric capacity depends on bore and length. Flow rate affects fill time."], ["What if fittings occupy part of the run?", "Estimate fittings separately if the required accuracy makes their contribution material."]],
    sources: [{ title: "OpenStax: Cylinder volume", url: "https://openstax.org/books/prealgebra-2e/pages/9-6-solve-geometry-applications-volume-and-surface-area" }],
  },
];

