import { count, n, pos, select } from "../../calc-fields";
import type { Ctx } from "../../calc-ctx";
import type { ExtraCalc } from "../types";

// These searched roadmap names are already calculated by a broader canonical
// tool. Publishing a second copy would duplicate the same method and results.
export const covers: Record<string, string> = {
  area: "square-footage",
  volume: "cubic-feet",
  "concrete-bag": "concrete",
  "paint-coverage": "paint",
  shingle: "roofing",
  "fence-cost": "fence",
  "roof-area": "roofing",
  "flooring-cost": "flooring",
  "fence-post": "fence",
  "water-tank-volume": "tank-volume",
  "pipe-flow": "pipe-flow-rate",
  "retaining-wall-block": "retaining-wall",
  "seer-energy-savings": "seer-savings",
  "fence-picket": "fence",
  "drywall-cost": "drywall",
  "wall-area": "square-footage",
  "soil-volume": "topsoil",
};

const npl = {
  title: "National Physical Laboratory: dew point and relative humidity",
  url: "https://www.npl.co.uk/resources/q-a/dew-point-and-relative-humidity",
};
const gears = {
  title: "South African Department of Basic Education: gear ratio and speed",
  url: "https://www.education.gov.za/Portals/0/Documents/Manuals/Digital%20Content/Grade%207-9%20Technology/Grade%208%20Technology_Learner%20Book.pdf?ver=2018-06-11-115458-000",
};
const energy = {
  title: "US Department of Energy: Intermediate Energy Infobook, electricity cost example",
  url: "https://www.energy.gov/sites/default/files/2014/06/f16/basics_intermediateenergyinfobook.pdf",
};
const nist = {
  title: "NIST Guide to the SI: angle and time units",
  url: "https://www.nist.gov/pml/special-publication-811",
};

const saturationPressure = (tempC: number) =>
  611.2 * Math.exp((17.62 * tempC) / (243.12 + tempC));
function dewPoint(tempC: number, humidity: number) {
  const gamma = Math.log(humidity / 100) + (17.62 * tempC) / (243.12 + tempC);
  return (243.12 * gamma) / (17.62 - gamma);
}
const toC = (value: number, unit: string) =>
  unit === "°F" ? ((value - 32) * 5) / 9 : value;
const fromC = (value: number, unit: string) =>
  unit === "°F" ? (value * 9) / 5 + 32 : value;

const dew: ExtraCalc = {
  id: "dew-point",
  name: "Dew Point Calculator",
  category: "construction-calculators",
  group: "HVAC & building conditions",
  keyword: "dew point calculator",
  description: "Estimate the dew point from air temperature and measured relative humidity using the Magnus equation.",
  snippet: "Calculate dew point in °C and °F from air temperature and relative humidity. See vapour pressure, temperature spread, a worked example and the method's limits.",
  related: ["temperature-conversion", "insulation", "paint"],
  spec: {
    fields: [n("temperature", "Air temperature", 20, undefined, -49, 140), select("unit", "Temperature unit", ["°C", "°F"]), n("humidity", "Relative humidity (%)", 50, undefined, 0.000001, 100)],
    tip: "Use an air temperature and humidity reading taken together at the same location. Relative humidity must be above zero.",
  },
  help: {
    temperature: "Measured dry-bulb air temperature. The supported Magnus approximation is limited to −45 to 60 °C after conversion.",
    unit: "Unit used for the air-temperature reading. Output includes both Celsius and Fahrenheit.",
    humidity: "Measured relative humidity as a percentage, greater than 0 and at most 100.",
  },
  settings: {
    advanced: [], secondary: "Air above dew point", estimate: false,
    measure: "Take the temperature and relative humidity at the same time and place; avoid readings immediately beside a heat or moisture source.",
    scope: "Approximation for water vapour in ordinary air from −45 to 60 °C. It is not a frost-point calculation or a coating acceptance decision.",
  },
  compute: (c) => {
    const t = toC(c.num("temperature"), c.v.unit);
    if (t < -45 || t > 60) throw Error("Air temperature: use a value between −45 and 60 °C (−49 and 140 °F).");
    const rh = c.num("humidity"), dp = dewPoint(t, rh);
    if (dp < -45) throw Error("These conditions put dew point below −45 °C, outside this approximation's stated range.");
    const pressure = saturationPressure(t) * rh / 100;
    c.main("Dew point", fromC(dp, c.v.unit), c.v.unit);
    c.line("Dew point Celsius", dp, "°C");
    c.line("Dew point Fahrenheit", fromC(dp, "°F"), "°F");
    c.line("Air above dew point", fromC(t, c.v.unit) - fromC(dp, c.v.unit), c.v.unit === "°F" ? "°F difference" : "°C difference");
    c.line("Estimated water vapour pressure", pressure, "Pa");
    c.step(`Convert the air temperature to ${c.f(t)} °C and relative humidity to ${c.f(rh / 100)} as a fraction.`);
    c.step(`Saturation vapour pressure is 611.2 × exp(17.62 × ${c.f(t)} / (243.12 + ${c.f(t)})) = ${c.f(saturationPressure(t))} Pa. Actual vapour pressure is ${c.f(pressure)} Pa.`);
    c.step(`Invert the same Magnus equation to get ${c.f(dp)} °C, or ${c.f(fromC(dp, "°F"))} °F.`);
  },
  diagram: (c) => {
    const t = toC(c.num("temperature"), c.v.unit), saturated = saturationPressure(t);
    return { kind: "bars", title: "Water vapour pressure", description: "Estimated actual vapour pressure compared with saturation at the entered air temperature.", caption: "At 100% relative humidity the two bars are equal and dew point equals air temperature.", labels: ["Actual", "At saturation"], ratios: [saturated * c.num("humidity") / 100, saturated] };
  },
  guide: {
    formula: "Use the Magnus saturation-vapour-pressure equation over water: eₛ(T) = 611.2 exp[17.62T/(243.12+T)] Pa. Actual vapour pressure is RH/100 × eₛ(T). Invert the same equation for dew point.",
    example: "At 20 °C and 50% relative humidity, saturation vapour pressure is about 2,332.6 Pa, actual pressure is about 1,166.3 Pa, and dew point is about 9.26 °C (48.67 °F).",
    steps: ["Measure air temperature and relative humidity together.", "Choose the temperature unit and enter both readings.", "Compare dew point with any surface temperature when assessing condensation risk."],
    limits: "Uses NPL's Magnus approximation over liquid water, with a stated −45 to 60 °C range. Surface condensation also depends on the actual surface temperature; below freezing, frost point differs from dew point.",
    faq: [["What happens at 100% humidity?", "Dew point equals the air temperature."], ["Can I enter 0% humidity?", "No. The logarithm used to invert vapour pressure is undefined at zero humidity."]],
  },
  method: {
    equations: [["Saturation vapour pressure", String.raw`e_s(T)=611.2\exp\left(\frac{17.62T}{243.12+T}\right)`], ["Actual vapour pressure", String.raw`e=\frac{RH}{100}e_s(T)`], ["Dew point", String.raw`\gamma=\ln(RH/100)+\frac{17.62T}{243.12+T},\quad T_d=\frac{243.12\gamma}{17.62-\gamma}`]],
    variables: [["T", "Air temperature in °C."], ["RH", "Relative humidity as a percentage above 0 and at most 100."], ["e_s", "Saturation vapour pressure over water, in Pa."], ["e", "Actual water vapour pressure, in Pa."], ["T_d", "Estimated dew-point temperature in °C."]],
    interpretation: "The spread between air and dew point shows how far the air can cool before becoming saturated under the approximation. It does not measure a surface temperature.",
    referenceTitle: "Illustrative conditions", referenceHeaders: ["Air and humidity", "Approximate dew point"], referenceRows: [["20 °C, 100% RH", "20 °C"], ["20 °C, 50% RH", "9.26 °C"], ["0 °C, 50% RH", "−9.20 °C"]],
    mistakes: ["Entering humidity as 0.5 for 50% instead of 50.", "Mixing a Fahrenheit reading with a Celsius formula.", "Treating dew point as the actual temperature of a wall or pipe."], sources: [npl],
  },
};

const gear: ExtraCalc = {
  id: "gear-ratio", name: "Gear Ratio Calculator", category: "construction-calculators", group: "Workshop & engineering",
  keyword: "gear ratio calculator", description: "Find the ratio and driven speed of two directly meshing external gears from tooth counts and input RPM.",
  snippet: "Calculate gear ratio, driven RPM and ideal torque multiplier from driver and driven tooth counts. Includes formulas, examples and direction of rotation.",
  related: ["rpm", "angle-conversion"],
  spec: { fields: [count("driver", "Driver gear teeth", 20), count("driven", "Driven gear teeth", 40), pos("rpm", "Driver speed (RPM)", 1200)], tip: "The driver is the input gear. Count actual teeth on both gears; enter its measured or rated input speed." },
  help: { driver: "Whole number of teeth on the input gear.", driven: "Whole number of teeth on the output gear.", rpm: "Input shaft revolutions per minute. Use the operating speed for this comparison." },
  settings: { advanced: ["rpm"], secondary: "Driven speed", estimate: false, measure: "Count teeth on the two directly meshing external gears. Identify which shaft drives the other before entering RPM.", scope: "Ideal kinematic ratio for two directly meshing external gears. Ignores tooth geometry, backlash, friction, slip, loads and gearbox efficiency." },
  compute: (c) => { const a=c.num("driver"), b=c.num("driven"), r=b/a, out=c.num("rpm")/r; c.main("Gear ratio",r,"driver turns per driven turn"); c.line("Driven speed",out,"RPM"); c.line("Speed multiplier",a/b,"driven/driver"); c.line("Ideal torque multiplier",r,"before losses"); c.step(`${b} driven teeth ÷ ${a} driver teeth = ${c.f(r)} input revolutions per output revolution.`); c.step(`${c.f(c.num("rpm"))} input RPM × ${a}/${b} = ${c.f(out)} driven RPM. The two external gears rotate in opposite directions.`); },
  diagram: (c) => ({ kind:"bars", title:"Input and output shaft speed", description:"Rotational speeds based on the entered teeth and driver RPM.", caption:"This compares speed only; real torque is reduced by losses.", labels:["Driver RPM","Driven RPM"], ratios:[c.num("rpm"),c.num("rpm")*c.num("driver")/c.num("driven")] }),
  guide: { formula:"For two directly meshing external gears, ratio = driven teeth ÷ driver teeth = driver RPM ÷ driven RPM. Driven RPM = driver RPM × driver teeth ÷ driven teeth.", example:"A 20-tooth driver turning at 1,200 RPM drives a 40-tooth gear. Ratio = 40/20 = 2:1; driven speed = 1,200 × 20/40 = 600 RPM.", steps:["Identify the driving and driven gears.","Count whole teeth and enter driver speed.","Read ratio and output RPM; account for real mechanical losses separately."], limits:"Applies to one external gear pair. Compound trains need the product of stage ratios, and internal gears rotate differently. Ideal torque multiplier excludes efficiency.", faq:[["Does an idler change this ratio?","A simple idler between the two gears changes rotation direction but not the magnitude of the overall speed ratio."],["Is output torque exactly multiplied by the ratio?","No. The shown torque multiplier is ideal; losses reduce delivered torque."]] },
  method: { equations:[["Gear ratio",String.raw`i=\frac{Z_{\mathrm{driven}}}{Z_{\mathrm{driver}}}`],["Driven speed",String.raw`n_{\mathrm{driven}}=n_{\mathrm{driver}}\frac{Z_{\mathrm{driver}}}{Z_{\mathrm{driven}}}`]], variables:[["i","Driver revolutions per driven revolution; dimensionless."],["Z_{\\mathrm{driver}}","Whole teeth on input gear."],["Z_{\\mathrm{driven}}","Whole teeth on output gear."],["n_{\\mathrm{driver}}","Input shaft speed in RPM."],["n_{\\mathrm{driven}}","Output shaft speed in RPM."]], interpretation:"A ratio above 1 reduces speed; a ratio below 1 increases speed. For directly meshing external gears the shafts turn in opposite directions.", referenceTitle:"Simple gear pairs", referenceHeaders:["Driver / driven teeth","Ratio; output at 1,200 RPM"], referenceRows:[["20 / 40","2:1; 600 RPM"],["40 / 20","0.5:1; 2,400 RPM"],["30 / 30","1:1; 1,200 RPM"]], mistakes:["Reversing the driver and driven tooth counts.","Assuming ideal torque is actual delivered torque.","Applying a single-pair formula to a compound train without multiplying stage ratios."], sources:[gears] },
};

const electricity: ExtraCalc = {
  id:"electricity-cost", name:"Electricity Cost Calculator", category:"business-calculators", group:"Business & estimating", keyword:"electricity cost calculator",
  description:"Estimate energy use and cost for identical electrical devices from power, operating time and your energy rate.",
  snippet:"Calculate kWh and electricity cost from watts, hours per day, days, devices and your rate per kWh, with a transparent worked example.", related:["watts-to-amps","project-cost","overhead"],
  spec:{fields:[pos("watts","Power per device (W)",1000),n("hours","Operating hours per day",4,undefined,0,24),count("days","Operating days",30),count("devices","Identical devices",1),n("rate","Energy rate ($/kWh)",0.2)],tip:"Use actual measured or nameplate power and your marginal energy rate. This estimates energy charges only."},
  help:{watts:"Power draw of one device in watts while running; measured average power is best for cycling equipment.",hours:"Average hours each device runs on an operating day, between 0 and 24.",days:"Whole number of operating days in the estimate period.",devices:"Number of identical devices at the same power and schedule.",rate:"Your marginal price per kilowatt-hour in dollars; check the utility bill or tariff."},
  settings:{advanced:["devices","rate"],secondary:"Energy used",estimate:false,measure:"Read watts from a meter or equipment label, then estimate average runtime and enter the energy rate from your bill.",scope:"Includes the entered devices' variable energy charge only. Excludes fixed charges, demand charges, taxes, time-of-use pricing and varying or standby power."},
  compute:(c)=>{const kwh=c.num("watts")/1000*c.num("hours")*c.num("days")*c.num("devices"),cost=kwh*c.num("rate");c.line("Energy used",kwh,"kWh");c.line("Daily energy per device",c.num("watts")/1000*c.num("hours"),"kWh");c.line("Cost per operating day",cost/c.num("days"),"$");c.total("Estimated energy cost",cost);c.step(`${c.f(c.num("watts"))} W ÷ 1,000 × ${c.f(c.num("hours"))} h/day × ${c.num("days")} days × ${c.num("devices")} devices = ${c.f(kwh)} kWh.`);c.step(`${c.f(kwh)} kWh × $${c.f(c.num("rate"))}/kWh = $${c.f(cost)}.`);},
  diagram:(c)=>{const one=c.num("watts")/1000*c.num("hours")*c.num("days");return{kind:"bars",title:"Energy by device count",description:"Consumption grows linearly with identical devices.",caption:"The labeled cost also depends on the entered rate.",labels:["One device","All devices"],ratios:[one,one*c.num("devices")]};},
  guide:{formula:"Energy (kWh) = power (W) ÷ 1,000 × hours per day × operating days × devices. Energy cost = kWh × entered $/kWh rate.",example:"One 1,000 W device running 4 hours per day for 30 days uses 1,000/1,000 × 4 × 30 = 120 kWh; at $0.20/kWh, the energy charge is $24.",steps:["Find the average operating watts for each identical device.","Enter daily hours, days, number of devices and your rate per kWh.","Review the kWh and variable energy charge; add bill fees separately."],limits:"A fixed wattage and a single flat tariff are assumed. Cycling equipment, standby use, demand charges, tiered rates and taxes require separate treatment.",faq:[["Should I use a nameplate or a meter?","A measured average is usually better for devices whose power changes during operation."],["Does the result include the whole utility bill?","No. It only multiplies estimated kWh by your entered energy rate."]]},
  method:{equations:[["Energy",String.raw`E=\frac{W}{1000}hDN`],["Variable energy cost",String.raw`C=Er`]],variables:[["E","Energy use in kilowatt-hours (kWh)."],["W","Running watts per device."],["h","Operating hours per day, 0 to 24."],["D","Number of operating days."],["N","Number of identical devices."],["r","Entered dollars per kWh."],["C","Estimated variable energy cost in dollars."]],interpretation:"The estimate covers only the devices and the schedule entered. Compare kWh with a meter or bill before using the cost in a quote.",referenceTitle:"Illustrative use at $0.20/kWh",referenceHeaders:["One device", "Energy and cost"],referenceRows:[["100 W × 10 h × 30 d","30 kWh; $6"],["1,000 W × 4 h × 30 d","120 kWh; $24"],["2,000 W × 8 h × 20 d","320 kWh; $64"]],mistakes:["Forgetting to divide watts by 1,000.","Using a price per day as though it were a price per kWh.","Treating a variable energy charge as the entire bill."],sources:[energy]},
};

const rpm: ExtraCalc = {
  id:"rpm",name:"RPM Calculator",category:"construction-calculators",group:"Workshop & engineering",keyword:"rpm calculator",description:"Convert shaft revolutions per minute to revolutions per second, angular speed, period and rim speed.",snippet:"Convert RPM to rev/s, rad/s, seconds per turn and wheel rim speed with a diameter input in inches or centimeters.",related:["gear-ratio","speed-conversion","angle-conversion"],
  spec:{fields:[pos("speed","Rotational speed (RPM)",60),pos("diameter","Wheel diameter",12,"small")],tip:"Measure the actual rotating diameter for rim speed. This is a kinematic conversion, not a safe-speed rating."},
  help:{speed:"Shaft or wheel revolutions per minute.",diameter:"Actual outside diameter of the rotating wheel, in inches or centimeters as shown. Required only for rim speed."},
  settings:{advanced:["diameter"],secondary:"Angular speed",estimate:false,measure:"Read RPM from a tachometer or equipment specification; measure the rotating outside diameter for rim speed.",scope:"Ideal steady rotation. Does not account for slip, acceleration, vibration, material limits or safe equipment ratings."},
  compute:(c)=>{const rev=c.num("speed")/60,rad=rev*2*Math.PI,sec=1/rev,ftPerSec=Math.PI*c.us("diameter")/12*rev;c.main("Revolutions per second",rev,"rev/s");c.line("Angular speed",rad,"rad/s");c.line("Seconds per revolution",sec,"s/rev");c.line("Rim speed",ftPerSec,"ft/s");c.line("Rim speed metric",ftPerSec*0.3048,"m/s");c.step(`${c.f(c.num("speed"))} RPM ÷ 60 = ${c.f(rev)} rev/s; multiply by 2π for ${c.f(rad)} rad/s.`);c.step(`Circumference = π × ${c.f(c.us("diameter"))} in; rim speed = circumference × ${c.f(rev)} rev/s ÷ 12 = ${c.f(ftPerSec)} ft/s.`);},
  diagram:(c)=>({kind:"bars",title:"Rotation measures",description:"Numeric RPM and revolutions per second for the entered speed.",caption:"These bars use different time units; read their labels before comparing numbers.",labels:["RPM","rev/s"],ratios:[c.num("speed"),c.num("speed")/60]}),
  guide:{formula:"Revolutions per second = RPM/60; angular speed = 2π × RPM/60 rad/s; seconds per turn = 60/RPM; rim speed = π × diameter × RPM/60 in matching length per second.",example:"At 60 RPM, one turn takes 1 second and angular speed is 2π ≈ 6.283 rad/s. A 12 in diameter wheel has a rim speed of π ft/s, about 3.142 ft/s or 0.958 m/s.",steps:["Enter a positive rotational speed in RPM.","Measure the wheel diameter if rim speed matters.","Read angular speed, period and rim speed in the labeled units."],limits:"Steady rigid rotation is assumed. The result is not an equipment safe-speed certification. A slipping belt or tire has a different contact speed.",faq:[["Is 60 RPM one revolution each second?","Yes. Divide 60 revolutions per minute by 60 seconds per minute."],["Does wheel diameter affect RPM?","No. It changes rim speed at a given RPM, not the angular rotation rate."]]},
  method:{equations:[["Rotation conversions",String.raw`f=\frac{n}{60},\quad \omega=2\pi f,\quad P=\frac1f`],["Rim speed",String.raw`v=\pi d f`]],variables:[["n","Rotational speed in revolutions per minute (RPM)."],["f","Revolutions per second."],["ω","Angular speed in radians per second."],["P","Time per revolution in seconds."],["d","Wheel diameter in the length unit used for v."],["v","Rim speed in matching length units per second."]],interpretation:"RPM is independent of wheel size, while rim speed rises in direct proportion to diameter.",referenceTitle:"Common shaft speeds",referenceHeaders:["RPM","rev/s and seconds per turn"],referenceRows:[["30","0.5 rev/s; 2 s"],["60","1 rev/s; 1 s"],["120","2 rev/s; 0.5 s"]],mistakes:["Using radius as diameter in the rim-speed formula.","Forgetting to convert minutes to seconds.","Confusing angular speed in rad/s with rim speed in length/s."],sources:[nist]},
};

const physics = {
  title: "OpenStax College Physics 2e: electric power and energy",
  url: "https://openstax.org/books/college-physics-2e/pages/20-4-electric-power-and-energy",
};
const threePhase = {
  title: "Schneider Electric Electrical Installation Guide: single- and three-phase active power",
  url: "https://www.electrical-installation.org/enwiki/Definition_of_reactive_power",
};
const circuits = {
  title: "OpenStax College Physics 2e: resistors in series and parallel",
  url: "https://openstax.org/books/college-physics-2e/pages/21-1-resistors-in-series-and-parallel",
};

const wattsToAmps: ExtraCalc = {
  id: "watts-to-amps", name: "Watts to Amps Calculator", category: "construction-calculators", group: "Electrical & solar",
  keyword: "watts to amps calculator", description: "Convert real electrical power to current for DC, single-phase AC or balanced three-phase AC using the appropriate voltage and power factor.",
  snippet: "Calculate amps from watts and volts for DC, single-phase AC or balanced three-phase AC. AC modes account for power factor and line voltage.",
  related: ["electricity-cost", "voltage-divider"],
  spec: { fields: [select("mode", "Electrical system", ["DC", "Single-phase AC", "Balanced three-phase AC"]), pos("watts", "Real power (W)", 1200), pos("volts", "Voltage (V)", 120), n("pf", "Power factor", 0.9, undefined, 0.000001, 1)], tip: "Use real input power in watts, not volt-amperes. In three-phase mode enter line-to-line voltage and the balanced load's power factor." },
  help: { mode: "Choose the actual circuit type; three-phase assumes a balanced load.", watts: "Real electrical input power in watts; motor output rating is not the same quantity.", volts: "DC or single-phase supply voltage, or three-phase line-to-line voltage.", pf: "AC real-power factor, greater than 0 and at most 1. It is not motor efficiency." },
  settings: { advanced: ["pf"], secondary: "Apparent power", estimate: false, measure: "Read input watts, voltage and, for AC, power factor from suitable equipment information or measurement.", scope: "Arithmetic current estimate only. Excludes motor starting current, harmonics, phase imbalance, conductor sizing and protective-device selection." },
  visible: (key, values) => key !== "pf" || values.mode !== "DC",
  compute: (c) => {
    const p = c.num("watts"), v = c.num("volts"), pf = c.v.mode === "DC" ? 1 : c.num("pf");
    const phaseFactor = c.v.mode === "Balanced three-phase AC" ? Math.sqrt(3) : 1;
    const amps = p / (phaseFactor * v * pf), apparent = p / pf;
    c.main("Estimated current", amps, "A");
    c.line("Apparent power", apparent, "VA");
    c.line("Real power", p, "W");
    if (c.v.mode !== "DC") c.line("Power factor", pf);
    c.step(`${c.v.mode}: ${c.f(p)} W ÷ (${phaseFactor === 1 ? "1" : "√3"} × ${c.f(v)} V × ${c.f(pf)}) = ${c.f(amps)} A.`);
    c.step(`Apparent power is ${c.f(p)} W ÷ ${c.f(pf)} = ${c.f(apparent)} VA. Current is a running estimate, not a breaker or cable rating.`);
  },
  diagram: (c) => { const pf=c.v.mode==="DC"?1:c.num("pf");return { kind:"bars",title:"Real and apparent power",description:"Power factor relates watts to volt-amperes in the selected mode.",caption:"DC uses a factor of 1; these bars are power quantities, not current ratings.",labels:["Real power W","Apparent power VA"],ratios:[c.num("watts"),c.num("watts")/pf] }; },
  guide: { formula:"DC: I = P/V. Single-phase AC: I = P/(V × PF). Balanced three-phase AC: line current I = P/(√3 × line-to-line V × PF). P is real input power in watts.",example:"A 1,200 W DC load at 120 V draws 1,200/120 = 10 A. At 120 V single-phase AC and PF 0.8, a 1,200 W load draws 12.5 A.",steps:["Choose DC, single-phase AC or balanced three-phase AC.","Enter real input watts and the matching voltage; add power factor for AC.","Read estimated running current and apparent power."],limits:"AC formulas assume steady sinusoidal operation and a known power factor. Three-phase assumes balance. Do not use the result alone to select wire, fuses or breakers.",faq:[["Can I use nameplate horsepower as watts?","No. Motor output horsepower is not real electrical input watts; efficiency must be considered separately."],["What is the voltage for three-phase mode?","Enter measured line-to-line voltage, not line-to-neutral voltage."]] },
  method: { equations:[["DC",String.raw`I=\frac{P}{V}`],["Single-phase AC",String.raw`I=\frac{P}{V\,PF}`],["Balanced three-phase AC",String.raw`I=\frac{P}{\sqrt{3}\,V_{LL}\,PF}`]], variables:[["I","Estimated running current in amperes."],["P","Real electrical input power in watts."],["V","DC or single-phase supply voltage in volts."],["V_{LL}","Three-phase line-to-line voltage in volts."],["PF","Power factor, above 0 and at most 1."]], interpretation:"The current is a steady operating estimate. Compare it with manufacturer data and applicable local design requirements before selecting equipment.", referenceTitle:"Examples at 1,200 W", referenceHeaders:["System", "Estimated current"], referenceRows:[["120 V DC","10 A"],["120 V single-phase, PF 0.8","12.5 A"],["208 V three-phase, PF 1","3.33 A"]], mistakes:["Using apparent VA as real W without accounting for PF.","Using line-to-neutral voltage in the three-phase line formula.","Sizing a circuit from running current alone while ignoring starting and protection requirements."], sources:[physics, threePhase] },
};

const voltageDivider: ExtraCalc = {
  id: "voltage-divider", name: "Voltage Divider Calculator", category: "construction-calculators", group: "Electrical & solar", keyword: "voltage divider calculator",
  description: "Calculate output voltage and resistor current for an ideal DC two-resistor divider, optionally including a parallel output load.",
  snippet: "Find DC divider output voltage, branch currents and resistor power. Compare unloaded and loaded circuits with a transparent resistance calculation.",
  related: ["watts-to-amps", "electricity-cost"],
  spec: { fields: [select("mode", "Output condition", ["Unloaded", "Loaded"]), pos("input", "Input DC voltage (V)", 12), pos("top", "Top resistor R1 (Ω)", 1000), pos("bottom", "Bottom resistor R2 (Ω)", 1000), pos("load", "Output load resistance (Ω)", 1000)], tip: "R1 is between the source and output node; R2 is from the output node to return. The load, when selected, is parallel with R2." },
  help: { mode: "Choose Loaded when a device is connected between output and return.", input: "Ideal DC source voltage across the entire two-resistor divider.", top: "Resistance from source positive to the output junction.", bottom: "Resistance from output junction to return.", load: "Input resistance of the connected load; it is parallel with the lower resistor." },
  settings: { advanced: ["load"], secondary: "Divider current", estimate: false, measure: "Measure or obtain the resistor and load values in ohms. Connect R1 above the junction and R2 below it in the intended model.", scope: "Ideal steady DC resistive model. Excludes source resistance, tolerances, temperature rise, transients, nonlinear loads and component safety ratings." },
  visible: (key, values) => key !== "load" || values.mode === "Loaded",
  compute: (c) => {
    const r1=c.num("top"),r2=c.num("bottom"),rl=c.v.mode==="Loaded"?c.num("load"):Infinity;
    const lower=c.v.mode==="Loaded"?r2*rl/(r2+rl):r2;
    const current=c.num("input")/(r1+lower),out=current*lower,loadCurrent=c.v.mode==="Loaded"?out/rl:0;
    c.main("Output voltage",out,"V");c.line("Effective lower resistance",lower,"Ω");c.line("Divider current",current,"A");c.line("R1 power",current*current*r1,"W");c.line("R2 power",out*out/r2,"W");
    if(c.v.mode==="Loaded")c.line("Load current",loadCurrent,"A");
    c.step(c.v.mode==="Loaded"?`R2 in parallel with the load = ${c.f(r2)} × ${c.f(rl)} ÷ (${c.f(r2)} + ${c.f(rl)}) = ${c.f(lower)} Ω.`:`With no output load, effective lower resistance is R2 = ${c.f(lower)} Ω.`);
    c.step(`${c.f(c.num("input"))} V × ${c.f(lower)} Ω ÷ (${c.f(r1)} + ${c.f(lower)}) Ω = ${c.f(out)} V; source current = ${c.f(current)} A.`);
  },
  diagram: (c) => { const a=c.num("top"),b=c.num("bottom"),l=c.v.mode==="Loaded"?c.num("load"):Infinity,lower=c.v.mode==="Loaded"?b*l/(b+l):b;return{kind:"bars",title:"Source and divider output",description:"Output voltage falls when the selected load reduces the effective lower resistance.",caption:"Bars show DC voltage magnitudes at the input and junction.",labels:["Input V","Output V"],ratios:[c.num("input"),c.num("input")*lower/(a+lower)]}; },
  guide: { formula:"Unloaded: Vout = Vin × R2/(R1+R2). Loaded: replace R2 with R2||RL = R2×RL/(R2+RL), then Vout = Vin × (R2||RL)/(R1+R2||RL).",example:"A 12 V source with R1 = R2 = 1,000 Ω gives 6 V unloaded. Add a 1,000 Ω load across R2: lower resistance is 500 Ω and output becomes 12 × 500/1,500 = 4 V.",steps:["Enter DC source voltage and the top and bottom resistances.","Select Loaded and enter the load resistance if a device draws current from the output.","Review output voltage, source current and dissipated power."],limits:"Assumes ideal steady DC and fixed resistances. Real source impedance, resistor tolerance and changing loads can shift output; verify component wattage separately.",faq:[["Why does a load lower output voltage?","Its resistance in parallel with R2 lowers the effective bottom leg of the divider."],["Can this supply a motor or large device?","A simple divider is generally unsuitable as a regulated power supply; this tool only models ideal resistors."]] },
  method: { equations:[["Parallel lower resistance",String.raw`R_{\mathrm{low}}=\frac{R_2R_L}{R_2+R_L}\quad\text{(loaded)}`],["Output voltage",String.raw`V_{\mathrm{out}}=V_{\mathrm{in}}\frac{R_{\mathrm{low}}}{R_1+R_{\mathrm{low}}}`],["Source current",String.raw`I=\frac{V_{\mathrm{in}}}{R_1+R_{\mathrm{low}}}`]],variables:[["V_{\\mathrm{in}}","Ideal input DC voltage."],["V_{\\mathrm{out}}","Voltage from output junction to return."],["R_1","Upper resistor in ohms."],["R_2","Lower resistor in ohms."],["R_L","Output load resistance in ohms when selected."],["R_{\\mathrm{low}}","Effective lower-leg resistance in ohms; R2 without a load."],["I","Current through R1 in amperes."]],interpretation:"The loaded output may be much lower than the unloaded value. Check the actual device's input resistance and voltage requirements.",referenceTitle:"12 V, two 1 kΩ resistors",referenceHeaders:["Output condition", "Output"],referenceRows:[["No load","6 V"],["1 kΩ load","4 V"],["2 kΩ load","4.8 V"]],mistakes:["Putting the load in series instead of parallel with R2.","Confusing the top and bottom resistor positions.","Ignoring resistor power dissipation and real source or load behaviour."],sources:[circuits] },
};

const slopeSource = {
  title: "US Geological Survey: determining percent and angle of slope",
  url: "https://www.usgs.gov/educational-resources/determine-percent-slope-and-angle-slope",
};
const slope: ExtraCalc = {
  id: "slope", name: "Slope Calculator", category: "construction-calculators", group: "Measurements & conversions", keyword: "slope calculator",
  description: "Turn measured vertical rise and horizontal run into percent grade, angle, 1-in ratio and sloped length.",
  snippet: "Calculate percent slope, degrees, rise per 12 units and sloped distance from rise and horizontal run in feet or meters.",
  related: ["percent-slope-formula", "roof-pitch", "linear-feet", "angle-conversion"],
  spec: { fields: [n("rise", "Vertical rise (+) or fall (−)", 2, "length", -1e9, 1e9), pos("run", "Horizontal run", 20, "length")], tip: "Rise is signed elevation change. Run is the horizontal distance, not the distance measured along the sloped surface." },
  help: { rise: "Vertical elevation difference from start to end. Enter a negative number for a fall.", run: "Positive horizontal distance between the two points, in the same unit as rise." },
  settings: { advanced: [], secondary: "Slope angle", estimate: false, measure: "Measure horizontal run from a plan or level line and vertical rise between the same endpoints. Do not substitute sloped tape distance for run.", scope: "Geometric slope of one straight segment. Does not check drainage, accessibility, retaining structures or building requirements." },
  compute: (c) => {
    const rise=c.us("rise"),run=c.us("run"),gradient=rise/run,grade=gradient*100,angle=Math.atan(gradient)*180/Math.PI,length=Math.hypot(run,rise);
    c.main("Slope grade",grade,"%");c.line("Slope angle",angle,"°");c.line("Rise per 12 horizontal units",gradient*12,"per 12");c.line("Horizontal run per 1 rise",rise===0?null:Math.abs(run/rise),"run:1 rise");c.line("Sloped length",c.out("length",length),c.unit("length"));
    c.step(`${c.f(c.out("length",rise))} ${c.unit("length")} rise ÷ ${c.f(c.out("length",run))} ${c.unit("length")} horizontal run = ${c.f(gradient)} gradient = ${c.f(grade)}%.`);
    c.step(`atan(${c.f(gradient)}) = ${c.f(angle)}°; √(rise² + run²) = ${c.f(c.out("length",length))} ${c.unit("length")} sloped length.`);
  },
  diagram: (c) => ({ kind:"bars",title:"Rise and horizontal run",description:"Signed rise or fall and horizontal run for the entered segment.",caption:"Bar heights show absolute lengths; the labels retain the direction of the rise.",labels:[`Rise ${c.f(c.num("rise"))} ${c.unit("length")}`,`Run ${c.f(c.num("run"))} ${c.unit("length")}`],ratios:[Math.abs(c.num("rise")),c.num("run")] }),
  guide: { formula:"Gradient = vertical rise ÷ horizontal run. Grade (%) = 100 × gradient. Angle (°) = arctan(gradient) × 180/π. Sloped length = √(rise² + run²).",example:"A 2 ft rise over a 20 ft horizontal run has gradient 0.1, 10% grade, 5.7106° angle and √404 ≈ 20.0998 ft sloped length.",steps:["Measure rise or fall between the endpoints.","Measure the corresponding horizontal run.","Compare signed grade, angle and sloped length using the same units."],limits:"A single straight segment is assumed. Negative rise represents a fall. A zero rise is level; the horizontal-run-per-rise ratio is undefined there.",faq:[["Can a slope exceed 100%?","Yes. A rise larger than the horizontal run gives grade over 100% and an angle above 45°."],["Is run the sloped tape distance?","No. It is the horizontal projection between endpoints."]] },
  method: { equations:[["Grade",String.raw`G=100\frac{H}{R}`],["Angle and length",String.raw`\theta_{\deg}=\frac{180}{\pi}\arctan(H/R),\quad L=\sqrt{H^2+R^2}`]],variables:[["H","Signed vertical rise or fall in feet or meters."],["R","Positive horizontal run in the same unit."],["G","Signed grade in percent."],["θ","Angle from horizontal, in degrees when displayed."],["L","Sloped segment length in the input length unit."]],interpretation:"Positive grade climbs from start to end; negative grade descends. The length is along the straight slope, not horizontal plan distance.",referenceTitle:"Sample straight slopes",referenceHeaders:["Rise / horizontal run", "Grade and angle"],referenceRows:[["0 / 20","0%; 0°"],["1 / 20","5%; 2.862°"],["2 / 20","10%; 5.711°"],["10 / 20","50%; 26.565°"]],mistakes:["Using sloped length instead of horizontal run.","Mixing feet and inches without converting.","Treating 100% grade as 100 degrees rather than 45 degrees."],sources:[slopeSource] },
};

const interpolation: ExtraCalc = {
  id: "linear-interpolation", name: "Linear Interpolation Calculator", category: "construction-calculators", group: "Measurements & conversions", keyword: "linear interpolation calculator",
  description: "Estimate an intermediate value on a straight line through two known points.",
  snippet: "Calculate an interpolated value from two known points, with a step-by-step formula, examples and clear extrapolation limits.",
  related: ["slope", "square-footage"],
  spec: { fields: [n("x1", "First input x₁", 0, undefined, -1e9, 1e9), n("y1", "First output y₁", 10, undefined, -1e9, 1e9), n("x2", "Second input x₂", 10, undefined, -1e9, 1e9), n("y2", "Second output y₂", 30, undefined, -1e9, 1e9), n("x", "Input to estimate x", 4, undefined, -1e9, 1e9)], tip: "Enter two points in consistent units. The input to estimate must lie between their x values." },
  help: { x1:"Input coordinate for the first known point.", y1:"Output coordinate measured at the first input.", x2:"Input coordinate for the second known point; must differ from x₁.", y2:"Output coordinate measured at the second input, in the same unit as y₁.", x:"Input value between x₁ and x₂, in the same unit as both." },
  settings: { advanced: [], secondary: "Position between inputs", estimate: false, measure: "Use two known values from the same table or measurement series and keep each axis in consistent units.", scope: "Assumes a straight-line relationship between the two points. Does not extrapolate or assess whether linear interpolation is valid for a material, code table or engineering design." },
  compute: (c) => { const x1=c.num("x1"),x2=c.num("x2"),x=c.num("x"),y1=c.num("y1"),y2=c.num("y2"); if(x1===x2) throw Error("The two input coordinates must be different."); if(x<Math.min(x1,x2)||x>Math.max(x1,x2)) throw Error("The input to estimate must be between the two known input coordinates."); const f=(x-x1)/(x2-x1), y=y1+f*(y2-y1); c.main("Interpolated value",y);c.line("Position between inputs",f*100,"%");c.line("Change in output",y-y1);c.step(`(${c.f(x)} − ${c.f(x1)}) ÷ (${c.f(x2)} − ${c.f(x1)}) = ${c.f(f)} of the interval.`);c.step(`${c.f(y1)} + ${c.f(f)} × (${c.f(y2)} − ${c.f(y1)}) = ${c.f(y)}.`); },
  diagram: (c) => { const f=(c.num("x")-c.num("x1"))/(c.num("x2")-c.num("x1")); return {kind:"bars",title:"Position in the interval",description:"Fraction of the way from the first input to the second.",caption:"The output is calculated on the straight line between the two points.",labels:["From first point","Remaining interval"],ratios:[f,1-f]}; },
  guide: { formula:"Divide the difference between the target input and the first input by the difference between the two inputs. Multiply that fraction by the change in output and add the first output.",example:"For (x₁, y₁) = (0, 10), (x₂, y₂) = (10, 30), and x = 4, the interval fraction is 4/10 = 0.4 and y = 10 + 0.4 × 20 = 18.",steps:["Enter two known points using consistent units.","Enter an input between their x coordinates.","Read the estimated output and position between the points."],limits:"Linear interpolation assumes a straight relationship only between the given points. Extrapolation is rejected. Confirm whether the source table permits interpolation before applying a result.",faq:[["Can I enter the points in reverse order?","Yes. The calculation works in either order if the target lies between the inputs."],["Can I estimate beyond the two points?","No. Values outside the interval are rejected because they require extrapolation."]] },
  method: { equations:[["Interval fraction",String.raw`t=\frac{x-x_1}{x_2-x_1}`],["Interpolated output",String.raw`y=y_1+t(y_2-y_1)`]],variables:[["x_1,x_2","Distinct input coordinates in a common unit."],["y_1,y_2","Outputs at those inputs, in a common unit."],["x","Input to estimate between the known inputs."],["t","Dimensionless position from the first to the second point."],["y","Estimated output in the same unit as y₁ and y₂."]],interpretation:"The result is an estimate on the straight segment connecting the two input points, not a guarantee that the underlying relationship is linear.",referenceTitle:"Examples between (0, 10) and (10, 30)",referenceHeaders:["Input x","Estimated y"],referenceRows:[["0","10"],["4","18"],["10","30"]],mistakes:["Entering identical x values, causing division by zero.","Mixing units between the two points.","Assuming a curved relationship or a code table can always be interpolated linearly."],sources:[{title:"NIST: linear interpolation",url:"https://www.itl.nist.gov/div898/software/dataplot/refman2/ch3/lin_inte.pdf"}] },
};

export const calcs: ExtraCalc[] = [dew, gear, electricity, rpm, wattsToAmps, voltageDivider, slope, interpolation];

