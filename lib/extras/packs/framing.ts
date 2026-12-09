import { count, g, n, pct, pos, txt } from "../../calc-fields";
import type { ExtraCalc } from "../types";
import { tex } from "../shared";

export const covers: Record<string, string> = {};

const framing: ExtraCalc = {
  id: "framing", name: "Framing Calculator", category: "construction-calculators", group: "Framing, drywall & lumber", keyword: "framing calculator",
  description: "Build a wall-by-wall lumber order with specified opening cuts and stock lengths.",
  snippet: "Estimate framing lumber from separate wall layouts and opening cut lists. Compare stud blanks, plate pieces, stock lengths, waste and material cost.",
  related: ["stud", "board-foot", "drywall", "carpentry-estimate-template"],
  spec: {
    fields: [pos("studStock", "Stud stock length", 8, "length"), pos("plateStock", "Plate stock length", 12, "length"), n("studPrice", "Price per stud blank ($)", 4), n("platePrice", "Price per plate board ($)", 8), pct("waste", "Spare allowance (%)", 0)],
    groups: [
      g("walls", "Wall", [
        txt("wallName", "Wall name", "Wall A"), pos("length", "Wall length", 16, "length"), pos("spacing", "Stud spacing (on center)", 16, "small"),
        pos("studCut", "Full-height stud cut length", 7.625, "length"), count("omitted", "Grid studs omitted", 2, 0),
        count("extra", "Additional full-height studs", 2, 0), count("plates", "Continuous plate rows", 3, 0),
      ]),
      g("members", "Opening or blocking cut group", [
        txt("memberName", "Member name", "Opening jacks"), count("pieces", "Identical cuts", 2), pos("cut", "Cut length", 6.75, "length"), pos("stock", "Stock length", 8, "length"), n("price", "Price per stock board ($)", 4),
      ], 0),
    ],
  },
  help: {
    studStock: "Length of one full-height stud blank.", plateStock: "Length of one plate board.", studPrice: "Price per stud blank.", platePrice: "Price per plate board.", waste: "Extra purchased stock, rounded per wall and cut group.",
    wallName: "Use the wall label from the drawings.", length: "Measure the wall along the plate.", spacing: "Use the on-center spacing specified for this wall.", studCut: "Enter the specified full-height cut after accounting for plates.", omitted: "Count full-height grid positions explicitly removed by openings.", extra: "Count extra full-height pieces such as corner backing and king studs.", plates: "Enter continuous plate rows before opening cutouts.",
    memberName: "Label the type of member such as a sill, jack stud or header ply.", pieces: "Enter the number of identical cuts from the schedule.", cut: "Use the specified finished cut length.", stock: "Use supplier stock length after accounting for trim and kerf.", price: "Enter the full stock board price.",
  },
  settings: { advanced: ["studPrice", "platePrice", "waste"], secondary: "Stud blanks to purchase", measure: "Use the drawings to identify the grid positions removed at openings and the specified lengths of short and full-height members.", scope: "Material takeoff from supplied dimensions and member schedules. Header sizing, load capacity, bracing, connections and code compliance require qualified review." },
  compute: (c) => {
    let studs = 0, plates = 0, other = 0, cost = 0;
    for (const wall of c.rows.walls) {
      const length = c.rowUs("walls", wall, "length");
      const spacing = c.rowUs("walls", wall, "spacing") / 12;
      const grid = c.ceil(length / spacing) + 1;
      if (+wall.omitted > grid - 2) throw Error(wall.wallName + ": omitted studs cannot include the two wall ends.");
      if (+wall.studCut > c.num("studStock")) throw Error(wall.wallName + ": full-height cut must fit the stud stock length.");
      const wallStuds = c.ceil((grid - +wall.omitted + +wall.extra) * c.up);
      const wallPlates = c.ceil(c.ceil(length / c.us("plateStock")) * +wall.plates * c.up);
      studs += wallStuds;
      plates += wallPlates;
      c.detail(wall.wallName + " stud blanks", wallStuds, "board", c.num("studPrice"));
      if (wallPlates) c.detail(wall.wallName + " plate stock", wallPlates, "board", c.num("platePrice"));
      cost += wallStuds * c.num("studPrice") + wallPlates * c.num("platePrice");
      c.step(`${wall.wallName}: ${grid} grid studs, ${wall.omitted} omitted and ${wall.extra} added. Order ${wallStuds} stud blanks and ${wallPlates} plate boards including spares.`);
    }
    for (const member of c.rows.members || []) {
      const ratio = +member.stock / +member.cut;
      const perBoard = Math.floor(ratio + 4 * Number.EPSILON * Math.max(1, ratio));
      if (!perBoard) throw Error(member.memberName + ": the cut length must fit the selected stock.");
      const boards = c.ceil(c.ceil(+member.pieces / perBoard) * c.up);
      other += boards;
      c.detail(member.memberName, boards, "board", +member.price);
      cost += boards * +member.price;
      c.step(`${member.memberName}: ${perBoard} identical cuts per stock board. Order ${boards} boards including spares.`);
    }
    c.main("Total stock boards", studs + plates + other, "boards");
    c.line("Stud blanks to purchase", studs, "boards");
    c.line("Plate boards to purchase", plates, "boards");
    c.line("Other scheduled stock boards", other, "boards");
    c.total("Estimated lumber cost", cost);
    c.step("Unit prices apply to whole purchased boards. Offcuts are kept within each wall or cut group.");
  },
  diagram: (c) => {
    const wall = c.rows.walls[0];
    const unit = c.unit("length");
    return { kind: "wall", title: "First wall stud grid", description: "Elevation of the spacing grid before opening adjustments.", caption: "The drawing shows the first grid. Use the schedule to account for openings and extra members.", labels: [wall.length + " " + unit, wall.studCut + " " + unit, "On-center grid"], ratios: [+wall.length, +wall.studCut, +wall.spacing / (c.metric ? 100 : 12), 0] };
  },
  guide: {
    formula: "Round up the number of stud intervals, add the end stud and apply plan adjustments. Round stock per plate row. Count identical short cuts per usable board.",
    example: "A 16 ft wall at 16 in on center has 13 grid studs. Removing two and adding two gives 13 blanks. Three plate rows need six 12 ft boards. Two 6.75 ft jacks add two 8 ft boards, for 21 boards and $108.",
    steps: ["Enter each wall and its stud adjustments.", "Add specified groups of identical opening or blocking cuts.", "Review stock lengths, prices and each line of the takeoff."],
    limits: "Full-height studs use one blank each. Plate offcuts are kept within each row. Mixed-length stock optimization and structural design are separate.",
    faq: [["Where do headers and sills go?", "Add the specified pieces under opening or blocking cuts."], ["How do I deduct a door opening?", "Enter the omitted grid positions and add the members specified on the plan."]],
  },
  method: {
    equations: [["Stud blanks by wall", tex`S=\lceil(\lceil L/s\rceil+1-O+E)(1+w)\rceil`], ["Plate boards", tex`P=\lceil r\lceil L/L_p\rceil(1+w)\rceil`], ["Stock boards for identical cuts", tex`B=\lceil\lceil Q/\lfloor L_b/l\rfloor\rceil(1+w)\rceil`]],
    variables: [["L,s", "Wall length and stud spacing in matching units."], ["O,E", "Omitted and added full-height positions."], ["r", "Plate rows."], [tex`L_p,L_b`, "Plate and short-cut stock lengths."], ["Q,l", "Scheduled count and length of identical cuts."], ["w", "Spare allowance as a fraction."], ["S,P,B", "Ordered stud, plate and short-cut boards."]],
    interpretation: "Compare each wall and cut group against the plan. Offcuts from different groups may be reusable after a cutting review.",
    referenceTitle: "Grid counts before adjustments at 16 in spacing", referenceHeaders: ["Wall length", "Studs"], referenceRows: [["8 ft", "7"], ["12 ft", "10"], ["16 ft", "13"]],
    mistakes: ["Forgetting extra full-height members at openings.", "Using nominal stock length as the finished cut.", "Assuming that every offcut can be reused."],
    sources: [{ title: "APA advanced framing details", url: "https://www.apawood.org/applications-systems/fully-sheathed-wall-systems/advanced-framing/" }],
  },
};

export const calcs = [framing];
