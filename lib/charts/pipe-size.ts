import type { Chart } from "./types";

// Listed nominal OD and wall values in inches, in the order Schedule 10, 40, 80.
const dimensions: [string, number, number, number, number][] = [
  ["1/2", 0.840, 0.083, 0.109, 0.147],
  ["3/4", 1.050, 0.083, 0.113, 0.154],
  ["1", 1.315, 0.109, 0.133, 0.179],
  ["1-1/4", 1.660, 0.109, 0.140, 0.191],
  ["1-1/2", 1.900, 0.109, 0.145, 0.200],
  ["2", 2.375, 0.109, 0.154, 0.218],
  ["2-1/2", 2.875, 0.120, 0.203, 0.276],
  ["3", 3.500, 0.120, 0.216, 0.300],
  ["3-1/2", 4.000, 0.120, 0.226, 0.318],
  ["4", 4.500, 0.120, 0.237, 0.337],
  ["5", 5.563, 0.134, 0.258, 0.375],
  ["6", 6.625, 0.134, 0.280, 0.432],
  ["8", 8.625, 0.148, 0.322, 0.500],
  ["10", 10.750, 0.165, 0.365, 0.594],
  ["12", 12.750, 0.180, 0.406, 0.688],
];

export const pipeSizeChart: Chart = {
  id: "pipe-size-chart",
  name: "Steel Pipe Size and Schedule Chart",
  group: "Plumbing, water & drainage",
  keyword: "pipe size chart",
  description: "Compare nominal steel pipe sizes and calculated bores for Schedules 10, 40 and 80.",
  snippet: "Look up steel pipe outside diameter, wall thickness and calculated inside diameter for Schedules 10, 40 and 80 in inches and millimeters.",
  related: ["pipe-volume-calculator", "pipe-volume-formula", "inches-to-millimeters-chart"],
  intro: "Match the pipe's nominal size and schedule to find the outside diameter and wall. For example, NPS 2 Schedule 40 has a 2.375 in outside diameter and a 0.154 in wall, giving a calculated 2.067 in inside diameter.",
  scope: {
    region: "US Nominal Pipe Size designations with millimeter equivalents.",
    standard: "Common steel pipe dimensions in the United Pipe & Steel reference based on the NPS and schedule system.",
    edition: "Published supplier table for NPS ½–12 and Schedules 10, 40 and 80.",
    limits: "Listed nominal dimensions for steel only. Actual dimensions vary by tolerance and product specification. Verify the grade, pressure, service and applicable standard separately.",
  },
  tables: [10, 40, 80].map((schedule, index) => ({
    title: "Schedule " + schedule + " steel pipe",
    headers: ["NPS", "OD (in)", "Wall (in)", "Calculated ID (in)", "OD (mm)", "Wall (mm)", "Calculated ID (mm)"],
    rows: dimensions.map(([size, od, ...wallBySchedule]) => {
      const wall = wallBySchedule[index];
      const id = od - 2 * wall;
      return [size, od.toFixed(3), wall.toFixed(3), id.toFixed(3), (od * 25.4).toFixed(3), (wall * 25.4).toFixed(3), (id * 25.4).toFixed(3)];
    }),
    note: "Inside diameter = outside diameter minus twice the wall thickness. Metric values convert the inch data before rounding.",
  })),
  howTo: ["Find the nominal size and schedule on the order or pipe markings.", "Use the corresponding calculated bore as a nominal value in the Pipe Volume Calculator. Measure the bore if product tolerances matter."],
  faq: [["What changes between Schedules 40 and 80?", "At the same nominal size the listed outside diameter stays fixed. The thicker Schedule 80 wall reduces the bore."], ["Is this chart suitable for PVC or stainless pipe?", "Use the applicable product reference for those materials and their schedule designations. This table covers the listed steel products."]],
  sources: [{ title: "United Pipe & Steel size and schedule dimensions", url: "https://unitedpipe.com/products/steel-pipe/pipe-size-chart/" }],
};
