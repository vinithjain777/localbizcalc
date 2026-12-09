import { n, pos } from "../../calc-fields";
import type { Ctx } from "../../calc-ctx";
import type { ExtraCalc } from "../types";
import { tex } from "../shared";

export const covers: Record<string, string> = {};

function stairGeometry(c: Ctx) {
  const height = c.num("height");
  const risers = Math.max(2, c.ceil(height / c.num("limit")));
  const going = c.num("going");
  const treads = risers - 1;
  const rise = height / risers;
  const run = treads * going;
  return { height, risers, treads, rise, run, pitch: Math.atan2(rise, going) * 180 / Math.PI };
}

export const stairStringer: ExtraCalc = {
  id: "stair-stringer", name: "Stair Stringer Calculator", category: "construction-calculators", group: "Framing, drywall & lumber",
  keyword: "stair stringer calculator",
  description: "Plan equal risers, tread goings and the footprint of a straight stair flight.",
  snippet: "Calculate the number of stair risers, tread going, total run, pitch and layout diagonal from the finished rise and your target dimensions.",
  related: ["stair-rise-and-run-formula", "slope", "feet-and-inches"],
  spec: { fields: [pos("height", "Finished floor-to-floor rise", 56, "small"), pos("limit", "Target maximum riser height", 7, "small"), pos("going", "Horizontal going per tread", 10, "small")] },
  help: { height: "Measure vertically between the two finished walking surfaces.", limit: "Enter your project’s maximum desired riser height. The example is an input, not a code limit.", going: "Enter the horizontal distance between successive nosings, excluding the extra depth of the nosing overhang." },
  settings: { advanced: [], secondary: "Total horizontal run", estimate: false, measure: "Start from the final surface elevations. Use a level line and vertical measurement rather than a sloping tape.", scope: "One uniform flight of at least two risers, with the upper landing as the final step. Verify code, clearances and structural details with a qualified professional before building." },
  compute: (c) => {
    const { height, risers, treads, rise, run, pitch } = stairGeometry(c);
    const unit = c.unit("small");
    c.main("Riser height", rise, unit);
    c.line("Riser count", risers);
    c.line("Tread count", treads);
    c.line("Total horizontal run", run, unit);
    c.line("Flight envelope diagonal", Math.hypot(height, run), unit);
    c.line("Pitch across tread nosings", pitch, "°");
    c.step(`Divide the total rise by the target maximum, then round up to ${risers} equal risers, giving ${c.f(rise)} ${unit} per riser.`);
    c.step(`There are ${treads} treads below the top landing. Multiply by the entered going to get ${c.f(run)} ${unit} of horizontal run.`);
    c.step("The envelope diagonal uses the overall rise and run. Pitch uses one individual rise and going.");
  },
  diagram: (c) => {
    const { height, run } = stairGeometry(c);
    const unit = c.unit("small");
    return { kind: "roof", title: "Stair flight envelope", description: "Right triangle showing the overall run and height.", caption: "The envelope is a layout aid. Individual tread pitch uses the riser height and tread going.", labels: [`Run ${c.f(run)} ${unit}`, `Rise ${c.f(height)} ${unit}`, ""], ratios: [run, height] };
  },
  guide: {
    formula: "Divide the finished rise by the maximum target rise and round up, with a minimum of two risers. Divide the finished rise by that count. Multiply one fewer tread by the going.",
    example: "A 56 in rise with a 7 in target gives 8 risers of 7 in. Seven 10 in goings give 70 in of run. The flight envelope diagonal is about 89.64 in and tread pitch is about 35°.",
    steps: ["Measure the total finished rise.", "Enter your desired maximum riser height and horizontal going.", "Check the resulting run against the available footprint."],
    limits: "The diagonal is measured across the flight envelope. Stock length, bearing and end cuts, nosing detail, support, landings, handrails and headroom are outside this layout.",
    faq: [["Why is there one fewer tread than riser?", "The upper finished landing counts as the final walking surface in this layout."], ["Can I use the diagonal as the cut length?", "Use the diagonal to compare layouts. End cuts, tread details and bearing determine the actual stringer blank and cut lengths."]],
  },
  method: {
    equations: [["Riser and tread counts", tex`N=\max (2,\lceil H/h_{\max}\rceil),\quad T=N-1`], ["Unit rise and total run", tex`h=H/N,\quad R=Tg`], ["Envelope diagonal and tread pitch", tex`D=\sqrt{H^2+R^2},\quad \theta=\arctan(h/g)\cdot180/\pi`]],
    variables: [["H", "Finished vertical rise in inches or centimeters."], [tex`h_{\max}`, "User-entered maximum target rise."], ["N", "Number of risers."], ["T", "Number of treads below the upper landing."], ["h", "Rise per riser."], ["g", "Going per tread in the same units."], ["R", "Total horizontal run."], ["D", "Envelope diagonal."], [tex`\theta`, "Pitch along the nosings in degrees."]],
    interpretation: "Reducing the maximum target rise can add a riser and increase the horizontal footprint. Compare the available run and clearance before choosing a layout.",
    referenceTitle: "Straight flights with 7 in target rise and 10 in going",
    referenceHeaders: ["Finished rise", "Risers and total run"], referenceRows: [["35 in", "5 risers, 40 in"], ["50 in", "8 risers, 70 in"], ["56 in", "8 risers, 70 in"]],
    mistakes: ["Measuring from unfinished framing elevations.", "Counting the top landing as an extra tread in the run.", "Using the envelope diagonal as a fabrication dimension."],
    sources: [{ title: "Lowe’s deck stair layout and riser measurements", url: "https://www.lowes.com/n/how-to/build-a-deck-composite-stairs-and-stair-railings" }],
  },
};

export const calcs = [stairStringer];
