import { count, dimensions, n, pos, select } from "../../calc-fields";
import type { Ctx } from "../../calc-ctx";
import type { ExtraCalc } from "../types";
import { tex } from "../shared";

export const covers: Record<string, string> = {};

const plate = "Plate";
const round = "Solid round";
const tube = "Round tube";

function steelArea(c: Ctx) {
  if (c.v.shape === plate) return c.us("width") * c.us("thickness") / 144;
  const diameter = c.us("diameter") / 12;
  if (c.v.shape === round) return Math.PI * diameter ** 2 / 4;
  const wall = c.us("wall") / 12;
  return Math.PI * wall * (diameter - wall);
}

const steel: ExtraCalc = {
  id: "steel-weight", name: "Steel Weight Calculator", category: "construction-calculators", group: "Workshop & engineering", keyword: "steel weight calculator",
  description: "Estimate batch and piece weight for steel plates, solid rounds and round tubes.",
  snippet: "Calculate steel weight from plate, round bar or round tube dimensions. Enter piece quantity and your own density, and calculate the total batch mass.",
  related: ["rebar-size-chart", "weight-conversion", "concrete-weight", "pipe-volume"],
  spec: { fields: [
    select("shape", "Steel stock shape", [plate, round, tube]), pos("length", "Piece length", 6, "length"), count("qty", "Identical pieces", 2),
    pos("width", "Plate width", 12, "small"), pos("thickness", "Plate thickness", 0.25, "small"),
    pos("diameter", "Outside diameter", 2, "small"), pos("wall", "Tube wall thickness", 0.125, "small"),
    pos("density", "Steel density", 7850 / dimensions.density[2], "density"),
  ] },
  help: { shape: "Choose the actual cross section. A tube has an internal void.", length: "Measure one piece along its long axis.", qty: "Enter the number of identical pieces.", width: "Width of the plate perpendicular to its length.", thickness: "Actual steel thickness, excluding coatings or attached materials.", diameter: "Actual outside diameter rather than nominal pipe size.", wall: "Wall thickness measured radially. It must be less than half the outside diameter.", density: "Default is about 7,850 kg/m³ for estimating. Enter the supplier’s density for the grade when available." },
  settings: { advanced: ["density"], secondary: "Weight per piece", estimate: false, measure: "Use actual width, diameter and thickness. Obtain the steel grade or unit weight from the supplier for tighter estimates.", scope: "Theoretical piece and batch weight for straight uniform stock. Holes, coatings, welds, manufacturing tolerances, lifting limits and structural capacity are excluded." },
  visible: (key, v) => {
    if (key === "width" || key === "thickness") return v.shape === plate;
    if (key === "diameter") return v.shape !== plate;
    if (key === "wall") return v.shape === tube;
    return true;
  },
  compute: (c) => {
    if (c.v.shape === tube && 2 * c.num("wall") >= c.num("diameter")) throw Error("Tube wall thickness must be less than half the outside diameter.");
    const volume = steelArea(c) * c.us("length");
    const pounds = volume * c.us("density");
    const total = pounds * c.num("qty");
    c.main("Total steel weight", c.out("weight", total), c.unit("weight"));
    c.line("Weight per piece", c.out("weight", pounds), c.unit("weight"));
    c.line("Steel volume per piece", c.out("volume", volume), c.unit("volume"));
    c.step(`Multiply the selected steel cross-sectional area by its length to get ${c.f(c.out("volume", volume))} ${c.unit("volume")} per piece.`);
    c.step(`Apply the steel density and multiply the piece weight by ${c.num("qty")} for ${c.f(c.out("weight", total))} ${c.unit("weight")}.`);
  },
  diagram: (c) => ({
    kind: "bars", title: "Steel volume of piece and batch", description: "Compare one identical piece with the batch.", caption: "Only the solid steel volume is included.", labels: ["One piece", "Batch"],
    ratios: [Math.max(0, steelArea(c)), Math.max(0, steelArea(c)) * c.num("qty")],
  }),
  guide: {
    formula: "Calculate solid cross-sectional area for the selected shape. Multiply by length, steel density and piece count.",
    example: "A 2 m × 0.5 m plate with 10 mm thickness has 0.01 m³ of steel. At 7,850 kg/m³ it weighs 78.5 kg. Two identical plates weigh 157 kg.",
    steps: ["Choose the profile and measure the actual section.", "Enter stock length and the number of identical pieces.", "Confirm density and compare unit and batch weight."],
    limits: "A straight uniform cross section is assumed. Use measured mass or verified product data for weight-sensitive work.",
    faq: [["Can I enter nominal pipe size?", "Use the actual outside diameter and wall thickness as listed by the supplier."], ["Does all steel weigh the same per cubic meter?", "No. Density varies by grade and product. The default is an approximate structural steel value."]],
  },
  method: {
    equations: [["Plate and solid round areas", tex`A_p=bt,\quad A_r=\pi D^2/4`], ["Tube area", tex`A_t=\pi t(D-t)`], ["Batch mass", tex`M=NLA\rho`]],
    variables: [["A", "Steel cross-sectional area."], ["b", "Plate width."], ["t", "Plate or tube wall thickness."], ["D", "Actual outside diameter."], ["L", "Piece length in the same base units."], ["N", "Identical pieces."], [tex`\rho`, "Steel density in compatible units."], ["M", "Estimated batch mass."]],
    interpretation: "The tube formula subtracts the interior void. Batch mass changes in direct proportion to the entered density.",
    referenceTitle: "Example plate weights at 7,850 kg/m³", referenceHeaders: ["Plate volume", "Weight"],
    referenceRows: [["0.005 m³", "39.25 kg"], ["0.01 m³", "78.50 kg"], ["0.02 m³", "157.00 kg"]],
    mistakes: ["Entering nominal rather than actual tube diameter.", "Using a wall thickness that closes the bore.", "Using a theoretical estimate as a lifting limit."],
    sources: [{ title: "Bauforumstahl environmental product declaration for steel plate and sections", url: "https://steelconstruction.info/upload/Wiki-Files/6/64/Bauforumstahl_EPD_2018.pdf#page=3" }],
  },
};

const motionGroup = "Workshop & engineering";
const acceleration: ExtraCalc = {
  id: "acceleration", name: "Acceleration Calculator", category: "construction-calculators", group: motionGroup, keyword: "acceleration calculator",
  description: "Find signed average acceleration from initial and final velocities and elapsed time.",
  snippet: "Calculate average acceleration from signed velocities and elapsed time. See the change in velocity, acceleration units and result as a multiple of g.",
  related: ["kinetic-energy", "speed-conversion", "rpm"],
  spec: { fields: [n("initial", "Initial velocity", 0, "speed", -1e7, 1e7), n("final", "Final velocity", 20, "speed", -1e7, 1e7), pos("seconds", "Elapsed time (seconds)", 4)] },
  help: { initial: "Use a negative velocity if the object moves opposite the chosen positive axis.", final: "Enter final velocity with the same direction convention and units.", seconds: "Use the time between the starting and ending observations." },
  settings: { advanced: [], secondary: "Velocity change", estimate: false, measure: "Use start and end velocities measured along the same axis, with matching units and direction signs.", scope: "Average one-dimensional acceleration over a time interval. It does not show peak acceleration or time history." },
  compute: (c) => {
    const delta = c.num("final") - c.num("initial");
    const acceleration = delta / c.num("seconds");
    c.main("Average acceleration", acceleration, (c.metric ? "m" : "ft") + "/s²");
    c.line("Velocity change", delta, c.unit("speed"));
    c.line("Standard gravity multiple", acceleration * (c.metric ? 1 : dimensions.length[2]) / 9.80665, "g");
    c.step(`Subtract the initial velocity from the final velocity to get a signed change of ${c.f(delta)} ${c.unit("speed")}.`);
    c.step(`Divide that change by ${c.f(c.num("seconds"))} seconds to find the average acceleration.`);
  },
  diagram: (c) => ({ kind: "bars", title: "Start and end velocity", description: "Bars show the speed magnitude while the labels give signed velocity.", caption: "Negative velocity indicates the opposite direction to the chosen positive axis.", labels: [`Start ${c.f(c.num("initial"))}`, `End ${c.f(c.num("final"))}`], ratios: [Math.abs(c.num("initial")), Math.abs(c.num("final"))] }),
  guide: {
    formula: "Subtract initial velocity from final velocity and divide by elapsed time.",
    example: "A cart moving at 2 m/s slows to 0.5 m/s in 3 seconds. Its velocity changes by −1.5 m/s, so average acceleration is −0.5 m/s².",
    steps: ["Choose which direction is positive.", "Enter the starting and ending velocities, then elapsed seconds.", "Use the sign to interpret the direction of the average acceleration."],
    limits: "This calculation uses two measurements on one axis. Constant acceleration is not required, but the result does not describe the intervening motion.",
    faq: [["Does negative acceleration always mean slowing down?", "No. Negative acceleration points along the negative axis. An object also moving in that direction can speed up."], ["Can elapsed time be zero?", "No. The average requires a positive time interval."]],
  },
  method: {
    equations: [["Velocity change", tex`\Delta v=v_f-v_i`], ["Average acceleration", tex`\bar a=\Delta v/\Delta t`]],
    variables: [[tex`v_i,v_f`, "Signed velocities in ft/s or m/s."], [tex`\Delta t`, "Elapsed time in seconds."], [tex`\bar a`, "Average acceleration in ft/s² or m/s²."]],
    interpretation: "Equal endpoint velocities give zero average acceleration even if velocity varied during the interval.",
    referenceTitle: "Illustrative metric measurements", referenceHeaders: ["Initial to final velocity in 3 s", "Average acceleration"],
    referenceRows: [["0 to 6 m/s", "2 m/s²"], ["2 to 0.5 m/s", "−0.5 m/s²"], ["−2 to +1 m/s", "1 m/s²"]],
    mistakes: ["Using speeds instead of signed velocities when direction changes.", "Mixing velocity units.", "Interpreting the average as a peak acceleration."],
    sources: [{ title: "OpenStax Physics chapter 3 key equations", url: "https://openstax.org/books/physics/pages/3-key-equations" }],
  },
};

function energyJoules(c: Ctx) {
  const massKg = c.us("mass") * dimensions.weight[2];
  const speedMps = c.us("speed") * dimensions.speed[2];
  return 0.5 * massKg * speedMps ** 2;
}
const kinetic: ExtraCalc = {
  id: "kinetic-energy", name: "Kinetic Energy Calculator", category: "construction-calculators", group: motionGroup, keyword: "kinetic energy calculator",
  description: "Calculate the translational kinetic energy of an object from its mass and speed.",
  snippet: "Find translational kinetic energy in joules and foot-pounds force from mass and speed. Change units and see how energy responds to speed.",
  related: ["acceleration", "speed-conversion", "weight-conversion"],
  spec: { fields: [pos("mass", "Moving mass", 22, "weight"), n("speed", "Speed relative to reference frame", 5, "speed", 0, 10000)] },
  help: { mass: "Enter actual moving mass in the selected weight unit.", speed: "Enter the positive magnitude of velocity measured relative to the reference frame. Zero is valid." },
  settings: { advanced: [], secondary: "Foot-pound force equivalent", estimate: false, measure: "Use the total moving mass and speed in the same frame in which you want to describe motion.", scope: "Classical translational energy only. Rotation, impact loads and braking distances are outside this estimate." },
  compute: (c) => {
    const joules = energyJoules(c);
    c.main("Kinetic energy", joules, "J");
    c.line("Foot-pound force equivalent", joules / dimensions.torque[2], "ft·lbf");
    c.line("Representative energy at double speed", joules * 4, "J");
    c.step(`Use ${c.f(c.us("mass") * dimensions.weight[2])} kg of mass and ${c.f(c.us("speed") * dimensions.speed[2])} m/s of speed.`);
    c.step(`Multiply half the mass by the squared speed to get ${c.f(joules)} joules.`);
  },
  diagram: (c) => ({ kind: "bars", title: "Energy and speed comparison", description: "Energy at the entered speed, half speed and double speed.", caption: "All speeds use the same mass. The bars represent energy in joules.", labels: ["Half speed", "Entered speed", "Double speed"], ratios: [energyJoules(c) / 4, energyJoules(c), 4 * energyJoules(c)] }),
  guide: {
    formula: "Multiply one-half of the mass in kilograms by the square of the speed in meters per second.",
    example: "A 10 kg workshop cart moving at 2 m/s has ½ × 10 × 2² = 20 J of translational energy. At 4 m/s it has 80 J.",
    steps: ["Determine the total mass moving together.", "Enter its speed relative to the reference frame.", "Compare joules or foot-pounds force at the entered speed."],
    limits: "This is a classical, nonrelativistic model for translation. It excludes rotational energy and cannot determine an impact force.",
    faq: [["What happens when speed doubles?", "Translational kinetic energy quadruples at fixed mass."], ["Does direction change the result?", "Kinetic energy uses the square of speed in the chosen frame and has no direction."]],
  },
  method: {
    equations: [["Translational kinetic energy", tex`E=mv^2/2`], ["Ratio at double speed", tex`E(2v)=4E(v)`]],
    variables: [["m", "Mass in kilograms for the SI formula."], ["v", "Speed in meters per second for the SI formula."], ["E", "Translational kinetic energy in joules."]],
    interpretation: "Doubling mass doubles the energy. Doubling speed increases it fourfold.",
    referenceTitle: "Illustrative energies for a 10 kg cart", referenceHeaders: ["Speed", "Kinetic energy"],
    referenceRows: [["0 m/s", "0 J"], ["2 m/s", "20 J"], ["4 m/s", "80 J"]],
    mistakes: ["Using pounds or feet per second directly in the SI equation.", "Forgetting to square speed.", "Equating energy with impact force."],
    sources: [{ title: "OpenStax University Physics, kinetic energy", url: "https://openstax.org/books/university-physics-volume-1/pages/7-2-kinetic-energy" }],
  },
};

export const calcs = [steel, acceleration, kinetic];
