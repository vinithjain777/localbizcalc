import test from "node:test";
import assert from "node:assert/strict";
import { calculate, diagramFor, type Data } from "../lib/calculators";
import { extraById } from "../lib/extras";
import { close, inputs, line } from "./helpers";

type Rows = Record<string, Data[]>;
const amount = (id: string, v: Data = {}, rows: Rows = {}) =>
  calculate(id, inputs(id, v, rows)).amount;
const value = (id: string, label: string, v: Data = {}, rows: Rows = {}) =>
  line(id, inputs(id, v, rows), label);
// Piece counts must be identical in US and metric, so compare them exactly.
function sameInMetric(id: string, counts: string[]) {
  const us = inputs(id),
    metric = inputs(id, {}, {}, "Metric");
  close(calculate(id, metric).amount, calculate(id, us).amount, 1e-9);
  for (const label of counts)
    assert.equal(line(id, metric, label), line(id, us, label), id + " " + label);
}
const door = { openName: "Door", openW: "3", openH: "7", openQty: "1" };

test("piece calculators carry complete metadata", () => {
  const ids = [
    "paver",
    "sod",
    "wallpaper",
    "plywood",
    "siding",
    "insulation",
    "baseboard",
    "gutter",
    "stud",
    "concrete-block",
  ];
  for (const id of ids) {
    const x = extraById[id];
    assert.ok(x, id);
    assert.equal(x.category, "construction-calculators");
    assert.ok(x.snippet.length >= 110 && x.snippet.length <= 170, id + " snippet");
    assert.ok(x.related.length >= 2 && x.related.length <= 3 && !x.related.includes(id));
    const basic = x.spec.fields.filter((f) => !x.settings.advanced.includes(f.key));
    assert.ok(basic.length > 0, id + " has no basic inputs");
    assert.ok(x.guide.example.length > 80);
  }
  assert.equal(new Set(ids.map((id) => extraById[id].snippet)).size, ids.length);
});

test("paver counts pavers with joints plus base and sand", () => {
  // 9.125 x 6.125 in per paver: 220 ft2 / 0.38812934 = 566.8 -> 567.
  assert.equal(value("paver", "Pavers required"), 567);
  close(value("paver", "Area per paver with joint"), (9.125 * 6.125) / 144);
  const base = (200 * 4 * 1.1) / 12 / 27,
    sand = (200 * 1 * 1.1) / 12 / 27;
  close(value("paver", "Base material volume"), base);
  close(value("paver", "Bedding sand volume"), sand);
  close(amount("paver"), 567 * 1.25 + base * 45 + sand * 40);
  close(amount("paver"), 858.1327160494, 1e-9);
  sameInMetric("paver", ["Pavers required"]);
  // 12 x 12 in with no joint on 10 x 10 ft is exactly 100 pavers.
  const exact = { pavL: "12", pavW: "12", joint: "0", waste: "0" };
  assert.equal(value("paver", "Pavers required", exact, { areas: [{ length: "10", width: "10" }] }), 100);
  assert.equal(value("paver", "Pavers required", exact, { areas: [{ length: "10", width: "10.01" }] }), 101);
  // A real excess smaller than the former 12-significant-digit rounding must
  // still buy an additional paver. The exact boundary remains unchanged.
  const slight = { areas: [{ length: "10", width: "10.00000000001" }] };
  assert.equal(value("paver", "Pavers required", exact, slight), 101);
  assert.equal(line("paver", inputs("paver", exact, slight, "Metric"), "Pavers required"), 101);
  // A 10 ft circle is 78.54 ft2, so 79 pavers of 1 ft2.
  assert.equal(
    value("paver", "Pavers required", exact, { areas: [{ shape: "Circle", diameter: "10" }] }),
    79,
  );
  const metric = inputs("paver", exact, { areas: [{ shape: "Circle", diameter: "10" }] }, "Metric");
  assert.equal(line("paver", metric, "Pavers required"), 79);
  assert.throws(() => value("paver", "Pavers required", { pavL: "0" }), /greater than zero/);
});

test("sod counts rolls and planning pallets", () => {
  // 200 ft2 x 1.05 / (5 x 2) = 21 rolls, 210 ft2 is 0.467 of a 450 ft2 pallet.
  assert.equal(value("sod", "Rolls required"), 21);
  assert.equal(value("sod", "Pallets (planning)"), 1);
  close(value("sod", "Sod area ordered"), 210);
  close(amount("sod"), 126);
  sameInMetric("sod", ["Rolls required", "Pallets (planning)"]);
  assert.equal(value("sod", "Rolls required", { waste: "0" }), 20);
  assert.equal(value("sod", "Rolls required", {}, { areas: [{ length: "21" }] }), 23);
  // Two 30 x 15 ft lawns: 900 ft2 x 1.05 / 10 = 94.5 -> 95 rolls, 950 ft2 -> 3 pallets.
  const two = { areas: [{ length: "30", width: "15", qty: "2" }] };
  assert.equal(value("sod", "Rolls required", {}, two), 95);
  assert.equal(value("sod", "Pallets (planning)", {}, two), 3);
  close(amount("sod", {}, two), 95 * 6);
  assert.throws(() => calculate("sod", inputs("sod", { rollW: "0" })), /greater than zero/);
});

test("wallpaper counts drops, drops per roll and rolls", () => {
  // 44 ft perimeter / 1.7083 ft = 25.76 -> 26 drops of 8.3333 ft, 3 per 33 ft roll.
  assert.equal(value("wallpaper", "Drops needed"), 26);
  close(value("wallpaper", "Drop length"), 8 + 4 / 12);
  assert.equal(value("wallpaper", "Drops per roll"), 3);
  assert.equal(value("wallpaper", "Rolls required"), 10);
  close(amount("wallpaper"), 380);
  sameInMetric("wallpaper", ["Drops needed", "Drops per roll", "Rolls required"]);
  // 528 in of wall divided by a 22 in roll is exactly 24 drops.
  assert.equal(value("wallpaper", "Drops needed", { rollW: "22" }), 24);
  assert.equal(value("wallpaper", "Rolls required", { rollW: "22" }), 9);
  // A 25 ft roll gives exactly 3 drops of 8.3333 ft; 24.99 ft gives only 2.
  assert.equal(value("wallpaper", "Drops per roll", { rollL: "25" }), 3);
  assert.equal(value("wallpaper", "Drops per roll", { rollL: "24.99999999999" }), 2);
  assert.equal(line("wallpaper", inputs("wallpaper", { rollL: "24.99999999999" }, {}, "Metric"), "Drops per roll"), 2);
  assert.equal(value("wallpaper", "Drops per roll", { rollL: "24.99" }), 2);
  assert.equal(value("wallpaper", "Rolls required", { rollL: "24.99" }), 14);
  // A 48 in repeat lengthens drops to 144 in (12 ft): 2 per roll, 26/2 x 1.05 -> 14.
  const repeat = { repeat: "48" };
  close(value("wallpaper", "Drop length", repeat), 12);
  assert.equal(value("wallpaper", "Drops per roll", repeat), 2);
  assert.equal(value("wallpaper", "Rolls required", repeat), 14);
  close(amount("wallpaper", repeat), 14 * 38);
  assert.equal(
    line("wallpaper", inputs("wallpaper", repeat, {}, "Metric"), "Rolls required"),
    14,
  );
  assert.throws(
    () => calculate("wallpaper", inputs("wallpaper", { rollL: "8" })),
    /roll is shorter than one drop/,
  );
});

test("plywood counts sheets, waste and leftover", () => {
  // 200 x 1.1 / 32 = 6.875 -> 7 sheets cover 224 ft2.
  assert.equal(value("plywood", "Sheets required"), 7);
  close(value("plywood", "Sheets with waste"), 6.875);
  close(value("plywood", "Leftover area bought"), 24);
  close(amount("plywood"), 266);
  sameInMetric("plywood", ["Sheets required"]);
  assert.equal(value("plywood", "Sheets required", { waste: "0" }, { areas: [{ length: "24", width: "8" }] }), 6);
  assert.equal(value("plywood", "Sheets required", { waste: "0" }, { areas: [{ length: "24.1", width: "8" }] }), 7);
  // 10 x 10 ft rectangle plus a 10 x 10 ft triangle: 150 x 1.1 / 32 = 5.16 -> 6.
  const mixed = {
    areas: [
      { shape: "Rectangle", length: "10", width: "10" },
      { shape: "Triangle", length: "10", width: "10" },
    ],
  };
  assert.equal(value("plywood", "Sheets required", {}, mixed), 6);
  close(value("plywood", "Leftover area bought", {}, mixed), 6 * 32 - 150);
  assert.throws(() => calculate("plywood", inputs("plywood", { sheetW: "0" })), /greater than zero/);
});

test("siding nets openings and counts pieces and squares", () => {
  // 360 ft2 x 1.1 / (0.5 ft x 12 ft = 6 ft2) = 66 pieces.
  assert.equal(value("siding", "Siding pieces"), 66);
  close(value("siding", "Siding squares"), 3.6);
  close(amount("siding"), 726);
  sameInMetric("siding", ["Siding pieces"]);
  assert.equal(value("siding", "Siding pieces", { waste: "0" }), 60);
  assert.equal(value("siding", "Siding pieces", { waste: "0" }, { walls: [{ wallLen: "40.1" }] }), 61);
  // 360 + 2 gables of 72 = 504, minus 42 and 36 of openings = 426 ft2.
  const full = {
    gables: [{ gableBase: "24", gableRise: "6", gableQty: "2" }],
    openings: [
      { ...door, openQty: "2" },
      { ...door, openName: "Window", openW: "4", openH: "3", openQty: "3" },
    ],
  };
  close(value("siding", "Net siding area", {}, full), 426);
  close(value("siding", "Siding squares", {}, full), 4.26);
  assert.equal(value("siding", "Siding pieces", {}, full), 79);
  assert.equal(line("siding", inputs("siding", {}, full, "Metric"), "Siding pieces"), 79);
  assert.throws(
    () =>
      calculate(
        "siding",
        inputs("siding", {}, {
          walls: [{ wallLen: "10", wallHt: "10" }],
          openings: [{ ...door, openW: "11", openH: "10" }],
        }),
      ),
    /Openings exceed the measured wall area/,
  );
});

test("insulation counts packages and thickness for a target R-value", () => {
  // 320 ft2 x 1.05 / 40 = 8.4 -> 9 packages; R-13 / 3.5 = 3.714 in.
  assert.equal(value("insulation", "Packages required"), 9);
  close(value("insulation", "Net insulated area"), 320);
  close(value("insulation", "Thickness for target R-value"), 13 / 3.5);
  close(amount("insulation"), 342);
  sameInMetric("insulation", ["Packages required"]);
  close(
    line("insulation", inputs("insulation", {}, {}, "Metric"), "Thickness for target R-value"),
    (13 / 3.5) * 2.54,
  );
  assert.equal(value("insulation", "Packages required", { waste: "0" }), 8);
  assert.equal(value("insulation", "Packages required", { waste: "0", coverage: "39.9" }), 9);
  // Two 3 x 7 ft openings leave 278 ft2: 278 x 1.05 / 40 = 7.2975 -> 8.
  const open = { openings: [{ ...door, openQty: "2" }] };
  close(value("insulation", "Net insulated area", {}, open), 278);
  assert.equal(value("insulation", "Packages required", {}, open), 8);
  close(value("insulation", "Thickness for target R-value", { rTarget: "19", rPerInch: "3.8" }), 5);
  assert.throws(
    () =>
      calculate(
        "insulation",
        inputs("insulation", {}, { openings: [{ ...door, openW: "50", openH: "10" }] }),
      ),
    /Openings exceed the measured wall area/,
  );
});

test("baseboard deducts doorways and counts stock pieces", () => {
  // 44 - 3 = 41 ft, x 1.1 = 45.1 ft, / 8 = 5.64 -> 6 pieces.
  assert.equal(value("baseboard", "Pieces required"), 6);
  close(value("baseboard", "Net baseboard length"), 41);
  close(value("baseboard", "Length with allowance"), 45.1);
  assert.equal(value("baseboard", "Inside corners"), 4);
  close(amount("baseboard"), 51);
  sameInMetric("baseboard", ["Pieces required", "Inside corners"]);
  // 44 - 4 = 40 ft is exactly five 8 ft pieces; a 3.9 ft doorway needs six.
  const flat = { waste: "0" };
  assert.equal(value("baseboard", "Pieces required", flat, { doors: [{ doorW: "4" }] }), 5);
  assert.equal(value("baseboard", "Pieces required", flat, { doors: [{ doorW: "3.9" }] }), 6);
  // 12 x 10 twice and 14 x 12 once: 88 + 52 = 140 ft, less 3 doors = 131 ft.
  const rooms = {
    rooms: [
      { roomLen: "12", roomWid: "10", roomQty: "2" },
      { roomLen: "14", roomWid: "12", roomQty: "1" },
    ],
    doors: [{ doorW: "3", doorQty: "3" }],
  };
  close(value("baseboard", "Net baseboard length", {}, rooms), 131);
  assert.equal(value("baseboard", "Pieces required", {}, rooms), 19);
  assert.equal(value("baseboard", "Inside corners", {}, rooms), 12);
  assert.throws(
    () => calculate("baseboard", inputs("baseboard", {}, { doors: [{ doorQty: "20" }] })),
    /Door openings exceed the room perimeter/,
  );
});

test("gutter counts sections, downspouts, hangers and caps per run", () => {
  // Two 40 ft runs: 8 sections (9 with 5%), 4 downspouts, 42 hangers, 4 caps.
  assert.equal(value("gutter", "Sections before waste"), 8);
  assert.equal(value("gutter", "Gutter sections to buy"), 9);
  assert.equal(value("gutter", "Downspouts"), 4);
  assert.equal(value("gutter", "Hangers"), 42);
  assert.equal(value("gutter", "End caps"), 4);
  close(value("gutter", "Total gutter length"), 80);
  close(amount("gutter"), 9 * 10 + 4 * 12 + 42 * 1.5 + 4 * 3);
  close(amount("gutter"), 213);
  sameInMetric("gutter", ["Gutter sections to buy", "Downspouts", "Hangers", "End caps"]);
  // 35 ft is exactly one downspout of reach; 35.1 ft needs a second one.
  const one = { runs: [{ runLen: "35" }] };
  assert.equal(value("gutter", "Downspouts", {}, one), 1);
  assert.equal(value("gutter", "Hangers", {}, one), 19);
  assert.equal(value("gutter", "Downspouts", {}, { runs: [{ runLen: "35.1" }] }), 2);
  assert.equal(value("gutter", "Sections before waste", { waste: "0" }, { runs: [{ runLen: "40" }] }), 4);
  // Three identical 30 ft runs with 3 corners.
  const three = { runs: [{ runLen: "30", runQty: "3" }] },
    corners = { inside: "2", outside: "1" };
  assert.equal(value("gutter", "Gutter sections to buy", corners, three), 10);
  assert.equal(value("gutter", "Downspouts", corners, three), 3);
  assert.equal(value("gutter", "Hangers", corners, three), 48);
  assert.equal(value("gutter", "End caps", corners, three), 6);
  assert.equal(value("gutter", "Corners", corners, three), 3);
  close(amount("gutter", corners, three), 10 * 10 + 3 * 12 + 48 * 1.5 + 6 * 3 + 3 * 8);
  const d = diagramFor("gutter", inputs("gutter"));
  assert.equal(d.kind, "gutter");
  assert.deepEqual(d.ratios, [40, 2, 4]);
  assert.throws(() => calculate("gutter", inputs("gutter", { maxRun: "0" })), /greater than zero/);
});

test("stud counts studs and plates", () => {
  // 20 ft at 16 in is 15 spaces + 1 = 16; + 8 corner + 8 opening = 32; x 1.1 -> 36.
  assert.equal(value("stud", "Common studs"), 16);
  assert.equal(value("stud", "Studs before waste"), 32);
  assert.equal(value("stud", "Studs required"), 36);
  // 20 x 3 x 1.1 / 12 = 5.5 -> 6 plate pieces.
  assert.equal(value("stud", "Plate pieces required"), 6);
  close(amount("stud"), 36 * 3.75 + 6 * 7.5);
  close(amount("stud"), 180);
  sameInMetric("stud", ["Studs required", "Plate pieces required", "Common studs"]);
  const bare = { corners: "0", openCount: "0", waste: "0" };
  assert.equal(value("stud", "Studs required", bare), 16);
  assert.equal(value("stud", "Studs required", bare, { walls: [{ wallLen: "20.1" }] }), 17);
  // 12 ft x2 and 10 ft at 24 in: 7 x 2 + 6 = 20, +8 +8 = 36, x 1.1 = 39.6 -> 40.
  const walls = { walls: [{ wallLen: "12", wallQty: "2" }, { wallLen: "10", wallQty: "1" }] };
  assert.equal(value("stud", "Common studs", { spacing: "24" }, walls), 20);
  assert.equal(value("stud", "Studs required", { spacing: "24" }, walls), 40);
  // 34 ft of wall x 3 rows x 1.1 / 12 = 9.35 -> 10.
  assert.equal(value("stud", "Plate pieces required", { spacing: "24" }, walls), 10);
  const d = diagramFor("stud", inputs("stud"));
  assert.equal(d.kind, "wall");
  close(d.ratios[2], 16 / 12);
  assert.throws(() => calculate("stud", inputs("stud", { spacing: "0" })), /greater than zero/);
});

test("concrete-block counts blocks and mortar bags", () => {
  // 120 ft2 x 1.05 / (16 x 8 / 144) = 141.75 -> 142 blocks, 142 / 35 -> 5 bags.
  assert.equal(value("concrete-block", "Blocks required"), 142);
  assert.equal(value("concrete-block", "Mortar bags required"), 5);
  close(amount("concrete-block"), 142 * 2.5 + 5 * 14);
  close(amount("concrete-block"), 425);
  sameInMetric("concrete-block", ["Blocks required", "Mortar bags required"]);
  // 16 x 4 ft = 64 ft2 is exactly 72 blocks; with 36 per bag that is exactly 2 bags.
  const exact = { waste: "0", bagYield: "36" },
    wall = (len: string) => ({ walls: [{ wallLen: len, wallHt: "4" }] });
  assert.equal(value("concrete-block", "Blocks required", exact, wall("16")), 72);
  assert.equal(value("concrete-block", "Mortar bags required", exact, wall("16")), 2);
  assert.equal(value("concrete-block", "Blocks required", exact, wall("16.1")), 73);
  assert.equal(value("concrete-block", "Mortar bags required", exact, wall("16.1")), 3);
  // A 3 x 7 ft door leaves 99 ft2: 99 x 1.05 / 0.8889 = 116.9 -> 117 blocks, 4 bags.
  const open = { openings: [door] };
  close(value("concrete-block", "Net wall area", {}, open), 99);
  assert.equal(value("concrete-block", "Blocks required", {}, open), 117);
  assert.equal(value("concrete-block", "Mortar bags required", {}, open), 4);
  // A 12 x 8 in face covers 96 in2, so 120 x 1.05 x 144 / 96 = 189 blocks.
  assert.equal(value("concrete-block", "Blocks required", { blkL: "12" }), 189);
  assert.throws(
    () =>
      calculate(
        "concrete-block",
        inputs("concrete-block", {}, { openings: [{ ...door, openW: "30", openH: "7" }] }),
      ),
    /Openings exceed the measured wall area/,
  );
});
