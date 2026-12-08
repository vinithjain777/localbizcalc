import { count, n, pct, pos } from "../../calc-fields";
import type { ExtraCalc } from "../types";
import { tex } from "../shared";

export const covers: Record<string, string> = {};

const rainwater: ExtraCalc = {
  id: "rainwater-collection", name: "Rainwater Collection Calculator",
  category: "construction-calculators", group: "Plumbing, water & drainage",
  keyword: "rainwater collection calculator",
  description: "Estimate the water a roof can collect from a given rainfall depth.",
  snippet: "Estimate roof rainwater collection in gallons or liters from catchment area, rainfall depth and collection efficiency. See gross volume and losses.",
  related: ["water-flow", "gutter", "square-footage"],
  spec: { fields: [pos("area", "Connected roof footprint", 1000, "area"), n("rain", "Rainfall depth", 1, "depth"), pct("efficiency", "Collection efficiency (%)", 80)] },
  help: { area: "Use the horizontal footprint of the roof sections draining to collection.", rain: "Enter cumulative rainfall depth for the event or period.", efficiency: "Enter an overall capture percentage accounting for losses such as first flush, splash and leaks." },
  settings: { advanced: ["efficiency"], secondary: "Gross rainfall", estimate: false, measure: "Measure the roof's horizontal projection and confirm which downspouts feed the collection system.", scope: "Estimates yield before tank overflow. Tank sizing, water treatment and drainage design require additional information." },
  compute: (c) => {
    const gross = c.us("area") * c.us("rain") * 144 / 231;
    const captured = gross * c.num("efficiency") / 100;
    c.main("Potential collection", c.out("liquid", captured), c.unit("liquid"));
    c.line("Gross rainfall", c.out("liquid", gross), c.unit("liquid"));
    c.line("Collection losses", c.out("liquid", gross - captured), c.unit("liquid"));
    c.step(`Multiply the footprint by rainfall depth to get ${c.f(c.out("liquid", gross))} ${c.unit("liquid")} before losses.`);
    c.step(`Apply ${c.f(c.num("efficiency"))}% efficiency to estimate ${c.f(c.out("liquid", captured))} ${c.unit("liquid")} collected.`);
  },
  diagram: (c) => ({ kind: "bars", title: "Capture and losses", description: "Shares of the rain reaching the catchment.", caption: "The two bars represent shares of the same gross rainfall volume.", labels: ["Captured", "Lost"], ratios: [c.num("efficiency"), 100 - c.num("efficiency")] }),
  guide: {
    formula: "Multiply horizontal area by rainfall depth and the collection efficiency as a decimal.",
    example: "One inch on a 1,000 ft² footprint produces about 623.38 US gal before losses. At 80% efficiency, the estimated collection is 498.70 US gal.",
    steps: ["Measure the connected horizontal area.", "Enter rainfall depth for the period of interest.", "Enter an efficiency assumption and compare the net and gross results."],
    limits: "The same efficiency is applied across the period. The calculation has no tank capacity, carryover or demand model.",
    faq: [["Should I enter the sloped roof surface area?", "Use the horizontal projected area of the roof sections connected to the system."], ["How many liters is 1 mm of rain on 1 m²?", "It is 1 liter before collection losses."]],
  },
  method: {
    equations: [["US gallons collected", tex`V_{\mathrm{gal}}=A_{\mathrm{ft^2}}d_{\mathrm{in}}\,(144/231)\eta`], ["Liters collected", tex`V_{\mathrm{L}}=A_{\mathrm{m^2}}d_{\mathrm{mm}}\eta`]],
    variables: [["A", "Horizontal catchment area in ft² or m²."], ["d", "Rainfall depth in inches or millimeters."], [tex`\eta`, "Collection efficiency as a fraction between zero and one."], ["V", "Potentially collected liquid volume."]],
    interpretation: "Gross rainfall is the amount reaching the full catchment. Collection losses are the difference between gross volume and potential collection.",
    referenceTitle: "Examples for a 100 m² roof at 80% efficiency",
    referenceHeaders: ["Rainfall", "Collected volume"], referenceRows: [["1 mm", "80 L"], ["10 mm", "800 L"], ["25 mm", "2,000 L"]],
    mistakes: ["Using shingle surface instead of the horizontal roof footprint.", "Counting downspouts routed away from the tank.", "Reading annual yield as required tank capacity."],
    sources: [{ title: "Texas Water Development Board rainwater harvesting FAQ", url: "https://www.twdb.texas.gov/innovativewater/rainwater/faq.asp" }],
  },
};

const waterFlow: ExtraCalc = {
  id: "water-flow", name: "Water Flow Calculator",
  category: "construction-calculators", group: "Plumbing, water & drainage",
  keyword: "water flow calculator",
  description: "Calculate average water flow from a measured volume and elapsed time.",
  snippet: "Use a timed bucket test or water meter reading to calculate water flow in gallons or liters per minute. See the equivalent hourly volume.",
  related: ["rainwater-collection", "flow-rate-conversion", "pipe-volume"],
  spec: { fields: [n("volume", "Water collected", 5, "liquid"), pos("seconds", "Elapsed time (seconds)", 30)] },
  help: { volume: "Use the amount collected in the bucket or the difference between two meter readings.", seconds: "Enter the elapsed time in seconds, including any fractional seconds recorded." },
  settings: { advanced: [], secondary: "Hourly equivalent", estimate: false, measure: "Time a measured amount of water. Repeat under the same valve setting and supply conditions.", scope: "Reports average measured flow and its hourly equivalent. It does not calculate available pressure or select pipe sizes." },
  compute: (c) => {
    const perMinute = 60 * c.num("volume") / c.num("seconds");
    c.main("Average flow", perMinute, c.unit("flow"));
    c.line("Hourly equivalent", perMinute * 60, c.unit("liquid") + "/h");
    c.step(`Divide ${c.f(c.num("volume"))} ${c.unit("liquid")} by ${c.f(c.num("seconds"))} seconds and multiply by 60.`);
    c.step(`At the same average flow, one hour would deliver ${c.f(perMinute * 60)} ${c.unit("liquid")}.`);
  },
  diagram: (c) => ({ kind: "bars", title: "Measured and one-minute volumes", description: "Compare the sample with the equivalent amount delivered in 60 seconds.", caption: "Bars show volumes in the selected liquid unit.", labels: ["Sample", "One minute"], ratios: [c.num("volume"), 60 * c.num("volume") / c.num("seconds")] }),
  guide: {
    formula: "Divide the measured volume by elapsed seconds and multiply by 60.",
    example: "A bucket that collects 5 US gallons in 30 seconds measures 10 US gal/min, equivalent to 600 US gal/h if the flow stays steady.",
    steps: ["Mark or measure a known container volume.", "Time the fill or the interval between meter readings.", "Enter the measured volume and elapsed seconds."],
    limits: "Pressure, valve position and simultaneous use can change flow. The hourly value assumes the measured average persists.",
    faq: [["Can I enter liters?", "Yes. Switch to metric, enter liters and read L/min."], ["Can I use a meter totalizer?", "Yes. Enter the difference between two readings and the elapsed time between them."]],
  },
  method: {
    equations: [["Average flow per minute", tex`Q=60V/t`], ["Hourly equivalent", tex`V_h=60Q`]],
    variables: [["V", "Measured volume in US gallons or liters."], ["t", "Elapsed time in seconds."], ["Q", "Average flow in gallons or liters per minute."], [tex`V_h`, "Projected volume per hour at the same flow."]],
    interpretation: "Short repeated trials under the same conditions can help reveal measurement variability.",
    referenceTitle: "Example bucket measurements", referenceHeaders: ["Volume in 30 seconds", "Average flow"], referenceRows: [["2 US gal", "4 US gal/min"], ["5 US gal", "10 US gal/min"], ["10 L", "20 L/min"]],
    mistakes: ["Entering minutes in the seconds field.", "Assuming the rim holds exactly the bucket's rated volume.", "Using an absolute meter reading in place of the change."],
    sources: [{ title: "Oregon State University Extension irrigation flow measurement", url: "https://extension.oregonstate.edu/catalog/em-9612-irrigation-water-how-its-delivered-how-its-measured" }],
  },
};

const takt: ExtraCalc = {
  id: "takt-time", name: "Takt Time Calculator",
  category: "business-calculators", group: "Workshop production",
  keyword: "takt time calculator",
  description: "Find the pace your production process needs to meet demand.",
  snippet: "Calculate takt time from net available production minutes and customer demand. Compare the required seconds per unit with your observed cycle time.",
  related: ["oee", "job-costing", "hourly-rate"],
  spec: { fields: [pos("time", "Net available time (min)", 420), count("demand", "Customer demand (units)", 210), n("cycle", "Observed cycle time (sec; optional)", 0)] },
  help: { time: "Use the time available for production after scheduled breaks and any other excluded time.", demand: "Use the number of units required during that same period.", cycle: "Enter observed seconds per unit. Leave at zero to omit the comparison." },
  settings: { advanced: ["cycle"], secondary: "Required units per hour", estimate: false, measure: "Use the same planning period for net time and demand.", scope: "Calculates the average required pace. Capacity planning also depends on downtime, yield and product mix." },
  compute: (c) => {
    const seconds = 60 * c.num("time") / c.num("demand");
    const cycle = c.num("cycle");
    c.main("Takt time", seconds, "sec/unit");
    c.line("Required units per hour", 3600 / seconds, "units/h");
    if (cycle > 0) c.line("Cycle time less takt", cycle - seconds, "sec/unit");
    c.step(`Divide the ${c.f(c.num("time"))} available minutes by ${c.f(c.num("demand"))} demanded units, then multiply by 60.`);
    c.step(`Divide 3,600 seconds per hour by the takt time to get ${c.f(3600 / seconds)} units per hour.`);
    if (cycle > 0) c.step("A positive cycle time difference means the observed cycle takes longer than the required pace.");
  },
  diagram: (c) => ({ kind: "bars", title: "Required time per unit", description: "The target pace and, if entered, the observed cycle time.", caption: "Bars are measured in seconds per unit.", labels: c.num("cycle") > 0 ? ["Takt", "Observed"] : ["Takt"], ratios: c.num("cycle") > 0 ? [60 * c.num("time") / c.num("demand"), c.num("cycle")] : [60 * c.num("time") / c.num("demand")] }),
  guide: {
    formula: "Divide net available time by customer demand for the same period.",
    example: "A 420-minute production window with demand of 210 units gives 2 minutes, or 120 seconds, per unit. The required average rate is 30 units per hour.",
    steps: ["Calculate net available production minutes.", "Enter demand for the same period.", "Compare takt with measured cycle time if available."],
    limits: "This is an average target. It assumes interchangeable units of demand and does not schedule batches or jobs.",
    faq: [["Is takt time a measured duration?", "Takt is calculated from time and demand. Cycle time is the observed duration per unit."], ["What happens if demand doubles?", "With available time unchanged, the takt time is halved."]],
  },
  method: {
    equations: [["Takt time in seconds", tex`T=60W/D`], ["Required hourly rate", tex`R=3600/T`]],
    variables: [["W", "Net production time in minutes."], ["D", "Demanded units during that time."], ["T", "Required seconds per unit."], ["R", "Required units per hour."]],
    interpretation: "An observed cycle above takt takes longer per unit than demand allows at that average pace.",
    referenceTitle: "Takt for a 420-minute window", referenceHeaders: ["Demand", "Takt"], referenceRows: [["105 units", "240 s/unit"], ["210 units", "120 s/unit"], ["420 units", "60 s/unit"]],
    mistakes: ["Using weekly demand with one shift of time.", "Including planned breaks in net production time.", "Confusing takt with the time the process currently takes."],
    sources: [{ title: "Lean Enterprise Institute takt time definition", url: "https://www.lean.org/lexicon-terms/takt-time/" }],
  },
};

const oee: ExtraCalc = {
  id: "oee", name: "OEE Calculator",
  category: "business-calculators", group: "Workshop production",
  keyword: "oee calculator",
  description: "Calculate overall equipment effectiveness and compare its three components.",
  snippet: "Calculate overall equipment effectiveness from planned time, downtime, ideal cycle time and counts. Compare availability, performance and quality.",
  related: ["takt-time", "job-costing", "overhead"],
  spec: { fields: [pos("planned", "Planned production time (min)", 100), n("stop", "Stop time (min)", 20), pos("ideal", "Ideal cycle time (sec/unit)", 30), count("total", "Total parts", 120, 0), count("good", "Good first-pass parts", 108, 0)] },
  help: { planned: "Time during which the equipment was scheduled to run.", stop: "Time lost while production was scheduled.", ideal: "Fastest sustainable ideal time per part for the run.", total: "Count all parts, including rejected or reworked pieces.", good: "Count parts passing on the first attempt." },
  settings: { advanced: [], secondary: "Availability", estimate: false, measure: "Use one machine, one ideal cycle time and one observation window.", scope: "Reports operating metrics for the entered run. Comparisons across products or sites require consistent counting and timing rules." },
  compute: (c) => {
    const planned = 60 * c.num("planned");
    const run = planned - 60 * c.num("stop");
    const ideal = c.num("ideal");
    const total = c.num("total");
    const good = c.num("good");
    if (run < 0) throw Error("Stop time must be at most the planned production time.");
    if (good > total) throw Error("Good first-pass parts cannot exceed total parts.");
    if (total * ideal > run + 1e-9 * Math.max(run, 1)) throw Error("Ideal cycle time times total parts exceeds the run time. Check the counts and ideal cycle time.");
    const score = 100 * ideal * good / planned;
    c.main("Overall equipment effectiveness", score, "%");
    c.line("Availability", 100 * run / planned, "%");
    c.line("Performance", run > 0 ? 100 * total * ideal / run : null, "%");
    c.line("Quality", total > 0 ? 100 * good / total : null, "%");
    c.step(`Subtract stop time from planned production time to get ${c.f(run / 60)} minutes of run time.`);
    c.step(`Multiply ideal cycle time by good parts, then divide by planned production seconds to get ${c.f(score)}% OEE.`);
  },
  diagram: (c) => {
    const planned = c.num("planned");
    const run = planned - c.num("stop");
    return { kind: "bars", title: "Planned and productive time", description: "Compare planned time, run time and ideal time for the good parts.", caption: "All bars represent minutes.", labels: ["Planned", "Running", "Fully productive"], ratios: [planned, run, c.num("good") * c.num("ideal") / 60] };
  },
  guide: {
    formula: "Multiply availability, performance and quality, or divide ideal time for good parts by planned production time.",
    example: "With 100 planned minutes, 20 stop minutes, a 30-second ideal cycle, and 108 good parts out of 120, availability is 80%, performance 75%, quality 90%, and OEE 54%.",
    steps: ["Enter planned and stopped time for one period.", "Enter ideal cycle time and the counts for that run.", "Read OEE and compare the three components."],
    limits: "With no run time, performance is undefined. With no parts, quality is undefined. OEE is zero when there are no good parts and planned time is positive.",
    faq: [["Why is performance above 100% invalid?", "The count and ideal cycle imply a faster rate than the entered ideal. Verify the cycle, units and run time."], ["Do reworked parts count as first-pass good?", "No. First-pass quality counts units that required no rework."]],
  },
  method: {
    equations: [["Run time", tex`R=P-S`], ["Availability, performance, quality", tex`A=R/P,\quad F=It/R,\quad Q=g/t`], ["OEE percent", tex`\mathrm{OEE}=100Ig/P`]],
    variables: [["P", "Planned production seconds."], ["S", "Stopped seconds during the planned period."], ["R", "Run time in seconds."], ["I", "Ideal seconds per part."], ["t", "Total parts."], ["g", "Good first-pass parts."], ["A, F, Q", "Availability, performance and quality as fractions."]],
    interpretation: "The three percentages identify whether stopped time, lost pace or rejects contribute most to a low score.",
    referenceTitle: "Loss factors in the worked example", referenceHeaders: ["Factor", "Calculation and result"], referenceRows: [["Availability", "80 / 100 = 80%"], ["Performance", "3,600 / 4,800 = 75%"], ["Quality", "108 / 120 = 90%"]],
    mistakes: ["Mixing minutes and seconds.", "Counting rework as first-pass good.", "Using an average observed speed as the ideal cycle time."],
    sources: [{ title: "Vorne overall equipment effectiveness calculation", url: "https://www.oee.com/calculating-oee/" }],
  },
};

export const calcs: ExtraCalc[] = [rainwater, waterFlow, takt, oee];
