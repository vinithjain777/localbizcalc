import { count, n, pos } from "../../calc-fields";
import { bars, cost, job, price, waste } from "./job-tools";
import type { Ctx, Diagram } from "../../calc-ctx";

const group = "Flooring & finishing";
const stock = pos("S", "Stock length", 8, "length");
const roomLength = pos("L", "Room length", 16, "length");
const roomWidth = pos("W", "Room width", 12, "length");

function layout(
  c: Ctx,
  title: string,
  caption: string,
  spacing: number,
  course: number,
): Diagram {
  return {
    kind: "wall",
    title,
    caption,
    description: caption,
    ratios: [c.us("L"), c.us("W"), spacing, course],
    labels: [
      c.f(c.num("L")) + " " + c.unit("length"),
      c.f(c.num("W")) + " " + c.unit("length"),
      title,
    ],
  };
}

export const calcs = [
  job({
    id: "wainscoting",
    name: "Wainscoting",
    group,
    related: ["trim", "shiplap", "linear-feet"],
    description:
      "Lay out equal wainscot openings between full-height stiles and price the two rails and vertical trim for one wall.",
    fields: [
      [
        pos("L", "Wall length", 12, "length"),
        "Measure one clear wall between the outer edges of the end stiles.",
      ],
      [
        pos("W", "Overall height", 3, "length"),
        "Measure from bottom of lower rail to top of upper rail.",
      ],
      [
        count("N", "Panel openings", 4),
        "Count the equal clear openings across the wall.",
      ],
      [
        pos("A", "Stile width", 3, "small"),
        "Use the face width of each vertical strip.",
      ],
      [
        pos("B", "Rail width", 4, "small"),
        "Use the width of each continuous horizontal rail.",
      ],
      waste,
      price("Trim rate", 2, "linearPrice"),
    ],
    secondary: "Clear panel width",
    formula:
      "Two continuous rails span the wall. Fit one more stile than openings between them. Convert all widths to the same unit before subtracting.",
    equations: [
      ["Clear opening width", "(L-(N+1)A)/N"],
      ["Trim order", "(2L+(N+1)(W-2B))(1+w)"],
    ],
    example:
      "A 144 in wall with four openings and five 3 in stiles leaves 129 in. Each opening is 32.25 in wide. A 36 in height with two 4 in rails leaves 28 in clear.",
    reference: [
      "Openings in 144 in with 3 in stiles",
      "Clear width",
      [
        ["3", "44 in"],
        ["4", "32.25 in"],
        ["5", "25.2 in"],
      ],
    ],
    interpretation:
      "Mark the clear width between stile edges and check the last mark against the end stile.",
    limits:
      "Continuous rails and one shared stile at each joint. Trim length only, excluding panel sheets, caps, cut optimization and labor.",
    mistakes: [
      "Leaving out end stiles",
      "Using center spacing as clear width",
      "Counting rails twice at intersections",
    ],
    faq: [
      [
        "How many stiles do four panels need?",
        "Five, including the two ends and three shared dividers.",
      ],
      [
        "How do I handle a door?",
        "Calculate each uninterrupted section separately and adjust for shared casing.",
      ],
    ],
    solve(c) {
      const count = c.num("N") + 1,
        height = c.us("W") * 12 - 2 * c.us("B");
      const width = (c.us("L") * 12 - count * c.us("A")) / c.num("N");
      if (width <= 0 || height <= 0)
        throw Error(
          "Reduce the panel count or trim widths to leave a clear opening.",
        );
      const order = c.out(
        "length",
        (2 * c.us("L") + (count * height) / 12) * c.up,
      );
      c.line("Clear panel width", c.out("small", width), c.unit("small"));
      c.line("Clear panel height", c.out("small", height), c.unit("small"));
      c.line("Stiles", count);
      c.line("Trim with extra", order, c.unit("length"));
      c.step(
        `Subtract ${count} stiles and divide the remaining width by ${c.v.N}. Add two rails and ${count} vertical cuts before ${c.v.waste}% extra.`,
      );
      cost(c, ["Trim", order, c.unit("length"), c.num("price")]);
      return layout(
        c,
        "Panel layout",
        `${c.v.N} equal openings, shown schematically.`,
        c.us("L") / c.num("N"),
        0,
      );
    },
  }),
  job({
    id: "lumber",
    name: "Lumber",
    group: "Framing, drywall & lumber",
    related: ["lumber-size-chart", "board-foot", "trim"],
    description:
      "Plan repeated equal cuts from stock lumber, including saw kerf, usable pieces per board, unused length and purchase cost.",
    fields: [
      [stock, "Enter usable stock length after trimming damaged ends."],
      [
        pos("L", "Finished cut length", 30, "small"),
        "Measure each identical piece end to end.",
      ],
      [
        count("N", "Pieces needed", 12),
        "Count the finished parts in this cut list.",
      ],
      [
        n("K", "Saw kerf per cut", 0.125, "small"),
        "Enter the width removed by one saw pass.",
      ],
      price("Price per board", 12),
    ],
    secondary: "Boards to buy",
    formula:
      "Reserve one kerf for each piece cut from a longer board. When the last piece uses the factory end exactly, it needs no final cut. Use one unit throughout.",
    equations: [
      ["Exact end fit for q parts", "qL+(q-1)K=S"],
      ["Boards for q usable parts per board", "\\lceil N/q\\rceil"],
    ],
    example:
      "A 96 in board yields three 30 in parts with a ⅛ in kerf. Twelve parts need four boards costing $48 at $12 each.",
    reference: [
      "Cut length with ⅛ in kerf",
      "Parts per 96 in board",
      [
        ["20 in", "4"],
        ["24 in", "3"],
        ["30 in", "3"],
      ],
    ],
    interpretation:
      "Use the whole board count for purchasing. The leftover figure includes sawdust and all unused ends.",
    limits:
      "Identical cuts from straight stock with usable square ends. Assumes full kerfs on separating cuts and no defects or joining.",
    mistakes: [
      "Ignoring blade width",
      "Assuming every offcut is reusable",
      "Mixing inches with feet",
    ],
    faq: [
      [
        "Why might four 24 in cuts need two boards?",
        "Three separating cuts consume material, so four full 24 in pieces exceed a 96 in board.",
      ],
      [
        "Can I model a precut board?",
        "Set cut length equal to stock length. One full piece uses the board without a cut.",
      ],
    ],
    solve(c) {
      const available = c.us("S") * 12,
        length = c.us("L"),
        kerf = c.us("K");
      const possible = (available + kerf) / (length + kerf);
      const nearest = Math.round(possible);
      const fullCuts = available / (length + kerf);
      const parts =
        Math.abs(possible - nearest) <=
        4 * Number.EPSILON * Math.max(1, possible)
          ? nearest
          : Math.floor(fullCuts + 4 * Number.EPSILON * fullCuts);
      if (parts < 1)
        throw Error("Choose longer stock to allow the requested cut and kerf.");
      const boards = c.ceil(c.num("N") / parts),
        used = c.num("N") * length;
      c.line("Parts per full board", parts);
      c.line("Boards to buy", boards);
      c.line(
        "Unused length including kerf",
        c.out("length", Math.max(0, boards * available - used) / 12),
        c.unit("length"),
      );
      c.step(
        `Fit ${parts} parts per board with the entered kerf. Round ${c.v.N} ÷ ${parts} up to ${boards}.`,
      );
      cost(c, ["Stock", boards, "boards", c.num("price")]);
      return bars(
        "Stock utilization",
        "Finished cuts exclude kerf and offcuts.",
        ["Purchased", boards * available],
        ["Finished", used],
      );
    },
  }),
  job({
    id: "drop-ceiling",
    name: "Drop Ceiling",
    group,
    related: ["drywall", "square-footage", "insulation"],
    description:
      "Plan a suspended ceiling tile grid, calculate balanced border cuts, and estimate panels, cartons and tile cost.",
    fields: [
      [
        roomLength,
        "Measure inside the finished perimeter along the panel length.",
      ],
      [roomWidth, "Measure the perpendicular span at ceiling level."],
      [
        pos("A", "Grid module length", 4, "length"),
        "Use the nominal module spacing along the room.",
      ],
      [
        pos("B", "Grid module width", 2, "length"),
        "Use the module spacing across the room.",
      ],
      [count("N", "Panels per carton", 8), "Read the supplier’s pack count."],
      waste,
      price("Carton price", 80),
    ],
    secondary: "Cartons",
    source: {
      title: "Armstrong · Balanced border layout",
      url: "https://www.armstrongceilings.com/content/dam/armstrongceilings/residential/installation/instructions-12-x-12-en.pdf",
    },
    formula:
      "For each nonintegral run, replace one full module and the remainder with two equal borders. Count one panel per grid cell and round up to cartons.",
    equations: [
      ["Grid cells", "\\lceil L/A\\rceil\\lceil W/B\\rceil"],
      ["End border for two or more columns", "(L-(\\lceil L/A\\rceil-2)A)/2"],
    ],
    example:
      "A 15 × 11 ft room with 4 × 2 ft modules has four columns and six rows. Borders are 3.5 ft and 1.5 ft. With 10% extra, 27 panels require four cartons of eight.",
    reference: [
      "Length with 4 ft modules",
      "Balanced end width",
      [
        ["13 ft", "2.5 ft"],
        ["14 ft", "3 ft"],
        ["15 ft", "3.5 ft"],
      ],
    ],
    interpretation:
      "Use the two border measurements to center the layout before ordering panel cartons.",
    limits:
      "Panels only, one panel per cell without offcut reuse. Excludes suspension hardware, fixtures, supports and ceiling assembly design.",
    mistakes: [
      "Using actual tile width instead of module pitch",
      "Dividing area alone",
      "Rounding down a partial carton",
    ],
    faq: [
      ["What happens at an exact fit?", "The outside rows stay full width."],
      [
        "Can I turn the grid?",
        "Swap the two module dimensions and compare border cuts and carton counts.",
      ],
    ],
    solve(c) {
      const columns = c.ceil(c.num("L") / c.num("A")),
        rows = c.ceil(c.num("W") / c.num("B"));
      const panels = c.ceil(columns * rows * c.up),
        cartons = c.ceil(panels / c.num("N"));
      const border = (span: number, pitch: number, n: number) =>
        n === 1 ? span : (span - (n - 2) * pitch) / 2;
      c.line("Grid cells", columns * rows);
      c.line(
        "End border",
        border(c.num("L"), c.num("A"), columns),
        c.unit("length"),
      );
      c.line(
        "Side border",
        border(c.num("W"), c.num("B"), rows),
        c.unit("length"),
      );
      c.line("Panels with extra", panels);
      c.line("Cartons", cartons);
      c.step(
        `${columns} columns × ${rows} rows plus ${c.v.waste}% gives ${panels} panels rounded up. Divide by ${c.v.N} and round up again.`,
      );
      cost(c, ["Ceiling tiles", cartons, "cartons", c.num("price")]);
      return layout(
        c,
        "Grid cells",
        `${columns} × ${rows} schematic. Use the table for balanced border sizes.`,
        c.us("L") / columns,
        c.us("W") / rows,
      );
    },
  }),
  job({
    id: "countertop",
    name: "Countertop",
    group,
    related: ["square-footage", "material-cost", "tile"],
    description:
      "Estimate countertop surface, exposed edge length and price for a straight run or L return with a rectangular cutout.",
    fields: [
      [
        pos("L", "Main run", 10, "length"),
        "Measure the complete main run including its corner.",
      ],
      [
        pos("D", "Finished depth", 24, "small"),
        "Include the front overhang in the common depth.",
      ],
      [
        n("R", "Return beyond corner", 4, "length"),
        "Measure only the extra return beyond the main rectangle. Use zero for a straight run.",
      ],
      [
        n("A", "Cutout length", 0, "small"),
        "Enter the cutout side parallel to the run or zero.",
      ],
      [
        n("B", "Cutout depth", 0, "small"),
        "Enter the other cutout dimension or zero.",
      ],
      [
        n("E", "Exposed edge", 12, "length"),
        "Measure the actual length of finished edge.",
      ],
      price("Surface rate", 45, "areaPrice"),
      price("Edge rate", 8, "linearPrice", "edgePrice"),
    ],
    secondary: "Net surface",
    formula:
      "Use matching lengths to add non-overlapping rectangles, subtract the opening and price the exposed edge separately. The area rate applies to net surface.",
    equations: [
      ["Gross area", "(L+R)D"],
      ["Net area", "(L+R)D-AB"],
    ],
    example:
      "A 10 ft run and 4 ft additional return at 2 ft depth cover 28 ft². A 2 × 1 ft cutout leaves 26 ft². At $45/ft² plus 12 ft of $8 edging the estimate is $1,266.",
    reference: [
      "24 in depth, no cutout",
      "Gross area",
      [
        ["6 ft", "12 ft²"],
        ["8 ft", "16 ft²"],
        ["10 ft", "20 ft²"],
      ],
    ],
    interpretation:
      "Compare gross and net area with the fabricator’s billing policy before quoting.",
    limits:
      "One rectangular cutout in a single run. Excludes slab nesting, backsplash, sink fabrication, seams and installation.",
    mistakes: [
      "Double counting the corner",
      "Omitting overhang",
      "Assuming a supplier credits every cutout",
    ],
    faq: [
      [
        "How do I use gross-area pricing?",
        "Set both cutout dimensions to zero and add any fabrication charge separately.",
      ],
      [
        "Can I estimate an island?",
        "Use zero return and measure all exposed edges around the island.",
      ],
    ],
    solve(c) {
      const a = c.us("A"),
        b = c.us("B"),
        d = c.us("D");
      if (
        (a === 0) !== (b === 0) ||
        b >= d ||
        a >= 12 * Math.max(c.us("L"), c.us("R"))
      )
        throw Error(
          "Enter both cutout dimensions within a single run, or set both to zero.",
        );
      const gross = ((c.us("L") + c.us("R")) * d) / 12;
      const net = c.out("area", gross - (a * b) / 144);
      c.line("Gross surface", c.out("area", gross), c.unit("area"));
      c.line("Net surface", net, c.unit("area"));
      c.line("Edge length", c.num("E"), c.unit("length"));
      c.step(
        `Subtract ${c.f(c.out("area", (a * b) / 144))} ${c.unit("area")} from the combined surface before pricing.`,
      );
      cost(
        c,
        ["Surface", net, c.unit("area"), c.num("price")],
        ["Edge", c.num("E"), c.unit("length"), c.num("edgePrice")],
      );
      return bars(
        "Counter area",
        "The difference represents the opening.",
        ["Gross", gross],
        ["Net", gross - (a * b) / 144],
      );
    },
  }),
  job({
    id: "shiplap",
    name: "Shiplap",
    group,
    related: ["wainscoting", "lumber", "trim"],
    description:
      "Calculate horizontal shiplap courses, last-row exposure, boards per row and purchase cost from the installed reveal.",
    fields: [
      [
        pos("L", "Wall length", 12, "length"),
        "Measure the uninterrupted run parallel to the boards.",
      ],
      [
        pos("W", "Wall height", 8, "length"),
        "Measure from the first course to the top trim.",
      ],
      [
        pos("A", "Installed reveal", 5.5, "small"),
        "Use the face exposed after overlap.",
      ],
      [stock, "Enter usable board length before cutting."],
      waste,
      price("Board price", 12),
    ],
    secondary: "Boards to buy",
    formula:
      "Divide wall height by installed reveal and wall length by stock length. Round each count up before multiplying. Each course starts with new stock.",
    equations: [
      ["Courses", "\\lceil W/A\\rceil"],
      ["Order", "\\lceil\\lceil W/A\\rceil\\lceil L/S\\rceil(1+w)\\rceil"],
    ],
    example:
      "An 8 ft high wall and 5.5 in reveal give 18 courses. A 12 ft run uses two 8 ft boards per course. With 10% extra, order 40 boards.",
    reference: [
      "Reveal over 96 in",
      "Courses",
      [
        ["4 in", "24"],
        ["5.5 in", "18"],
        ["6 in", "16"],
      ],
    ],
    interpretation:
      "Use the final exposed height to plan the last rip or balance the top and bottom rows.",
    limits:
      "Horizontal runs with no reuse between rows. Excludes openings, matching patterns, fastening and trim.",
    mistakes: [
      "Using full board width",
      "Rounding courses down",
      "Assuming every cutoff can start the next row",
    ],
    faq: [
      [
        "Why can this exceed an area estimate?",
        "Each partial row and each partial board consumes a whole piece in this layout.",
      ],
      [
        "Can I estimate vertical cladding?",
        "Swap wall length and height so the run follows the boards.",
      ],
    ],
    solve(c) {
      const pitch = c.us("A") / 12,
        rows = c.ceil(c.us("W") / pitch),
        per = c.ceil(c.us("L") / c.us("S"));
      const boards = c.ceil(rows * per * c.up);
      c.line("Courses", rows);
      c.line("Boards per row", per);
      c.line(
        "Last reveal",
        c.out("small", (c.us("W") - (rows - 1) * pitch) * 12),
        c.unit("small"),
      );
      c.line("Boards to buy", boards);
      c.step(
        `${rows} rows × ${per} boards × ${c.f(c.up)} gives ${boards} boards after rounding up.`,
      );
      cost(c, ["Shiplap", boards, "boards", c.num("price")]);
      return layout(
        c,
        "Course spacing",
        `${rows} horizontal courses before spares.`,
        0,
        pitch,
      );
    },
  }),
  job({
    id: "trim",
    name: "Trim",
    group,
    related: ["baseboard", "lumber", "wainscoting"],
    description:
      "Estimate door and window casing by opening count, including miter extensions, finished faces, waste and linear pricing.",
    fields: [
      [
        pos("W", "Inside casing width", 3, "length"),
        "Measure between the short points of the two top miters.",
      ],
      [
        pos("H", "Inside casing height", 7, "length"),
        "Measure the inside leg length to the upper short point.",
      ],
      [
        pos("A", "Casing face width", 3, "small"),
        "Enter the trim width added at each 45° end.",
      ],
      [
        count("D", "Door faces", 2, 0),
        "Count each finished side of a doorway separately.",
      ],
      [
        count("N", "Window faces", 0, 0),
        "Count four-sided windows of the same dimensions.",
      ],
      waste,
      price("Casing rate", 2, "linearPrice"),
    ],
    secondary: "Order length",
    formula:
      "Use consistent lengths. A door has a header with two miters and two legs with one miter each. A four-sided window has eight miter extensions.",
    equations: [
      ["Door casing", "D(W+2H+4A)"],
      ["Window casing", "N(2W+2H+8A)"],
    ],
    example:
      "One 3 × 7 ft door face with 3 in casing needs 17 ft plus four 3 in extensions. Two faces use 36 ft, or 39.6 ft with 10% extra.",
    reference: [
      "3 × 7 ft door, no spare",
      "Casing for one face",
      [
        ["2 in casing", "17 ft 8 in"],
        ["3 in casing", "18 ft"],
        ["4 in casing", "18 ft 4 in"],
      ],
    ],
    interpretation:
      "Plan stock lengths against the longest individual leg before ordering the total footage.",
    limits:
      "45° miters, square bottoms on door legs, equal opening dimensions. Excludes sills, plinths, stock optimization and labor.",
    mistakes: [
      "Counting doors instead of faces",
      "Adding miter extensions to outside dimensions",
      "Treating a stool as four-sided casing",
    ],
    faq: [
      [
        "How do I count both sides of a door?",
        "Enter two door faces for each door finished on both sides.",
      ],
      [
        "Can I mix different opening sizes?",
        "Run each size separately and sum the order lengths.",
      ],
    ],
    solve(c) {
      if (!c.num("D") && !c.num("N"))
        throw Error("Enter at least one door or window face.");
      const width = c.us("W"),
        h = c.us("H"),
        a = c.us("A") / 12;
      const doors = c.num("D") * (width + 2 * h + 4 * a),
        windows = c.num("N") * (2 * width + 2 * h + 8 * a);
      const order = c.out("length", (doors + windows) * c.up);
      c.line("Door casing", c.out("length", doors), c.unit("length"));
      c.line("Window casing", c.out("length", windows), c.unit("length"));
      c.line("Order length", order, c.unit("length"));
      c.step(
        `Include ${4 * c.num("D") + 8 * c.num("N")} miter extensions and add ${c.v.waste}% for waste.`,
      );
      cost(c, ["Casing", order, c.unit("length"), c.num("price")]);
      return bars(
        "Casing by opening type",
        "Lengths include long points before waste.",
        ["Doors", doors],
        ["Windows", windows],
      );
    },
  }),
];
