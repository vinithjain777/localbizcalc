import type { Chart } from "./types";
import { dimensions } from "../calc-fields";

const wood = "Framing, drywall & lumber";
const plumbing = "Plumbing, water & drainage";
const mm = (inches: number) => String(Number((inches * 25.4).toFixed(4)));
const wallTable = (sizes: [string, number, number][]) =>
  sizes.map(([size, od, wall]) => [
    size,
    od.toFixed(3),
    wall.toFixed(3),
    (od - 2 * wall).toFixed(3),
    mm(od),
  ]);

export const materials: Chart[] = [
  {
    id: "pvc-pipe-sizes-chart",
    name: "PVC Pipe Sizes Chart",
    keyword: "pvc pipe sizes chart",
    group: plumbing,
    description:
      "Look up Schedule 40 PVC nominal sizes, outside diameters, minimum walls and calculated bores.",
    snippet:
      "Compare US Schedule 40 PVC size labels with outside diameter, minimum wall and approximate bore for common sizes from 1/2 to 6 inches.",
    related: [
      "pipe-size-chart",
      "pipe-volume",
      "rolling-offset",
      "copper-pipe-sizes-chart",
    ],
    intro:
      "A 1 in Schedule 40 PVC pipe has a 1.315 in outside diameter. Subtracting two 0.133 in walls gives a reference bore of 1.049 in.",
    scope: {
      region: "United States",
      standard: "Charlotte Pipe PVC Schedule 40",
      edition: "Irrigation Technical Guide, November 2025, p. 6",
      limits:
        "Selected dimensions only. Actual wall thickness varies. Other schedules and tubing systems require their own tables. No pressure or service rating is inferred.",
    },
    tables: [
      {
        title: "PVC Schedule 40 dimensions",
        headers: [
          "Nominal (in)",
          "OD (in)",
          "Min wall (in)",
          "Reference ID (in)",
          "OD (mm)",
        ],
        rows: wallTable([
          ["1/2", 0.84, 0.109],
          ["3/4", 1.05, 0.113],
          ["1", 1.315, 0.133],
          ["1-1/4", 1.66, 0.14],
          ["1-1/2", 1.9, 0.145],
          ["2", 2.375, 0.154],
          ["3", 3.5, 0.216],
          ["4", 4.5, 0.237],
          ["6", 6.625, 0.28],
        ]),
      },
    ],
    howTo: [
      "Confirm the schedule and nominal mark on the pipe.",
      "Compare the outside measurement with OD. For volume, check the actual inside diameter before using the reference ID.",
    ],
    faq: [
      [
        "Why subtract twice the wall?",
        "A diameter crosses a pipe wall on both sides of the bore.",
      ],
      [
        "Is 1/2 in PVC the same diameter as 1/2 in copper tube?",
        "Schedule 40 PVC has a 0.840 in OD at that size. Type L copper water tube has a 0.625 in OD.",
      ],
    ],
    sources: [
      {
        title: "Charlotte Pipe · Irrigation Technical Guide",
        url: "https://www.charlottepipe.com/uploads/documents/technical/TG-IR.pdf#page=6",
      },
    ],
  },
  {
    id: "copper-pipe-sizes-chart",
    name: "Copper Pipe Sizes Chart",
    keyword: "copper pipe sizes chart",
    group: plumbing,
    description:
      "Find outside diameter, wall thickness and bore for common Type L copper water tube sizes.",
    snippet:
      "Identify US Type L copper water tube by nominal size or measured outside diameter, with wall thickness and inside diameter for volume estimates.",
    related: ["pipe-volume", "rolling-offset", "pvc-pipe-sizes-chart"],
    intro:
      "A nominal 3/4 in Type L water tube measures 0.875 in outside. Subtract two 0.045 in walls to obtain its 0.785 in nominal bore.",
    scope: {
      region: "United States",
      standard: "Type L copper water tube",
      edition: "Copper Tube Handbook, Table 14.2b",
      limits:
        "Selected nominal dimensions. Type K, Type M and refrigeration tube use different walls or naming conventions. Confirm service suitability separately.",
    },
    tables: [
      {
        title: "Type L copper water tube",
        headers: ["Nominal (in)", "OD (in)", "Wall (in)", "ID (in)", "OD (mm)"],
        rows: wallTable([
          ["1/2", 0.625, 0.04],
          ["3/4", 0.875, 0.045],
          ["1", 1.125, 0.05],
          ["1-1/4", 1.375, 0.055],
          ["1-1/2", 1.625, 0.06],
          ["2", 2.125, 0.07],
        ]),
      },
    ],
    howTo: [
      "Confirm the tube marking specifies Type L.",
      "Find the measured outside diameter and read across for the nominal label and bore.",
    ],
    faq: [
      [
        "How do I identify a 5/8 in OD water tube?",
        "In this Type L table it corresponds to the nominal 1/2 in row.",
      ],
      [
        "Can I determine tube type from OD alone?",
        "Several copper water tube types share an outside diameter. Read the marking to identify the wall series.",
      ],
    ],
    sources: [
      {
        title:
          "Copper Development Association · Copper Tube Handbook, Table 14.2b",
        url: "https://www.copper.org/publications/pub_list/pdf/copper_tube_handbook.pdf#page=67",
      },
    ],
  },
  {
    id: "insulation-r-value-chart",
    name: "Insulation R-Value Chart",
    keyword: "insulation r value chart",
    group: "HVAC & building conditions",
    description:
      "Compare labeled thermal resistance, metric RSI and thickness for selected fiberglass batts.",
    snippet:
      "Look up fiberglass batt R-values, thickness in inches and millimeters, and equivalent RSI for selected Owens Corning EcoTouch products.",
    related: ["insulation", "air-changes-per-hour", "drywall-thickness-chart"],
    intro:
      "Two batts with the same thickness can have different thermal resistance. The listed 3½ in batts include both R-13 and R-15. Use the product label for the actual rating.",
    scope: {
      region: "US product examples",
      standard: "Owens Corning EcoTouch PINK fiberglass batts",
      edition: "Manufacturer literature 10019001",
      limits:
        "Uncompressed product examples only. Framing, gaps and installation change whole-assembly performance. Verify the specified assembly and local requirements separately.",
    },
    tables: [
      {
        title: "Selected fiberglass batt labels",
        headers: ["Label", "Thickness (in)", "Thickness (mm)", "RSI (m²·K/W)"],
        rows: [
          [13, 3.5],
          [15, 3.5],
          [19, 6.25],
          [20, 5.5],
          [21, 5.5],
          [25, 8],
          [30, 9.5],
          [38, 12],
        ].map(([r, t]) => [
          "R-" + r,
          String(t),
          mm(t),
          (r * dimensions.rvalue[2]).toFixed(2),
        ]),
      },
    ],
    howTo: [
      "Match the exact batt label and uncompressed thickness.",
      "Multiply US R by 0.17611 to compare resistance in metric RSI.",
    ],
    faq: [
      ["What is R-19 in RSI?", "R-19 is approximately 3.35 m²·K/W."],
      [
        "Can I use this table for loose fill?",
        "Use the loose-fill product coverage chart for installed thickness and bag count.",
      ],
    ],
    sources: [
      {
        title: "Owens Corning · EcoTouch PINK fiberglass batts",
        url: "https://images.thdstatic.com/catalog/pdfImages/32/320435d0-e3cd-41ce-bcd0-1a6ed4d7e53d.pdf",
      },
    ],
  },
  {
    id: "plywood-thickness-chart",
    name: "Plywood Thickness Chart",
    keyword: "plywood thickness chart",
    group: wood,
    description:
      "Compare plywood performance category fractions with decimal inches and metric equivalents.",
    snippet:
      "Convert common plywood thickness categories including 15/32, 19/32 and 23/32 to decimal inches and millimeters and compare nearby sizes.",
    related: ["plywood", "lumber-size-chart", "fraction-to-decimal-chart"],
    intro:
      "A 23/32 performance category converts to 0.71875 in, exactly 1/32 in below the 3/4 label. Category fractions identify product classes. Measure a real sample for grooves or close-fitting work.",
    scope: {
      region: "United States",
      standard: "Structural plywood PS 1",
      edition: "PS 1-19, performance category designations",
      limits:
        "Values convert label fractions only. Manufacturing tolerances and surface finish affect actual thickness. Check the panel stamp for grade and span information.",
    },
    tables: [
      {
        title: "Plywood category equivalents",
        headers: [
          "Category (in)",
          "Decimal in",
          "Label in mm",
          "32nds of an inch",
        ],
        rows: [
          "5/16",
          "3/8",
          "15/32",
          "1/2",
          "19/32",
          "5/8",
          "23/32",
          "3/4",
          "7/8",
        ].map((label) => {
          const [a, b] = label.split("/").map(Number);
          return [label, String(a / b), mm(a / b), String((32 * a) / b)];
        }),
      },
    ],
    howTo: [
      "Read the PERF CAT mark or listed category on the sheet.",
      "Compare the fraction to the decimal scale on your measuring tool and verify the actual sheet.",
    ],
    faq: [
      [
        "How much smaller is 15/32 than 1/2?",
        "The label difference is 1/32 in, or 0.79375 mm.",
      ],
      [
        "Does a thickness label tell me the span rating?",
        "The grade stamp gives separate span information. Thickness alone cannot establish a suitable span.",
      ],
    ],
    sources: [
      {
        title: "NIST · Structural Plywood PS 1-19",
        url: "https://www.nist.gov/system/files/documents/2021/04/08/PS%201%2019%20final%20WERB-approved%20%28NIST%20vers%2011-18-2019%29%2B.pdf#page=44",
      },
      {
        title: "APA · Plywood markings and product information",
        url: "https://www.apawood.org/engineered-wood-products/plywood-osb/plywood/",
      },
    ],
  },
  {
    id: "gravel-size-chart",
    name: "Gravel Size Chart",
    keyword: "gravel size chart",
    group: "Landscaping & earthwork",
    description:
      "Compare gravel particle size classes in millimeters and inches using the Wentworth scale.",
    snippet:
      "Convert gravel particle sizes from millimeters to inches, from granules through very coarse pebbles, and check supplier grading terminology.",
    related: ["gravel-driveway", "aggregate", "river-rock"],
    intro:
      "A 3/4 in stone measures 19.05 mm and falls in the coarse pebble range. Commercial gravel blends can contain many particle sizes. Ask for the supplier’s sieve breakdown when ordering.",
    scope: {
      region: "Geological grain-size scale",
      standard: "Wentworth classification",
      edition: "USGS Circular 794, appendix grain-size scale",
      limits:
        "Ranges describe individual particles. Quarry names, numbered grades and engineering specifications can cover a mix of sizes.",
    },
    tables: [
      {
        title: "Gravel particle ranges",
        headers: [
          "Particle class",
          "Lower mm (inclusive)",
          "Upper mm (exclusive)",
          "Approx. inches",
        ],
        rows: [
          "Granule",
          "Fine pebble",
          "Medium pebble",
          "Coarse pebble",
          "Very coarse pebble",
        ].map((name, i) => {
          const low = 2 ** (i + 1);
          return [
            name,
            String(low),
            String(2 * low),
            (low / 25.4).toFixed(3) + "–" + ((2 * low) / 25.4).toFixed(3),
          ];
        }),
      },
    ],
    howTo: [
      "Multiply inch measurements by 25.4 to get millimeters.",
      "Locate the lower boundary and read up to the next size class. Use the metric boundaries for classification.",
    ],
    faq: [
      [
        "What size is half-inch gravel?",
        "A single 1/2 in particle is 12.7 mm. A bag sold under that name can also contain smaller material.",
      ],
      [
        "Can I convert particle size to tons?",
        "Particle diameter alone gives no bulk density. Use the supplier’s bulk weight per volume with the aggregate calculator.",
      ],
    ],
    sources: [
      {
        title: "USGS · Wentworth scale for detrital rocks",
        url: "https://pubs.usgs.gov/circ/1979/0794/report.pdf#page=38",
      },
    ],
  },
  {
    id: "lumber-size-chart",
    name: "Lumber Size Chart",
    keyword: "lumber size chart",
    group: wood,
    description:
      "Compare nominal softwood sizes with dry dressed dimensions for common one-by and two-by boards.",
    snippet:
      "Look up common US softwood nominal and minimum dry dressed sizes in inches and metric equivalents for planning cuts, reveals and material quantities.",
    related: ["lumber", "board-foot", "framing", "shiplap"],
    intro:
      "A nominal 2×4 has minimum dry dressed dimensions of 1.5 × 3.5 in at manufacture. Use measured face width when estimating coverage and the nominal label when matching the stock list.",
    scope: {
      region: "United States",
      standard: "PS 20 softwood size examples",
      edition: "NIST Handbook 130, 2026, Section IV.B, Table 1",
      limits:
        "Selected dry surfaced softwood at manufacture. Rough, green, hardwood and specialty stock differ. Metric values here convert inch dimensions directly.",
    },
    tables: [
      {
        title: "Minimum dry dressed cross sections",
        headers: ["Nominal", "Thickness (in)", "Width (in)", "Converted mm"],
        rows: [1, 2].flatMap((n) =>
          [2, 3, 4, 6, 8, 10, 12].map((w) => {
            const thickness = n === 1 ? 0.75 : 1.5,
              width = w - (w >= 8 ? 0.75 : 0.5);
            return [
              n + "x" + w,
              String(thickness),
              String(width),
              mm(thickness) + " × " + mm(width),
            ];
          }),
        ),
      },
    ],
    howTo: [
      "Find the yard label, such as 2x6.",
      "Use dry dressed dimensions to plan physical fit, then check the actual batch before final cuts.",
    ],
    faq: [
      [
        "How wide is a dry 1x8?",
        "The minimum dry dressed width in the table is 7.25 in.",
      ],
      [
        "Why is my measured board slightly different?",
        "Moisture and later machining can change the cross section after production.",
      ],
    ],
    sources: [
      {
        title: "NIST · Handbook 130 softwood lumber sizes",
        url: "https://www.nist.gov/system/files/documents/2025/12/23/2026_HB130-IV_B_Method-of-Sale-20251215.pdf#page=22",
      },
    ],
  },
  {
    id: "drywall-thickness-chart",
    name: "Drywall Thickness Chart",
    keyword: "drywall thickness chart",
    group: wood,
    description:
      "Compare gypsum panel thicknesses and the combined depth of one or two identical layers.",
    snippet:
      "Check quarter-inch, 3/8, 1/2 and 5/8 drywall thicknesses, millimeter equivalents and double-layer buildup for trim and opening measurements.",
    related: ["drywall", "drywall-mud", "trim"],
    intro:
      "Two 5/8 in panels add 1.25 in of board depth on one side of a partition. Allow separately for other finishes when planning jamb depth.",
    scope: {
      region: "US gypsum panels",
      standard: "Selected USG Sheetrock product dimensions",
      edition: "Product references 141010, 141135 and 142220",
      limits:
        "Nominal panel thickness only. Layer counts do not establish a fire rating, permitted span or approved wall assembly.",
    },
    tables: [
      {
        title: "Panel buildup on one face",
        headers: [
          "Board (in)",
          "Single mm",
          "Two layers (in)",
          "Two layers (mm)",
        ],
        rows: ["1/4", "3/8", "1/2", "5/8"].map((label) => {
          const [a, b] = label.split("/").map(Number);
          return [label, mm(a / b), String((2 * a) / b), mm((2 * a) / b)];
        }),
      },
    ],
    howTo: [
      "Read thickness from the panel edge label and count layers on each face.",
      "Add the buildup on both faces to the framing depth to estimate the overall wall thickness.",
    ],
    faq: [
      [
        "How thick is a wall with 3.5 in framing and half-inch board on each side?",
        "The nominal total is 4.5 in before other finishes.",
      ],
      [
        "Does this include joint compound?",
        "Only board thickness is included. Finish layers and local buildup vary.",
      ],
    ],
    sources: [
      {
        title: "USG · Quarter-inch and 3/8 in panels",
        url: "https://www.usg.com/en-US/p/product/usg-sheetrock-141010",
      },
      {
        title: "USG · UltraLight 1/2 in panels",
        url: "https://assemblies-tools.usg.com/content/usgcom/en/products/walls/drywall/drywall-panels/lightweight-panels/sheetrock-ultralight-panels.141135.html",
      },
      {
        title: "USG · Firecode X 5/8 in panels",
        url: "https://assemblies-tools.usg.com/content/usgcom/en/products/walls/drywall/drywall-panels/fire-resistant-panels/sheetrock-firecode-x-gypsum-panels.142220.html",
      },
    ],
  },
];
