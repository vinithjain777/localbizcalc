import { count, n, pos } from "../../calc-fields";
import { bars, job } from "./job-tools";

const group = "Workshop & engineering";
const trig = {
  title: "OpenStax · Right triangle trigonometry",
  url: "https://assets.openstax.org/oscms-prodcms/media/documents/calculus-volume-1_-_WEB.pdf#page=65",
};
const radians = Math.PI / 180;
export const calcs = [
  job({
    id: "bolt-circle",
    name: "Bolt Circle",
    group,
    measurementOnly: true,
    related: ["angle-conversion", "drill-bit-size-chart", "length-conversion"],
    description:
      "Find adjacent hole spacing, angular pitch and center coordinates for a circular pattern using diameter, count and start angle.",
    fields: [
      [
        pos("D", "Pitch circle diameter", 8, "small"),
        "Measure the diameter through the hole centers.",
      ],
      [
        count("N", "Equally spaced holes", 6, 2),
        "Count the full pattern including the first hole.",
      ],
      [
        n("A", "First angle (°)", 0, undefined, 0, 360),
        "Set the first hole counterclockwise from the positive horizontal axis.",
      ],
      [
        count("I", "Hole number to locate", 2),
        "Select a hole numbered from one around the circle.",
      ],
    ],
    secondary: "Angular pitch",
    source: trig,
    formula:
      "Adjacent spacing is the straight chord between neighboring centers. The selected hole angle is A + (I − 1) × 360°/N. Coordinates are relative to the pattern center.",
    equations: [
      ["Chord", "D\\sin(180^\\circ/N)"],
      ["Center coordinates at angle θ", "(D\\cos\\theta/2,D\\sin\\theta/2)"],
    ],
    example:
      "With six holes on an 8 in circle the pitch is 60° and adjacent spacing is 4 in. Starting at 0°, hole two is at (2, 3.464) in.",
    reference: [
      "Holes on an 8 in circle",
      "Chord",
      [
        ["4", "5.657 in"],
        ["6", "4 in"],
        ["8", "3.061 in"],
      ],
    ],
    interpretation:
      "Use signed horizontal and vertical coordinates from the same center datum.",
    limits:
      "Uniform geometric spacing only. Excludes hole diameters, tolerances, edge distances and load capacity.",
    mistakes: [
      "Measuring the outside flange",
      "Using arc length for a straight measurement",
      "Counting the first position twice",
    ],
    faq: [
      [
        "Can an odd number of holes have a bolt circle?",
        "Yes. The pitch diameter still passes through each center even without an opposite hole.",
      ],
      [
        "How do I rotate the pattern?",
        "Change the first angle. The coordinates rotate while chord length stays fixed.",
      ],
    ],
    solve(c) {
      const holes = c.num("N"),
        index = c.num("I"),
        d = c.num("D"),
        pitch = 360 / holes;
      if (index > holes)
        throw Error(
          "Hole number to locate: choose a number within the pattern.",
        );
      const angle = (c.num("A") + (index - 1) * pitch) % 360;
      const component = (x: number) => (Math.abs(x) < 1e-14 ? 0 : (d * x) / 2);
      const unit = c.unit("small");
      c.main("Adjacent spacing", d * Math.sin(Math.PI / holes), unit);
      c.line("Angular pitch", pitch, "°");
      c.line("Selected angle", angle, "°");
      c.line("X coordinate", component(Math.cos(angle * radians)), unit);
      c.line("Y coordinate", component(Math.sin(angle * radians)), unit);
      c.step(
        `Divide 360° by ${holes} for ${c.f(pitch)}° per interval. Multiply diameter by the sine of half this angle.`,
      );
      c.step(
        `For hole ${index}, project the radius ${c.f(d / 2)} ${unit} at ${c.f(angle)}°.`,
      );
      return {
        kind: "bolt-circle",
        title: "Hole locations",
        description: "Selected center highlighted on the pitch circle.",
        caption: `Hole ${index} at ${c.f(angle)}° counterclockwise from the right. ${holes > 100 ? "Only the selected hole is drawn above 100 holes." : ""}`,
        labels: [c.f(d) + " " + unit],
        ratios: [holes, c.num("A"), index],
      };
    },
  }),
  job({
    id: "rolling-offset",
    name: "Rolling Offset",
    group: "Plumbing, water & drainage",
    measurementOnly: true,
    related: ["pipe-volume", "pvc-pipe-sizes-chart", "copper-pipe-sizes-chart"],
    description:
      "Calculate a rolling pipe offset from vertical rise and lateral shift, including travel, advance and cut length after takeouts.",
    fields: [
      [
        n("H", "Vertical offset", 3, "small"),
        "Measure the absolute vertical difference between parallel centerlines.",
      ],
      [
        n("W", "Lateral offset", 4, "small"),
        "Measure the sideways displacement perpendicular to the original run.",
      ],
      [
        n("A", "Fitting turn angle (°)", 45, undefined, 0.01, 90),
        "Use the angle of each of the two matching turns.",
      ],
      [
        n("T", "Total takeout", 0, "small"),
        "Add both center-to-end deductions for your fittings and joint details.",
      ],
    ],
    secondary: "Center travel",
    source: trig,
    formula:
      "Combine perpendicular offsets by Pythagoras. Divide the true offset by the sine of each fitting angle to obtain travel. Deduct the combined takeout once.",
    equations: [
      ["True offset", "\\sqrt{H^2+W^2}"],
      ["Cut length", "\\sqrt{H^2+W^2}/\\sin(A)-T"],
    ],
    example:
      "A 3 in rise and 4 in shift give 5 in true offset. At 45° the travel is 7.071 in and advance is 5 in. A combined 2 in takeout leaves 5.071 in.",
    reference: [
      "Angle for 5 in offset",
      "Travel",
      [
        ["30°", "10 in"],
        ["45°", "7.071 in"],
        ["90°", "5 in"],
      ],
    ],
    interpretation:
      "Check advance against available run and confirm deductions from the actual fitting data.",
    limits:
      "Geometry for two equal turns between parallel runs. Excludes slope, joining allowances beyond entered takeout and code or system design.",
    mistakes: [
      "Adding rise and shift directly",
      "Using one fitting deduction for two",
      "Confusing advance with travel",
    ],
    faq: [
      [
        "Can one offset be zero?",
        "Yes. With only one displacement, the true offset equals that measurement.",
      ],
      [
        "What is the roll angle?",
        "It is the angle of the displacement above the lateral direction, independent of the fitting turn angle.",
      ],
    ],
    solve(c) {
      const h = c.num("H"),
        w = c.num("W"),
        offset = Math.hypot(h, w),
        a = c.num("A") * radians;
      if (!offset)
        throw Error("Enter a vertical or lateral offset above zero.");
      const travel = offset / Math.sin(a),
        advance = c.num("A") === 90 ? 0 : travel * Math.cos(a),
        unit = c.unit("small");
      if (travel <= c.num("T"))
        throw Error("Total takeout: enter less than center travel.");
      c.line("True offset", offset, unit);
      c.line("Roll above lateral", Math.atan2(h, w) / radians, "°");
      c.line("Center travel", travel, unit);
      c.line("Advance", advance, unit);
      c.main("Cut length", travel - c.num("T"), unit);
      c.step(
        `Combine ${c.f(h)} and ${c.f(w)} at right angles for ${c.f(offset)} ${unit}.`,
      );
      c.step(
        `Divide by sin(${c.v.A}°) for ${c.f(travel)} ${unit}, then deduct ${c.f(c.num("T"))} ${unit}.`,
      );
      return bars(
        "Offset geometry",
        "Travel is measured along the diagonal.",
        ["True offset", offset],
        ["Advance", advance],
        ["Travel", travel],
      );
    },
  }),
  job({
    id: "pulley",
    name: "Pulley",
    group,
    measurementOnly: true,
    related: ["rpm", "gear-ratio", "speed-conversion"],
    description:
      "Calculate ideal driven RPM, belt pitch length and smaller pulley wrap angle for an open two-pulley belt drive.",
    fields: [
      [
        pos("D", "Driver pitch diameter", 4, "small"),
        "Use the pitch diameter of the input pulley.",
      ],
      [
        pos("F", "Driven pitch diameter", 8, "small"),
        "Use the output pulley’s pitch diameter.",
      ],
      [
        pos("C", "Shaft center distance", 18, "small"),
        "Measure center to center between parallel shafts.",
      ],
      [
        pos("N", "Input speed (RPM)", 1200),
        "Enter the rotational speed at the driver.",
      ],
    ],
    secondary: "Belt pitch length",
    source: {
      title: "tec-science · Belt length and wrap angles",
      url: "https://www.tec-science.com/mechanical-power-transmission/belt-drive/calculation-of-the-belt-length/",
    },
    formula:
      "Multiply input RPM by driver diameter divided by driven diameter. For an open belt, let r be half the absolute diameter difference. The belt follows two tangent spans and two contact arcs, with inverse sine in radians.",
    equations: [
      ["Driven RPM", "ND/F"],
      ["Pitch length", "2\\sqrt{C^2-r^2}+\\pi(D+F)/2+2r\\arcsin(r/C)"],
    ],
    example:
      "Two 6 in pitch diameters on 18 in centers give 36 + 6π ≈ 54.85 in of belt and a 1:1 speed ratio.",
    reference: [
      "Driven diameter with 4 in driver at 1,200 RPM",
      "Output",
      [
        ["2 in", "2,400 RPM"],
        ["4 in", "1,200 RPM"],
        ["8 in", "600 RPM"],
      ],
    ],
    interpretation:
      "Compare pitch length with the belt manufacturer’s length designation and available adjustment.",
    limits:
      "Ideal open belt without slip, stretch or idlers. Excludes tension, power rating, clearance verification and equipment selection.",
    mistakes: [
      "Using outside instead of pitch diameter",
      "Applying open-belt geometry to a crossed belt",
      "Reversing driver and driven",
    ],
    faq: [
      [
        "Why is output slower with a larger driven pulley?",
        "A larger circumference requires more belt travel per revolution.",
      ],
      [
        "Is pitch length the outside belt length?",
        "Pitch length follows the effective pitch line. Outside and inside length conventions differ by belt section.",
      ],
    ],
    solve(c) {
      const d = c.num("D"),
        f = c.num("F"),
        distance = c.num("C"),
        r = Math.abs(d - f) / 2;
      if (distance <= (d + f) / 2)
        throw Error("Shaft center distance: separate the pitch circles.");
      const angle = Math.asin(r / distance),
        span = Math.sqrt(distance ** 2 - r ** 2);
      const length = 2 * span + (Math.PI * (d + f)) / 2 + 2 * r * angle;
      c.main("Driven speed", (c.num("N") * d) / f, "RPM");
      c.line("Belt pitch length", length, c.unit("small"));
      c.line("Small pulley wrap", 180 - (2 * angle) / radians, "°");
      c.line("Speed multiplier", d / f);
      c.step(`Multiply ${c.v.N} RPM by ${c.f(d / f)} for the output speed.`);
      c.step(
        `Two tangent spans of ${c.f(span)} plus ${c.f(length - 2 * span)} in combined arcs give ${c.f(length)} ${c.unit("small")}.`,
      );
      return bars(
        "Shaft speeds",
        "Ideal speed varies inversely with pitch diameter.",
        ["Driver", c.num("N")],
        ["Driven", (c.num("N") * d) / f],
      );
    },
  }),
  job({
    id: "bend-allowance",
    name: "Bend Allowance",
    group,
    measurementOnly: true,
    related: ["angle-conversion", "length-conversion", "steel-weight"],
    description:
      "Calculate neutral-axis bend allowance and flat length for a single sheet metal bend from tangent legs, radius and K-factor.",
    fields: [
      [
        pos("T", "Sheet thickness", 0.1, "small"),
        "Measure the original sheet thickness.",
      ],
      [
        pos("R", "Inside radius", 0.2, "small"),
        "Use the finished inside bend radius.",
      ],
      [
        n("A", "Bend through angle (°)", 90, undefined, 0.01, 180),
        "Measure rotation from flat. A right-angle bend turns through 90°.",
      ],
      [
        n("K", "K-factor", 0.4, undefined, 0, 1),
        "Use the neutral-axis fraction from your process data.",
      ],
      [
        n("L", "First tangent leg", 3, "small"),
        "Measure straight length up to the first tangent point.",
      ],
      [
        n("M", "Second tangent leg", 4, "small"),
        "Measure straight length beyond the second tangent point.",
      ],
    ],
    secondary: "Developed flat length",
    source: {
      title: "SOLIDWORKS · K-factor and bend allowance",
      url: "https://help.solidworks.com/2026/english/SolidWorks/sldworks/c_K_Factor.htm",
    },
    formula:
      "The neutral axis lies K times the material thickness above the inner surface. Multiply its radius by the bend angle in radians and add only the straight tangent legs.",
    equations: [
      ["Bend allowance", "\\pi A(R+KT)/180"],
      ["Flat length", "L+M+\\pi A(R+KT)/180"],
    ],
    example:
      "At 90°, 0.2 in inside radius, 0.1 in thickness and K = 0.4, the arc is 0.24π/2 ≈ 0.377 in. With 3 and 4 in tangent legs, the blank is about 7.377 in.",
    reference: [
      "Angle at 0.24 in neutral radius",
      "Allowance",
      [
        ["45°", "0.1885 in"],
        ["90°", "0.3770 in"],
        ["180°", "0.7540 in"],
      ],
    ],
    interpretation:
      "Use the developed length only with tangent dimensions and a verified process factor.",
    limits:
      "Single constant-radius bend. Excludes springback prediction, tooling selection, bend deduction from outside dimensions and material qualification.",
    mistakes: [
      "Using the included angle directly",
      "Adding outside flange lengths",
      "Treating K as a percentage",
    ],
    faq: [
      [
        "Which angle is used for a 120° included angle?",
        "A flat sheet starts at 180° included, so the bend turns through 60°.",
      ],
      [
        "Can I calculate only the arc?",
        "Set both straight legs to zero. The developed length then equals the allowance.",
      ],
    ],
    solve(c) {
      const radius = c.num("R") + c.num("K") * c.num("T"),
        arc = radius * c.num("A") * radians;
      const straight = c.num("L") + c.num("M"),
        unit = c.unit("small");
      c.line("Neutral radius", radius, unit);
      c.main("Bend allowance", arc, unit);
      c.line("Developed flat length", straight + arc, unit);
      c.step(
        `Neutral radius = ${c.f(c.num("R"))} + ${c.v.K} × ${c.f(c.num("T"))} = ${c.f(radius)} ${unit}.`,
      );
      c.step(
        `Multiply by ${c.f(c.num("A") * radians)} radians and add ${c.f(straight)} ${unit} of straight legs.`,
      );
      return bars(
        "Flat pattern lengths",
        "Straight legs end at the bend tangencies.",
        ["First leg", c.num("L")],
        ["Arc", arc],
        ["Second leg", c.num("M")],
      );
    },
  }),
];
