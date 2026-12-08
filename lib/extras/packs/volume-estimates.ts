import { n, pos } from "../../calc-fields";
import type { ExtraCalc } from "../types";
import { tex } from "../shared";

export const covers: Record<string, string> = {};
export const ventilationSource = {
  title: "CDC/NIOSH: Calculating air changes per hour",
  url: "https://www.cdc.gov/niosh/ventilation/prevention/aim-for-5.html",
};
const concreteWeight: ExtraCalc = {
  id: "concrete-weight",
  name: "Concrete Weight Calculator",
  group: "Concrete & masonry",
  category: "construction-calculators",
  keyword: "concrete weight calculator",
  description: "Estimate concrete weight from a known volume and the mix density.",
  snippet: "Convert a measured concrete volume and mix density into pounds, kilograms, US short tons and metric tonnes. Includes worked examples and density guidance.",
  related: ["concrete", "concrete-slab", "weight-conversion"],
  spec: { fields: [
    pos("volume", "Concrete volume", 27, "volume"),
    pos("density", "Concrete density", 150, "density"),
  ] },
  help: { volume: "Enter the total solid concrete volume, excluding voids.", density: "Use the mix or product data. The default of 150 lb/ft³ is an illustrative estimating value." },
  settings: { advanced: [], secondary: "US short tons", estimate: false, measure: "Get concrete volume from the pour or piece dimensions first. Check whether the stated density includes reinforcement.", scope: "Volume and density estimate only. It does not establish a safe lifting load, transport limit or structural dead load." },
  compute: (c) => {
    const pounds = c.us("volume") * c.us("density");
    c.main("Estimated weight", c.out("weight", pounds), c.unit("weight"));
    c.line("US short tons", pounds / 2000, "short tons");
    c.line("Metric tonnes", pounds * 0.45359237 / 1000, "t");
    c.step(`${c.f(c.num("volume"))} ${c.unit("volume")} × ${c.f(c.num("density"))} ${c.unit("density")} gives ${c.f(c.out("weight", pounds))} ${c.unit("weight")}.`);
    c.step(`Divide ${c.f(pounds)} lb by 2,000 for US short tons or convert pounds to kilograms and divide by 1,000 for metric tonnes.`);
  },
  diagram: (c) => ({ kind: "bars", title: "Concrete density comparison", description: "Entered density compared with the illustrative default.", caption: "Both bars use the same density unit.", labels: ["Entered", "Example mix"], ratios: [c.num("density"), c.out("density", 150)] }),
  guide: {
    formula: "Multiply concrete volume by density in compatible units.",
    example: "One cubic yard is 27 ft³. At 150 lb/ft³, the estimated weight is 4,050 lb, or 2.025 US short tons.",
    steps: ["Obtain the solid concrete volume.", "Enter the mix density in the units shown.", "Read the estimated weight and check the density assumption."],
    limits: "Moisture, aggregate, voids and reinforcement can change the actual weight. Use product documentation or measured weight for critical decisions.",
    faq: [["Does all concrete weigh 150 lb/ft³?", "No. Use the density of the specific mix or product when available."], ["Is a short ton the same as a metric tonne?", "A US short ton is 2,000 lb. A metric tonne is 1,000 kg."]],
  },
  method: {
    equations: [["Mass from density", tex`m=V\rho`], ["US short tons", tex`T=m_{\mathrm{lb}}/2000`]],
    variables: [["V", "Solid concrete volume in ft³ or m³."], [tex`\rho`, "Density in lb/ft³ or kg/m³."], ["m", "Estimated mass in lb or kg."], ["T", "Estimated US short tons."]],
    interpretation: "For a given volume, an increase in the entered density increases the estimate proportionally.",
    referenceTitle: "Example weights at 150 lb/ft³",
    referenceHeaders: ["Volume", "Estimated weight"],
    referenceRows: [["1 ft³", "150 lb"], ["1 yd³", "4,050 lb"], ["2 yd³", "8,100 lb"]],
    mistakes: ["Entering cubic yards as cubic feet.", "Including empty space in the volume.", "Assuming one density fits every concrete mix."],
    sources: [{ title: "FHWA bridge construction reference, section 7.4.1", url: "https://www.fhwa.dot.gov/bridge/pubs/nhi15044.pdf#page=272" }],
  },
};

export const airChanges: ExtraCalc = {
  id: "air-changes-per-hour", name: "Air Changes per Hour Calculator",
  category: "construction-calculators", group: "HVAC & building conditions",
  keyword: "air changes per hour calculator",
  description: "Calculate air changes per hour from measured airflow and a room's volume.",
  snippet: "Calculate air changes per hour from measured airflow and room volume. Enter CFM and cubic feet or switch to cubic meters and cubic meters per hour.",
  related: ["air-changes-per-hour-formula", "cubic-feet", "flow-rate-conversion"],
  spec: { fields: [pos("volume", "Room volume", 1800, "volume"), n("airflow", "Measured airflow", 150, "airflow")] },
  help: { volume: "Use the full enclosed room volume. For an even ceiling, multiply floor area by ceiling height.", airflow: "Enter the measured airflow you want to evaluate. For outdoor-air ACH, use the outdoor-air portion only." },
  settings: { advanced: [], secondary: "Airflow per hour", estimate: false, measure: "Use room volume and measured airflow for the same space.", scope: "Reports a volumetric rate. It does not assess ventilation adequacy, air mixing or code compliance." },
  compute: (c) => {
    const hourly = c.us("airflow") * 60;
    const ach = hourly / c.us("volume");
    c.main("Air changes per hour", ach, "ACH");
    c.line("Airflow per hour", c.out("volume", hourly), c.unit("volume") + "/h");
    c.step(`Express the measured airflow as ${c.f(c.out("volume", hourly))} ${c.unit("volume")} per hour.`);
    c.step(`Divide hourly airflow by the ${c.f(c.num("volume"))} ${c.unit("volume")} room volume to get ${c.f(ach)} ACH.`);
  },
  diagram: (c) => ({ kind: "bars", title: "Room volume and one hour of airflow", description: "Compare the room volume with the air volume delivered in one hour.", caption: "Both bars represent volumes in the same unit.", labels: ["Room volume", "One hour of airflow"], ratios: [c.us("volume"), c.us("airflow") * 60] }),
  guide: {
    formula: "Divide hourly airflow by room volume. Multiply CFM by 60 to get cubic feet per hour.",
    example: "A room of 1,800 ft³ with 150 CFM has 9,000 ft³ of airflow per hour. Divide 9,000 by 1,800 to get 5 ACH.",
    steps: ["Measure or obtain the enclosed room volume.", "Enter the measured airflow and confirm its time unit.", "Read the airflow per hour and ACH."],
    limits: "This calculation does not predict airflow distribution, pollutant removal, equipment sizing or compliance.",
    faq: [["Do I multiply m³/h by 60?", "No. That airflow is already expressed per hour."], ["Does 5 ACH guarantee that all the old air has been replaced five times?", "No. ACH is a ratio of airflow to room volume. Air mixes in the room."]],
  },
  method: {
    equations: [["Airflow per hour", tex`Q_h=60Q_{\mathrm{cfm}}`], ["Air changes", tex`\mathrm{ACH}=Q_h/V`]],
    variables: [["V", "Room volume in matching cubic units."], [tex`Q_h`, "Volume of airflow per hour."], [tex`Q_{\mathrm{cfm}}`, "US airflow in cubic feet per minute."]],
    interpretation: "Higher airflow or lower room volume increases the calculated rate.",
    referenceTitle: "Example rates in a 1,800 ft³ room",
    referenceHeaders: ["Airflow", "ACH"],
    referenceRows: [["30 CFM", "1"], ["90 CFM", "3"], ["150 CFM", "5"]],
    mistakes: ["Multiplying hourly airflow by 60 again.", "Mixing cubic feet and cubic meters.", "Using total supply airflow as outdoor airflow without checking its composition."],
    sources: [ventilationSource],
  },
};

export const calcs: ExtraCalc[] = [concreteWeight, airChanges];
