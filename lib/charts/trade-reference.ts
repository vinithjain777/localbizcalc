import type { Chart } from "./types";
const group = "Workshop & engineering";
const mm = (inches: number) => (inches * 25.4).toFixed(3);
const inch = (s: string) => {
  const [a, b] = s.split("/").map(Number);
  return b ? a / b : a;
};
const chain: [string, number, number, number][] = [
  ["#25-1", 0.25, 0.125, 0.13],
  ["#35-1", 0.375, 0.188, 0.2],
  ["#40-1", 0.5, 0.312, 0.312],
  ["#41-1", 0.5, 0.25, 0.306],
  ["#50-1", 0.625, 0.375, 0.4],
  ["#60-1", 0.75, 0.5, 0.469],
  ["#80-1", 1, 0.625, 0.625],
  ["#100-1", 1.25, 0.75, 0.75],
  ["#120-1", 1.5, 1, 0.875],
  ["#140-1", 1.75, 1, 1],
  ["#160-1", 2, 1.25, 1.125],
];
const belts = [
  ["A", "1/2", "5/16"],
  ["B", "21/32", "13/32"],
  ["C", "7/8", "17/32"],
  ["D", "1-1/4", "3/4"],
  ["E", "1-1/2", "29/32"],
  ["2L", "1/4", "1/8"],
  ["3L", "3/8", "7/32"],
  ["4L", "1/2", "5/16"],
  ["5L", "21/32", "3/8"],
];
const hose: [number, string, number][] = [
  [3, "3/16", 5],
  [4, "1/4", 6],
  [5, "5/16", 8],
  [6, "3/8", 10],
  [8, "1/2", 12],
  [10, "5/8", 16],
  [12, "3/4", 19],
  [16, "1", 25],
];
const wood: [string, number][] = [
  ["Hickory, Pecan", 1820],
  ["Hard Maple", 1450],
  ["White Oak", 1360],
  ["Beech", 1300],
  ["Red Oak", 1290],
  ["Yellow Birch", 1260],
  ["Green Ash", 1200],
  ["Black Walnut", 1010],
  ["Soft Maple", 950],
  ["Cherry", 950],
];
const fraction = (s: string) =>
  s.split("-").reduce((sum, t) => sum + inch(t), 0);
export const tradeCharts: Chart[] = [
  {
    id: "roller-chain-size-chart",
    name: "Roller Chain Size Chart",
    keyword: "roller chain size chart",
    group,
    description:
      "Identify single-strand roller chain by pitch, width and roller diameter.",
    snippet:
      "Compare ANSI single-strand roller chain sizes #25 through #160 in inches and millimeters. Check pitch, roller width and diameter to distinguish similar chains.",
    related: ["v-belt-size-chart", "gear-ratio", "rpm", "horsepower"],
    intro:
      "A half-inch pitch can indicate #40 or #41 chain. Check the roller width next. The supplier lists 0.312 in for #40 and 0.250 in for #41.",
    scope: {
      region: "US single-strand series",
      standard: "ANSI standard series in the USA Roller Chain catalog",
      edition: "Selected single-strand sizes #25-1 to #160-1",
      limits:
        "Nominal identification dimensions. Confirm chain construction and sprocket compatibility with the supplier. This chart does not rate load or speed.",
    },
    tables: ["in", "mm"].map((unit, i) => ({
      title: "Chain dimensions (" + unit + ")",
      headers: ["Chain", "Pitch", "Roller width", "Roller diameter"],
      rows: chain.map(([size, ...dims]) => [
        size,
        ...dims.map((n) => (i ? mm(n) : n.toFixed(3))),
      ]),
      note: "Pitch is the distance between neighboring pin centers. The -1 suffix identifies a single strand. Small rollerless sizes use the bushing dimension.",
    })),
    howTo: [
      "Start with the chain series and number of strands in the equipment manual.",
      "Compare pin spacing and width, then check diameter on the same row. For example, 5 inches over ten pitches gives a half-inch pitch.",
    ],
    faq: [
      [
        "Why check more than pitch?",
        "Several series share pin spacing but use different widths and diameters.",
      ],
      [
        "Can I use these sizes for a duplex chain?",
        "The table covers single strands. Use the manufacturer’s multi-strand reference for transverse spacing and overall width.",
      ],
    ],
    sources: [
      {
        title: "USA Roller Chain — ANSI single-strand size chart",
        url: "https://www.usarollerchain.com/v/vspfiles/downloadables/ansi-standard-single-strand-size-chart.pdf#page=1",
      },
    ],
  },
  {
    id: "v-belt-size-chart",
    name: "V-Belt Size Chart",
    keyword: "v belt size chart",
    group,
    description:
      "Compare classical and light-duty belt profiles by top width and thickness.",
    snippet:
      "Look up Gates classical A through E and light-duty 2L through 5L V-belt cross sections. Compare top width and thickness in inches and millimeters.",
    related: ["roller-chain-size-chart", "pulley", "horsepower", "rpm"],
    intro:
      "A classical B and a light-duty 5L both have a 21/32 inch top width. The B profile is 13/32 inch thick, while the 5L is 3/8 inch thick.",
    scope: {
      region: "US inch belt designations",
      standard: "Gates classical and fractional horsepower cross sections",
      edition: "Gates Belt ID Chart, 2018",
      limits:
        "These are nominal profiles. Verify the part number, length convention, application and pulley requirements with the equipment maker.",
    },
    tables: ["Classical profiles", "Light-duty profiles"].map((title, i) => ({
      title,
      headers: [
        "Section",
        "Top width (in)",
        "Thickness (in)",
        "Top width (mm)",
        "Thickness (mm)",
      ],
      rows: belts
        .filter(([code]) => Number(code.endsWith("L")) === i)
        .map(([s, w, h]) => [s, w, h, mm(fraction(w)), mm(fraction(h))]),
      note: "Read the top across the broad face. Thickness is the distance from the broad face to the narrow face.",
    })),
    howTo: [
      "Read the section letters or numbers on the original belt.",
      "Match width and thickness together and confirm the length designation separately.",
    ],
    faq: [
      [
        "Does an A belt have the same profile as 4L?",
        "Both listed profiles measure 1/2 by 5/16 inch. Verify length and construction before ordering.",
      ],
      [
        "Can I infer belt length from width?",
        "No. Section identifies the cross section. The length code depends on the belt series.",
      ],
    ],
    sources: [
      {
        title: "Gates — Belt ID Chart",
        url: "https://www.gates.com/content/dam/documents-library/application-specs/gatescorporationbeltidchart.pdf#page=1",
      },
    ],
  },
  {
    id: "hydraulic-hose-size-chart",
    name: "Hydraulic Hose Size Chart",
    group: "Plumbing, water & drainage",
    keyword: "hydraulic hose size chart",
    description:
      "Match common hydraulic hose dash numbers to nominal bore and DN.",
    snippet:
      "Find nominal hydraulic hose inside diameter by dash size from -3 to -16. Compare inch fractions, millimeters and Parker DN designations.",
    related: ["an-fitting-size-chart", "pipe-volume", "pressure-conversion"],
    intro:
      "For the series shown, dash -6 denotes six sixteenths of an inch, or 3/8 inch. That is 9.525 mm by conversion. The catalog calls this size DN 10.",
    scope: {
      region: "Parker inch and DN designations",
      standard: "Parker hydraulic rubber hose dash size convention",
      edition: "Catalogue 4400 UK, hose size table",
      limits:
        "Dimension lookup only. Exceptions include SAE 100R5. Confirm the specific series, assembly, fluid, temperature and pressure limits with a qualified supplier.",
    },
    tables: [
      {
        title: "Nominal hydraulic hose bore",
        headers: ["Dash", "ID (in)", "Converted ID (mm)", "DN"],
        rows: hose.map(([dash, id, dn]) => [
          "-" + dash,
          id,
          mm(dash / 16),
          String(dn),
        ]),
        note: "Millimeters are arithmetic equivalents of the nominal inch bore. DN is a size designation.",
      },
    ],
    howTo: [
      "Confirm the hose series on the specification sheet.",
      "Look up the dash number and compare nominal inside diameter with the hose documentation. Check end fittings independently.",
    ],
    faq: [
      ["Is a -8 hose 8 mm inside?", "The listed -8 is 8/16 inch, or 12.7 mm."],
      [
        "Does a dash number determine the connector thread?",
        "No. The terminal connection has its own thread, seat and seal specification.",
      ],
    ],
    sources: [
      {
        title: "Parker — Hydraulic Hoses, Fittings and Equipment, hose sizes",
        url: "https://www.parker.com/content/dam/Parker-com/Literature/Polymer-Hose-Division-Europe/Catalogs/4400_Rubber-Hydraulic/Parker-Hydraulic-Hoses--Fittings-and-Equipment-Catalogue-CAT_4400_UK.pdf#page=41",
      },
    ],
  },

  {
    id: "rivet-size-chart",
    name: "Blind Rivet Size Chart",
    keyword: "rivet size chart",
    group,
    description:
      "Match blind rivet diameter to a drill designation and sample grip ranges.",
    snippet:
      "Compare blind rivet sizes from 3/32 through 1/4 inch. Look up common drill designations and grip ranges in inches and millimeters for stacked sheets.",
    related: [
      "drill-bit-size-chart",
      "metal-gauge-chart",
      "bolt-to-wrench-size-chart",
    ],
    intro:
      "Grip is the combined thickness of the joined material. Two sheets each 0.060 in thick give a 0.120 in stack. The first listed 1/8 inch option spans 0.030 to 0.187 inch.",
    scope: {
      region: "US inch blind rivets",
      standard: "Selected inch series from Albany County Fasteners",
      edition: "Blind Rivet Size Chart, standard inch table",
      limits:
        "Sample grip bands vary by product. Verify approved hole tolerance, grip range, head, material and joint requirements against the exact fastener drawing.",
    },
    tables: [
      {
        title: "Blind rivet grip and drill references",
        headers: ["Body (in)", "Body (mm)", "Drill", "Grip (in)", "Grip (mm)"],
        rows: [
          ["3/32", "#40", "0.030", "0.125"],
          ["3/32", "#40", "0.126", "0.250"],
          ["1/8", "#30", "0.030", "0.187"],
          ["1/8", "#30", "0.188", "0.312"],
          ["1/8", "#30", "0.313", "0.500"],
          ["5/32", "#20", "0.063", "0.250"],
          ["5/32", "#20", "0.251", "0.437"],
          ["5/32", "#20", "0.438", "0.625"],
          ["3/16", "#9", "0.063", "0.312"],
          ["3/16", "#9", "0.313", "0.500"],
          ["3/16", "#9", "0.501", "0.750"],
          ["1/4", "F", "0.125", "0.500"],
          ["1/4", "F", "0.501", "0.750"],
          ["1/4", "F", "0.751", "1.000"],
        ].map(([body, bit, lo, hi]) => [
          body,
          mm(inch(body)),
          bit,
          lo + " – " + hi,
          mm(+lo) + " – " + mm(+hi),
        ]),
        note: "The drill designation and the rivet body diameter describe different items. Grip ranges apply to individual variants.",
      },
    ],
    howTo: [
      "Measure the complete material stack at the joint.",
      "Find the specified body diameter and compare its grip options with the stack. Check the exact part specification before drilling.",
    ],
    faq: [
      [
        "Why is a diameter listed several times?",
        "Rivets of one diameter come in multiple lengths with different grip limits.",
      ],
      [
        "Is the rivet body length the grip?",
        "No. Part of the rivet forms the closing head. Use the listed grip limits.",
      ],
    ],
    sources: [
      {
        title: "Albany County Fasteners — blind rivet grip ranges",
        url: "https://www.albanycountyfasteners.com/media/d2/48/f5/1764614304/blind-rivet-size-chart.pdf?ts=1764614304#page=1",
      },
    ],
  },
  {
    id: "bolt-to-wrench-size-chart",
    name: "Bolt to Wrench Size Chart",
    keyword: "bolt size to wrench size chart",
    group,
    description:
      "Find wrench openings for US standard hex and heavy hex bolts.",
    snippet:
      "Look up US bolt diameter and wrench size across the flats. Compare standard hex and heavy hex heads with fractional inches and millimeter equivalents.",
    related: ["bolt-grade-chart", "bolt-circle", "rivet-size-chart"],
    intro:
      "For a 1/2 inch bolt, a regular hex head takes a nominal 3/4 inch wrench. A heavy hex head of the same thread diameter takes 7/8 inch.",
    scope: {
      region: "US inch external hex heads",
      standard: "Intafast tool sizes and Portland Bolt hex dimensions",
      edition: "Selected inch dimensions from the supplier tables",
      limits:
        "Reduced, flange, metric and specialty heads can differ. Verify actual fit. This table gives no torque or load recommendations.",
    },
    tables: [
      {
        title: "Fractional wrench openings",
        headers: [
          "Bolt (in)",
          "Standard hex (in)",
          "Across flats (mm)",
          "Heavy hex (in)",
        ],
        rows: [
          ["1/4", "7/16", "—"],
          ["5/16", "1/2", "—"],
          ["3/8", "9/16", "—"],
          ["7/16", "5/8", "—"],
          ["1/2", "3/4", "7/8"],
          ["9/16", "13/16", "—"],
          ["5/8", "15/16", "1-1/16"],
          ["3/4", "1-1/8", "1-1/4"],
          ["7/8", "1-5/16", "1-7/16"],
          ["1", "1-1/2", "1-5/8"],
          ["1-1/8", "1-11/16", "1-13/16"],
          ["1-1/4", "1-7/8", "2"],
        ].map(([bolt, w, heavy]) => [bolt, w, mm(fraction(w)), heavy]),
        note: "A dash means no entry shown. Metric equivalents describe the standard opening only. Use the correct inch tool.",
      },
    ],
    howTo: [
      "Identify the nominal bolt diameter and head series.",
      "Read the appropriate wrench column. Measure between two opposing flat faces to verify.",
    ],
    faq: [
      [
        "Where do I measure the wrench opening?",
        "Measure parallel flat faces. A diagonal through the corners gives a larger number.",
      ],
      [
        "Does a bolt grade tell me the wrench size?",
        "Grade describes material properties. Head style and diameter determine opening size.",
      ],
    ],
    sources: [
      {
        title: "Intafast — tool size chart",
        url: "https://www.intafast.com/wp-content/uploads/2019/07/Socket__-Bolt_-tool_-sizing.pdf#page=1",
      },
      {
        title: "Portland Bolt — hex dimensions",
        url: "https://www.portlandbolt.com/products/bolts/hex/",
      },
      {
        title: "Portland Bolt — heavy hex dimensions",
        url: "https://www.portlandbolt.com/products/bolts/heavy-hex/",
      },
    ],
  },
  {
    id: "janka-wood-hardness-chart",
    name: "Janka Wood Hardness Chart",
    keyword: "janka hardness rating chart",
    group: "Carpentry & woodworking",
    description:
      "Compare dent resistance of kiln-dried woods with red oak as a baseline.",
    snippet:
      "Compare Janka hardness ratings for oak, maple, cherry, walnut and other woods in pounds-force and newtons. See each value relative to red oak.",
    related: [
      "flooring",
      "board-foot",
      "lumber-size-chart",
      "flooring-estimate-template",
    ],
    intro:
      "Hard maple is listed at 1,450 lbf compared with 1,290 lbf for red oak. That is about 12.4% more force in this indentation test.",
    scope: {
      region: "North American hardwoods",
      standard: "Janka indentation force for kiln-dried wood",
      edition: "American Hardwood Information Center species table",
      limits:
        "Species values are representative. Moisture, grain and individual boards vary. The test does not predict surface finish wear, structural capacity or water resistance.",
    },
    tables: [
      {
        title: "Species by indentation force",
        headers: ["Species", "Janka (lbf)", "Force (N)", "vs red oak"],
        rows: wood.map(([species, force]) => [
          species,
          String(force),
          String(Math.round(force * 4.4482216152605)),
          ((force * 100) / 1290).toFixed(1) + "%",
        ]),
        note: "Red oak equals 100%. The last column is a ratio of forces. A higher force means more resistance to indentation under comparable conditions.",
      },
    ],
    howTo: [
      "Find the species used in the wear layer or solid board.",
      "Compare the force with a familiar floor, then assess finish and moisture requirements separately.",
    ],
    faq: [
      [
        "Will a higher rating stop scratches?",
        "Janka measures indentation. Finish, surface grit and the shape of the contact also influence scratches.",
      ],
      [
        "Why do catalogs disagree on white oak?",
        "Different samples and sources vary. This chart uses one supplier-independent species table throughout.",
      ],
    ],
    sources: [
      {
        title:
          "American Hardwood Information Center — kiln-dried species ratings",
        url: "https://www.hardwoodinfo.com/consumer/types-of-wood/",
      },
      {
        title: "The Wood Database — Janka test method",
        url: "https://www.wood-database.com/wood-articles/janka-hardness/",
      },
    ],
  },
];
