import type { Chart } from "./types";
const group = "Workshop & engineering";
// Supplier inch dimensions. Metric equivalents are calculated from the listed inches.
const gaugeRows = [
  [10, 0.1019, 0.1345, 0.14062, 0.1382],
  [11, 0.09074, 0.1196, 0.125, 0.1233],
  [12, 0.08081, 0.1046, 0.10937, 0.1084],
  [14, 0.06408, 0.0747, 0.07812, 0.0785],
  [16, 0.05082, 0.0598, 0.0625, 0.0635],
  [18, 0.0403, 0.0478, 0.05, 0.0516],
  [20, 0.03196, 0.0359, 0.0375, 0.0396],
  [22, 0.02535, 0.0299, 0.03125, 0.0336],
  [24, 0.0201, 0.0239, 0.025, 0.0276],
  [26, 0.01594, 0.0179, 0.01875, 0.0217],
  [28, 0.01264, 0.0149, 0.01562, 0.0187],
  [30, 0.01003, 0.012, 0.0125, 0.0157],
];
const sections = [
  [4.1, 3, 0.17, 1.41, 0.273],
  [5, 3, 0.258, 1.498, 0.273],
  [6, 3, 0.356, 1.596, 0.273],
  [5.4, 4, 0.184, 1.584, 0.296],
  [7.25, 4, 0.321, 1.721, 0.296],
  [6.7, 5, 0.19, 1.75, 0.32],
  [9, 5, 0.325, 1.885, 0.32],
  [8.2, 6, 0.2, 1.92, 0.343],
  [10.5, 6, 0.314, 2.034, 0.343],
  [13, 6, 0.437, 2.157, 0.343],
  [9.8, 7, 0.21, 2.09, 0.366],
  [12.25, 7, 0.314, 2.194, 0.366],
  [14.75, 7, 0.419, 2.299, 0.366],
  [11.5, 8, 0.22, 2.26, 0.39],
  [13.75, 8, 0.303, 2.343, 0.39],
  [18.75, 8, 0.487, 2.527, 0.39],
  [13.4, 9, 0.233, 2.433, 0.413],
];
const fittings: [number, string, number][] = [
  [3, "3/8", 24],
  [4, "7/16", 20],
  [6, "9/16", 18],
  [8, "3/4", 16],
  [10, "7/8", 14],
  [12, "1-1/16", 12],
  [16, "1-5/16", 12],
  [20, "1-5/8", 12],
];
export const workshop: Chart[] = [
  {
    id: "metal-gauge-chart",
    name: "Sheet Metal Gauge Chart",
    keyword: "metal gauge chart",
    group,
    description:
      "Compare aluminum, brass, steel, stainless and galvanized sheet thickness.",
    snippet:
      "Look up sheet metal gauge thickness in inches and millimeters. Compare steel, stainless, galvanized steel, aluminum and brass for common gauges 8 to 30.",
    related: [
      "bend-allowance",
      "steel-weight",
      "inches-to-millimeters-chart",
      "c-channel-size-chart",
    ],
    intro:
      "A 16 gauge sheet in the supplier table measures 0.0598 inch in plain steel and 0.05082 inch in aluminum. Identify the material before converting a gauge to a thickness.",
    scope: {
      region: "US sheet metal trade gauges",
      standard: "Metal Supermarkets sheet stock reference",
      edition: "Gauge chart, page 1, selected gauges 8 to 30",
      limits:
        "Nominal sheet data only. Tube, wire and other gauge series differ. Confirm tolerances and coating specifications with the supplier.",
    },
    tables: ["in", "mm"].map((u, i) => ({
      title: "Sheet thickness (" + u + ")",
      headers: [
        "Gauge",
        "Aluminum / brass",
        "Steel",
        "Stainless",
        "Galvanized",
      ],
      rows: gaugeRows.map(([g, ...values]) => [
        String(g),
        ...values.map((v) => (i ? (25.4 * v).toFixed(3) : String(v))),
      ]),
      note: i
        ? "Multiply the published inch thickness by 25.4 and round to three decimals. Supplier tables may truncate instead."
        : "Steel here means cold or hot rolled steel sheet.",
    })),
    howTo: [
      "Read the alloy family and gauge from the material order.",
      "Select the matching column and units. Verify actual stock before calculating bend allowance.",
    ],
    faq: [
      [
        "Is 18 gauge thicker than 16 gauge?",
        "For the same material in these tables, 18 gauge is thinner.",
      ],
      [
        "Can the same gauge be substituted across metals?",
        "Gauge alone cannot establish an equivalent thickness, strength or finish. Confirm the specified stock.",
      ],
    ],
    sources: [
      {
        title: "Metal Supermarkets — sheet metal gauge reference",
        url: "https://www.metalsupermarkets.com/wp-content/uploads/2021/03/Metal-Supermarkets-Sheet-Metal-Gauge-Chart.pdf",
      },
    ],
  },
  {
    id: "c-channel-size-chart",
    name: "C Channel Size Chart",
    keyword: "c channel sizes",
    group,
    description:
      "Find steel channel depth, web, flange dimensions and weight per foot.",
    snippet:
      "Compare American Standard steel C channel sizes, nominal pounds per foot, metric mass per meter and web and flange dimensions for C3 through C9 sections.",
    related: ["steel-weight", "metal-gauge-chart", "weight-conversion"],
    intro:
      "C6 × 8.2 identifies a channel 6 inches deep weighing a nominal 8.2 pounds per foot. A 10 ft length weighs about 82 lb before attachments or cuts.",
    scope: {
      region: "US hot-rolled C sections",
      standard: "American Standard channels in the Siskin Steel Blue Book",
      edition: "American Standard channel table, selected C3 through C9 shapes",
      limits:
        "Use for identification and nominal weight estimates. Span, load capacity, connections and substitutions require a qualified designer.",
    },
    tables: ["in", "mm"].map((u, i) => ({
      title: "Channel dimensions (" + u + ")",
      headers: [
        "Section",
        i ? "kg/m" : "lb/ft",
        "Depth",
        "Web thickness",
        "Flange width",
        "Flange thickness",
      ],
      rows: sections.map(([mass, d, ...values]) => [
        "C" + d + " x " + mass,
        i ? ((mass * 0.45359237) / 0.3048).toFixed(3) : String(mass),
        ...[d, ...values].map((v) =>
          i ? (25.4 * v).toFixed(2) : v.toFixed(3),
        ),
      ]),
      note: "US section names retain the original nominal depth and weight designation in both tables.",
    })),
    howTo: [
      "Match both numbers on the material list to one row.",
      "Read across for the web and flange dimensions. Multiply the listed linear weight by length in the same system.",
    ],
    faq: [
      [
        "Why are there several C6 rows?",
        "They share the same depth but have different thicknesses, widths or weights.",
      ],
      [
        "Does this include cold-formed channel?",
        "These are American Standard rolled channels. Check the specific manufacturer for formed or lipped sections.",
      ],
    ],
    sources: [
      {
        title: "Siskin Steel — Blue Book, American Standard channels",
        url: "https://www.siskin.com/wp-content/uploads/2025/03/Siskin-Steel-Blue-Book.pdf#page=23",
      },
    ],
  },
  {
    id: "an-fitting-size-chart",
    name: "AN Fitting Size Chart",
    keyword: "an fitting size chart",
    group: "Plumbing, water & drainage",
    description:
      "Cross-reference AN dash sizes with straight threads and pitch.",
    snippet:
      "Identify common 37-degree AN flare sizes from AN-3 to AN-20 using nominal thread diameter, threads per inch and calculated metric pitch.",
    related: [
      "npt-thread-dimensions-chart",
      "inches-to-millimeters-chart",
      "pipe-size-chart",
    ],
    intro:
      "An AN-6 connection uses a 9/16 inch thread with 18 threads per inch. Check the sealing surface as well as the diameter because other connections can share the thread.",
    scope: {
      region: "US AN dash sizes",
      standard: "37-degree flare identification guide from Pegasus Auto Racing",
      edition: "AN fitting table, selected sizes AN-3 through AN-20",
      limits:
        "For part identification only. Confirm both connection ends, service, pressure and material with the component manufacturer before use.",
    },
    tables: [
      {
        title: "Male AN flare thread lookup",
        headers: ["AN size", "Thread (in–TPI)", "Threads/in", "Pitch (mm)"],
        rows: fittings.map(([size, thread, tpi]) => [
          "AN-" + size,
          thread + "-" + tpi,
          String(tpi),
          (25.4 / tpi).toFixed(3),
        ]),
        note: "Metric pitch = 25.4 ÷ threads per inch. A matching pitch alone cannot identify the seal.",
      },
    ],
    howTo: [
      "Look for the fitting designation on the package or drawing.",
      "Compare thread diameter and thread count, then confirm a 37-degree flare in the product data.",
    ],
    faq: [
      [
        "Is AN-6 a 6 mm thread?",
        "The dash number identifies a size series. AN-6 has a nominal 9/16 inch thread.",
      ],
      [
        "Will the same thread always seal?",
        "No. For example an O-ring port can share the straight thread while requiring a different seal.",
      ],
    ],
    sources: [
      {
        title: "Pegasus Auto Racing — threaded fitting identification",
        url: "https://www.pegasusautoracing.com/document.asp?DocID=TECH00001",
      },
    ],
  },
  {
    id: "bolt-grade-chart",
    name: "Bolt Grade Chart",
    keyword: "bolt grade chart",
    group,
    description:
      "Identify common US bolt head marks and compare grade properties by diameter.",
    snippet:
      "Compare SAE Grade 2, 5 and 8 bolt head markings, proof stress, yield and tensile strength by diameter. See illustrated radial marks and units in ksi.",
    related: ["bolt-circle", "drill-bit-size-chart", "c-channel-size-chart"],
    intro:
      "Three radial lines commonly indicate Grade 5 and six indicate Grade 8. For Grade 5, check whether the nominal diameter exceeds one inch before reading the strength row.",
    scope: {
      region: "US inch fasteners",
      standard: "SAE J429 grade identification for common hex bolts",
      edition: "Selected Grade 2, 5 and 8 rows from Bolt Depot’s US table",
      limits:
        "Head sketches omit maker marks. An unmarked head alone cannot establish a grade. Values are stresses, never approved working loads, installation torques or joint designs.",
    },
    tables: [
      {
        title: "SAE inch bolt markings and stress values",
        headers: [
          "Grade",
          "Radial lines",
          "Diameter (in)",
          "Proof (ksi)",
          "Min yield (ksi)",
          "Min tensile (ksi)",
        ],
        rows: [
          ["Grade 2", "None", "1/4 to 3/4", "55", "57", "74"],
          ["Grade 2", "None", "Over 3/4 to 1-1/2", "33", "36", "60"],
          ["Grade 5", "3", "1/4 to 1", "85", "92", "120"],
          ["Grade 5", "3", "Over 1 to 1-1/2", "74", "81", "105"],
          ["Grade 8", "6", "1/4 to 1-1/2", "120", "130", "150"],
        ],
        note: "1 ksi equals 1,000 psi. Each upper limit is inclusive. Verify markings against documentation.",
      },
    ],
    howTo: [
      "Read the packaging and grade certificate. Count only radial grade lines on the head.",
      "Match nominal thread diameter, then read the property specified in the material record.",
    ],
    faq: [
      [
        "Can a plain head confirm Grade 2?",
        "No. Other fasteners can also lack radial lines. Check traceable product information.",
      ],
      [
        "Is metric 8.8 the same marking as Grade 8?",
        "Metric property classes follow another system. Use the metric fastener specification.",
      ],
    ],
    sources: [
      {
        title: "Bolt Depot — US grade marks and mechanical properties",
        url: "https://boltdepot.com/fastener-information/Materials-and-Grades/Bolt-Grade-Chart",
      },
      {
        title: "Fastenal — Grade 5 head identification",
        url: "https://www.fastenal.com/content/product_specifications/SQHD.GR5.P.04.pdf",
      },
    ],
  },
  {
    id: "weld-symbol-chart",
    name: "Weld Symbol Chart",
    keyword: "weld symbol chart",
    group,
    description:
      "Read illustrated weld symbols, reference lines and arrow-side placement.",
    snippet:
      "Explore illustrated fillet and groove weld symbols, arrow-side and other-side placement, field flags and all-around marks using an AWS drawing convention.",
    related: ["metal-gauge-chart", "c-channel-size-chart", "bolt-grade-chart"],
    intro:
      "For a fillet callout on one AWS reference line, a triangle below the line specifies the arrow side. A triangle above the line identifies the opposite side. The arrow points to the joint.",
    scope: {
      region: "US drawing conventions",
      standard: "Selected AWS A2.4 weld symbols",
      edition:
        "Illustrations follow the 2007 AWS reference poster. Confirm the drawing’s governing edition.",
      limits:
        "Reading aid only. Simplified sketches omit size, length, process and acceptance criteria. Confirm the drawing, welding procedure and inspection requirements with qualified personnel.",
    },
    tables: [
      {
        title: "Basic weld and supplementary symbols",
        headers: ["Callout", "Visual clue", "Reading"],
        rows: [
          [
            "Fillet — arrow side",
            "Triangle below line",
            "Fillet on the indicated side",
          ],
          [
            "Fillet — other side",
            "Triangle above line",
            "Fillet on the opposite side",
          ],
          [
            "Fillet — both sides",
            "Triangles above and below",
            "Two sides indicated",
          ],
          ["Square groove", "Two parallel bars", "Square groove on arrow side"],
          ["V groove", "Two sloping strokes", "V groove on arrow side"],
          [
            "Bevel groove",
            "Vertical and sloping strokes",
            "Single bevel groove on arrow side",
          ],
          [
            "All around",
            "Circle at arrow junction",
            "Weld around the indicated joint",
          ],
          [
            "Field weld",
            "Flag at arrow junction",
            "Weld at the field location",
          ],
        ],
        note: "The last two examples add a supplementary symbol to a fillet callout. Confirm the complete joint limits on the drawing.",
      },
    ],
    howTo: [
      "Check the drawing legend and standard before reading a symbol.",
      "Locate the reference line and arrow. Identify the basic shape and side, then check dimensions and supplementary marks.",
    ],
    faq: [
      [
        "What does the circle at the arrow junction mean?",
        "It is the all-around mark. A circle placed along the reference line can have a different meaning.",
      ],
      [
        "Does the triangle determine weld size?",
        "The shape identifies a fillet. Read the size from the callout dimensions, never by scaling the drawing.",
      ],
    ],
    sources: [
      {
        title: "American Welding Society — AWS A2.4:2007 welding symbol chart",
        url: "https://app.aws.org/mwf/attachments/64/225364/AWSWeldSymbolchart.pdf",
      },
    ],
  },
];
