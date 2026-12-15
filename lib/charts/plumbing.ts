import type { Chart } from "./types";

const group = "Plumbing, water & drainage";
const threads: [string, number, number][] = [
  ["1/16", 0.308, 27],
  ["1/8", 0.401, 27],
  ["1/4", 0.533, 18],
  ["3/8", 0.668, 18],
  ["1/2", 0.832, 14],
  ["3/4", 1.043, 14],
  ["1", 1.305, 11.5],
  ["1-1/4", 1.649, 11.5],
  ["1-1/2", 1.888, 11.5],
  ["2", 2.362, 11.5],
];
const pex: [string, number, number][] = [
  ["3/8", 0.5, 0.35],
  ["1/2", 0.625, 0.475],
  ["5/8", 0.75, 0.574],
  ["3/4", 0.875, 0.671],
  ["1", 1.125, 0.862],
  ["1-1/4", 1.375, 1.054],
  ["1-1/2", 1.625, 1.244],
  ["2", 2.125, 1.629],
];
// Manufacturer's listed OD, then minimum wall and average ID for DR17 and DR11.
const ips: [number, number, number, number, number, number][] = [
  [2, 2.375, 0.14, 2.078, 0.216, 1.917],
  [3, 3.5, 0.206, 3.063, 0.318, 2.826],
  [4, 4.5, 0.265, 3.938, 0.409, 3.633],
  [6, 6.63, 0.39, 5.798, 0.602, 5.349],
  [8, 8.63, 0.507, 7.55, 0.784, 6.963],
  [10, 10.75, 0.632, 9.41, 0.977, 8.679],
  [12, 12.75, 0.75, 11.16, 1.159, 10.293],
];
export const plumbingCharts: Chart[] = [
  {
    id: "npt-thread-dimensions-chart",
    name: "NPT Thread Dimensions Chart",
    keyword: "npt thread dimensions",
    group,
    description:
      "Compare male NPT thread diameters, threads per inch and pitch.",
    snippet:
      "Look up nominal male NPT thread dimensions from 1/16 to 2 inches. Compare diameter, threads per inch and calculated pitch in millimeters.",
    related: [
      "pipe-size-chart",
      "inches-to-millimeters-chart",
      "plumbing-invoice-template",
    ],
    intro:
      "A 1/2 NPT male thread has 14 threads per inch and a guide diameter of 0.832 in. A 3/4 NPT thread has the same pitch, so check the diameter as well as the thread count.",
    scope: {
      region: "US tapered pipe thread sizes",
      standard: "NPT male identification dimensions in Swagelok’s thread guide",
      edition: "MS-13-77, revision 6, printed page 12",
      limits:
        "Identification aid only. Taper, measurement location and tolerances affect the reading. Use the applicable gauges and product specification for inspection.",
    },
    tables: [
      {
        title: "Tapered male NPT identification",
        headers: [
          "NPT size",
          "Guide diameter (in)",
          "Diameter (mm)",
          "Threads/in",
          "Pitch (mm)",
        ],
        rows: threads.map(([size, d, t]) => [
          size,
          d.toFixed(3),
          (25.4 * d).toFixed(2),
          String(t),
          (25.4 / t).toFixed(3),
        ]),
        note: "Pitch in millimeters = 25.4 divided by threads per inch. Metric diameters convert the displayed inch values and can differ slightly from independently rounded manufacturer data.",
      },
    ],
    howTo: [
      "Confirm that the documentation identifies a tapered male thread.",
      "Compare its pitch and diameter with the same row. Verify the exact designation on the fitting documentation.",
    ],
    faq: [
      [
        "Why does a half-inch marking measure more than half an inch?",
        "The marking is a nominal pipe designation. The external thread is larger.",
      ],
      [
        "Does a 14 TPI match prove compatibility?",
        "No. ISO tapered threads can share that pitch. Confirm the thread family and connection specification.",
      ],
    ],
    sources: [
      {
        title:
          "Swagelok — Thread and End Connection Identification Guide, male tapered table",
        url: "https://www.swagelok.com/-/media/distributor-media/a-b/bangalore/services/thread-and-endconnection-identification-guide.ashx#page=12",
      },
    ],
  },
  {
    id: "pex-tubing-size-chart",
    name: "PEX Tubing Size Chart",
    keyword: "pex tubing sizes",
    group,
    description:
      "Look up Uponor SDR9 PEX diameters and water volume per 100 feet.",
    snippet:
      "Compare Uponor SDR9 PEX tubing sizes from 3/8 to 2 inches, with inside and outside dimensions in inches and mm and gallons per 100 feet.",
    related: [
      "pipe-volume-calculator",
      "pipe-flow-rate-calculator",
      "copper-pipe-sizes-chart",
    ],
    intro:
      "The 1/2 inch Uponor SDR9 tube has a 0.625 inch outside diameter and a 0.475 inch bore. Use the bore for water volume and the outside dimension for clearance checks.",
    scope: {
      region: "US nominal PEX tubing sizes",
      standard: "Uponor SDR9 PEX dimensions",
      edition: "PEX Piping Systems Design and Installation Manual, Table 1-2",
      limits:
        "Only the listed tubing series is covered. Fittings and dimensional tolerances can change the effective bore.",
    },
    tables: [
      {
        title: "SDR9 PEX tubing",
        headers: [
          "Nominal size",
          "OD (in)",
          "ID (in)",
          "OD (mm)",
          "ID (mm)",
          "US gal / 100 ft",
        ],
        rows: pex.map(([size, od, id]) => [
          size,
          od.toFixed(3),
          id.toFixed(3),
          (25.4 * od).toFixed(2),
          (25.4 * id).toFixed(2),
          ((Math.PI * (id / 2) ** 2 * 1200) / 231).toFixed(2),
        ]),
        note: "Calculated water content uses the listed circular ID and 1,200 inches of straight tubing per 100 feet. One US gallon is 231 cubic inches.",
      },
    ],
    howTo: [
      "Read the tubing designation and series on the print line.",
      "Multiply gallons per 100 feet by run length in feet divided by 100. Add different sizes separately.",
    ],
    faq: [
      [
        "How much does 50 feet of 1/2 inch PEX hold?",
        "About 0.46 US gallons using the 0.475 inch bore.",
      ],
      [
        "Can I size a supply line from the volume?",
        "Storage volume does not establish available flow. A designer also considers demand, pressure and losses.",
      ],
    ],
    sources: [
      {
        title:
          "Uponor — PEX Piping Systems Design and Installation Manual, Table 1-2",
        url: "https://www.uponor.com/getmedia/cc801bf5-7a90-426b-a4a9-5811dc4ca101/pdim-1124-rgbpdf?sitename=USA#page=10",
      },
    ],
  },
  {
    id: "hdpe-pipe-dimensions-chart",
    name: "HDPE Pipe Dimensions Chart",
    keyword: "hdpe pipe dimensions chart",
    group,
    description: "Compare DR 11 and DR 17 IPS pipe walls and average bores.",
    snippet:
      "Compare DriscoPlex 4100 IPS HDPE pipe dimensions for DR 11 and DR 17. Find outside diameter, minimum wall and average bore in inches and millimeters.",
    related: [
      "pipe-flow-rate-calculator",
      "pipe-volume-calculator",
      "pipe-size-chart",
    ],
    intro:
      "For 4 inch IPS pipe the listed outside diameter remains 4.50 inches. Moving from DR 17 to DR 11 changes the average bore from 3.938 to 3.633 inches.",
    scope: {
      region: "US iron pipe size (IPS) series",
      standard: "Performance Pipe DriscoPlex 4100 IPS HDPE",
      edition: "PP 524, selected dimension ratios, page 2",
      limits:
        "Use only for the indicated series. These rounded product values do not determine pressure rating or allowable service.",
    },
    tables: [11, 17].map((dr) => ({
      title: "IPS DR " + dr + " dimensions",
      headers: [
        "IPS size",
        "OD (in)",
        "Min wall (in)",
        "Avg ID (in)",
        "OD (mm)",
        "Min wall (mm)",
        "Avg ID (mm)",
      ],
      rows: ips.map(([size, od, w17, d17, w11, d11]) => {
        const [wall, bore] = dr === 11 ? [w11, d11] : [w17, d17];
        return [
          String(size),
          String(od),
          wall.toFixed(3),
          bore.toFixed(3),
          ...[od, wall, bore].map((x) => (25.4 * x).toFixed(2)),
        ];
      }),
      note: "Millimeters are approximate conversions of the supplier’s rounded inch figures. Average ID is the published value, independent of the minimum wall calculation.",
    })),
    howTo: [
      "Confirm IPS and the marked dimension ratio before choosing a table.",
      "Read across the nominal size row. Use the average inside diameter for preliminary liquid volume.",
    ],
    faq: [
      [
        "Why does OD minus twice the minimum wall give a different ID?",
        "Minimum wall is a limit. The manufacturer reports an average bore based on the produced wall thickness.",
      ],
      [
        "Can I use this for ductile iron pipe sizes?",
        "No. DIPS and IPS are different outside diameter series. Match the pipe marking first.",
      ],
    ],
    sources: [
      {
        title: "Performance Pipe — PP 524, DriscoPlex 4100 IPS table",
        url: "https://hdpe.ca/wp-content/uploads/2026/02/PP-524-4000-4100-Series-Multi-Purpose-Pipe.pdf#page=2",
      },
    ],
  },
];
