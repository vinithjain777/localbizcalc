"use client";

import { useId, useState, type ReactNode } from "react";
import type { Data, Inputs, Result } from "@/lib/calculators";
import { diagramFor } from "@/lib/calculators";
import { extraById } from "@/lib/extras";
import { ExtraDrawing } from "./extra-drawing";
import { wholeUnits } from "@/lib/takeoff-math";

type Props = { id: string; input: Inputs; lines: Result[] };
type Point = { x: number; y: number };
const blue = "#285ca9",
  pale = "#d5e5f9",
  ink = "#193650",
  muted = "#476177",
  gateColor = "#a84d13";
const nf = new Intl.NumberFormat("en-US", { maximumFractionDigits: 3 });
const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});
const fmt = (n: number) =>
  n !== 0 && (Math.abs(n) < 0.001 || Math.abs(n) >= 1e9)
    ? n.toExponential(2)
    : nf.format(n);
const cash = (n: number) =>
  Math.abs(n) >= 1e9 ? "$" + fmt(n) : money.format(n);
const compact = (s: string) => (s.length > 23 ? s.slice(0, 21) + "…" : s);
const get = (rows: Result[], label: string) =>
  rows.find((row) => row.label === label)?.value ?? 0;
const indexes = (n: number) => Array.from({ length: n }, (_, i) => i);

function Graphic({
  title,
  description,
  children,
  height = 167,
}: {
  title: string;
  description: string;
  children: ReactNode;
  height?: number;
}) {
  const uid = useId();
  return (
    <svg
      viewBox={`0 0 320 ${height}`}
      role="img"
      aria-labelledby={uid + "-t " + uid + "-d"}
      style={{
        width: "100%",
        maxWidth: 570,
        height: "auto",
        display: "block",
        marginInline: "auto",
        background: "#f2f7fd",
        borderRadius: 9,
        fontFamily: "inherit",
      }}
    >
      <title id={uid + "-t"}>{title}</title>
      <desc id={uid + "-d"}>{description}</desc>
      <defs>
        <pattern
          id={uid + "-grid"}
          width="16"
          height="16"
          patternUnits="userSpaceOnUse"
        >
          <path d="M0 16V0H16" fill="none" stroke="#d5e3f2" strokeWidth=".6" />
        </pattern>
      </defs>
      <rect width="320" height={height} fill={`url(#${uid}-grid)`} />
      {children}
    </svg>
  );
}

function Caption({ children }: { children: ReactNode }) {
  return (
    <figcaption
      style={{
        color: muted,
        marginTop: 8,
        fontSize: ".875rem",
        lineHeight: 1.5,
        overflowWrap: "anywhere",
      }}
    >
      {children}
    </figcaption>
  );
}

function CaptionText({
  x,
  y,
  children,
  anchor = "middle",
}: {
  x: number;
  y: number;
  children: ReactNode;
  anchor?: "start" | "middle" | "end";
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fill={ink}
      fontSize="13"
      fontWeight="600"
      stroke="#f2f7fd"
      strokeWidth="3.5"
      strokeLinejoin="round"
      paintOrder="stroke"
    >
      {children}
    </text>
  );
}

function Selector({
  label,
  names,
  value,
  change,
}: {
  label: string;
  names: string[];
  value: number;
  change: (v: number) => void;
}) {
  if (names.length < 2) return null;
  return (
    <label
      style={{
        margin: "0 0 .6rem",
        display: "flex",
        alignItems: "center",
        gap: ".6rem",
        color: ink,
        fontSize: ".875rem",
        flexWrap: "wrap",
      }}
    >
      {label}
      <select
        value={value}
        onChange={(e) => change(Number(e.target.value))}
        style={{ maxWidth: "100%", minWidth: 0, flex: "1 1 8rem" }}
      >
        {names.map((name, i) => (
          <option key={i} value={i}>
            {name}
          </option>
        ))}
      </select>
    </label>
  );
}

function countCuts(size: number, pitch: number) {
  // Sample evenly spaced actual boundaries when a pattern is too dense to draw.
  const count = Math.max(0, wholeUnits(size / pitch) - 1);
  const step = Math.max(1, Math.ceil(count / 22));
  return indexes(Math.min(22, Math.floor(count / step))).map(
    (i) => ((i + 1) * step * pitch) / size,
  );
}

function Plan({
  title,
  length,
  width,
  unit,
  pitchX,
  pitchY,
  description,
}: {
  title: string;
  length: number;
  width: number;
  unit: string;
  pitchX?: number;
  pitchY?: number;
  description: string;
}) {
  const k = Math.min(210 / length, 86 / width);
  const w = length * k,
    h = width * k,
    x = (320 - w) / 2,
    y = (145 - h) / 2;
  return (
    <Graphic title={title} description={description}>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        fill={pale}
        stroke={blue}
        strokeWidth="2"
      />
      <g stroke="#6991bb" strokeWidth="1">
        {pitchX &&
          countCuts(length, pitchX).map((a, i) => (
            <line
              key={"x" + i}
              x1={x + a * w}
              x2={x + a * w}
              y1={y}
              y2={y + h}
            />
          ))}
        {pitchY &&
          countCuts(width, pitchY).map((a, i) => (
            <line
              key={"y" + i}
              x1={x}
              x2={x + w}
              y1={y + a * h}
              y2={y + a * h}
            />
          ))}
      </g>
      <path
        d={`M${x},${y + h + 6}v6m0,-3h${w}m0,-3v6`}
        stroke={muted}
        fill="none"
      />
      <CaptionText x={160} y={y + h + 26}>
        {fmt(length)} {unit}
      </CaptionText>
      <CaptionText x={160} y={Math.max(19, y - 9)}>
        {fmt(width)} {unit} {title.includes("elevation") ? "high" : "wide"}
      </CaptionText>
    </Graphic>
  );
}

function SurfaceDrawing({ id, input, lines }: Props) {
  const [selected, setSelected] = useState(0);
  const v = input.values,
    rows = input.rows,
    metric = input.system === "Metric",
    u = metric ? "m" : "ft",
    small = metric ? "cm" : "in",
    div = metric ? 100 : 12;
  let length = +v.length,
    width = +v.width,
    pitchX: number | undefined,
    pitchY: number | undefined;
  let title = "",
    detail = "",
    names: string[] = [],
    index = 0;
  if (id === "drywall" || id === "paint") {
    const faces =
      id === "drywall" && v.mode === "Individual walls"
        ? rows.walls.map((r, i) => ({
            name: "Wall " + (i + 1),
            l: +r.length,
            w: +r.height,
          }))
        : [length, width, length, width].map((l, i) => ({
            name: "Wall " + (i + 1),
            l,
            w: +v.height,
          }));
    if (id === "drywall" && v.ceiling === "Yes")
      faces.push({ name: "Ceiling", l: length, w: width });
    names = faces.map((f) => f.name);
    index = Math.min(selected, faces.length - 1);
    const face = faces[index];
    length = face.l;
    width = face.w;
    title = face.name + (face.name === "Ceiling" ? " plan" : " elevation");
    const openings = rows.openings.reduce(
      (sum, r) => sum + +r.qty * +r.width * +r.height,
      0,
    );
    detail = `${face.name} measures ${fmt(length * width)} ${u}². Openings deduct ${fmt(openings)} ${u}² across the walls.`;
    if (id === "drywall") {
      pitchX = +v.sheetL;
      pitchY = +v.sheetW;
      detail += ` Grid uses ${fmt(pitchX)} × ${fmt(pitchY)} ${u} sheets as a size guide.`;
    } else
      detail += ` The estimate covers ${v.coats} coat${+v.coats === 1 ? "" : "s"}.`;
  } else if (id === "tile") {
    title = "Tile layout";
    pitchX = +v.tileL / div;
    pitchY = +v.tileW / div;
    detail = `Straight layout with ${fmt(+v.tileL)} × ${fmt(+v.tileW)} ${small} tiles. The order includes ${v.waste}% waste.`;
  } else if (id === "decking") {
    title = "Deck board layout";
    pitchX = +v.boardL;
    pitchY = (+v.boardW + +v.gap) / div;
    detail = `${fmt(get(lines, "Board rows"))} rows parallel to the ${fmt(length)} ${u} side. Board faces are ${fmt(+v.boardW)} ${small} wide with ${fmt(+v.gap)} ${small} spacing. Joints shown for material sizing.`;
  } else if (id === "flooring") {
    names = rows.rooms.map((r, i) => `${i + 1}. ${r.name}`);
    index = Math.min(selected, names.length - 1);
    const r = rows.rooms[index];
    length = +r.length;
    width = +r.width;
    title = "Flooring room plan";
    detail = `${r.name} covers ${fmt(length * width)} ${u}². Across all rooms the order is ${fmt(get(lines, "Boxes required"))} boxes of ${v.surface.toLowerCase()} at ${fmt(+v.box)} ${u}² each.`;
  } else {
    title = "Carpet roll layout";
    const roll = +v.roll;
    const alongLength =
      wholeUnits(width / roll) * length <= wholeUnits(length / roll) * width;
    if (alongLength) pitchY = roll;
    else pitchX = roll;
    detail = `${fmt(wholeUnits((alongLength ? width : length) / roll))} strip(s) from a ${fmt(roll)} ${u} roll, cut along the ${fmt(alongLength ? length : width)} ${u} dimension. Check seam and pattern placement before cutting.`;
  }
  if ((pitchX && length / pitchX > 23) || (pitchY && width / pitchY > 23))
    detail += " Dense layouts show a sample of the divisions.";
  return (
    <>
      <Selector
        label={id === "flooring" ? "Room" : "Surface"}
        names={names}
        value={index}
        change={setSelected}
      />
      <Plan
        title={title}
        length={length}
        width={width}
        unit={u}
        pitchX={pitchX}
        pitchY={pitchY}
        description={detail}
      />
      <Caption>{detail}</Caption>
    </>
  );
}

function SectionDrawing({ id, input }: Props) {
  const [selected, setSelected] = useState(0);
  const sections = input.rows.sections,
    index = Math.min(selected, sections.length - 1),
    r = sections[index],
    roof = id === "roofing",
    round = r.shape === "Circular slab" || r.shape === "Cylindrical column";
  const metric = input.system === "Metric",
    unit = metric ? "m" : "ft",
    small = metric ? "cm" : "in";
  const names = sections.map(
    (s, i) => `${i + 1}. ${roof ? "Roof section" : s.shape}`,
  );
  let body: ReactNode, detail: string;
  if (roof) {
    const span = +r.width + 2 * +r.overhang,
      rise = (span * +r.pitch) / 24;
    const scale = Math.min(210 / span, 78 / Math.max(rise, 1e-12)),
      half = (span * scale) / 2,
      high = rise * scale,
      inner = (+r.width * scale) / 2;
    detail = `A symmetric cross-section illustrates the ${fmt(+r.pitch)}:12 pitch. The ${fmt(+r.length)} × ${fmt(+r.width)} ${unit} footprint extends by ${fmt(+r.overhang)} ${unit} on each side.`;
    body = (
      <Graphic title="Roof pitch and overhang" description={detail}>
        <path
          d={`M${160 - half} 110L160 ${110 - high}L${160 + half} 110Z`}
          fill={pale}
          stroke={blue}
          strokeWidth="2"
        />
        <path
          d={`M${160 - inner} 110v11h${inner * 2}v-11M160 110V${110 - high}`}
          fill="none"
          stroke={muted}
          strokeDasharray="3 3"
        />
        <CaptionText x={160} y={Math.max(17, 102 - high)}>
          Pitch {fmt(+r.pitch)}:12
        </CaptionText>
        <CaptionText x={160} y={146}>
          {fmt(span)} {unit} with overhangs
        </CaptionText>
      </Graphic>
    );
  } else {
    const depth = +r.depth / (metric ? 100 : 12),
      w = round ? +r.diameter : +r.length,
      d = round ? w : +r.width;
    const k = Math.min(180 / (w + 0.35 * d), 82 / (depth + 0.23 * d));
    const front = w * k,
      dx = 0.35 * d * k,
      dy = 0.23 * d * k,
      h = depth * k;
    const x = (320 - front - dx) / 2,
      y = (145 - h + dy) / 2;
    const cx = 160,
      cy = (145 - h) / 2,
      rx = Math.min(90, (w * k) / 2),
      ry = Math.min(20, d * k * 0.115);
    detail = `${r.qty} × ${r.shape.toLowerCase()}, ${round ? `diameter ${fmt(w)} ${unit}` : `${fmt(w)} × ${fmt(d)} ${unit}`}, ${fmt(+r.depth)} ${small} deep. Section volume before waste is ${fmt((round ? (Math.PI * w * w) / 4 : w * d) * depth * +r.qty)} ${unit}³.`;
    body = (
      <Graphic title={r.shape + " dimensions"} description={detail}>
        {round ? (
          <g stroke={blue} strokeWidth="1.6">
            <path
              d={`M${cx - rx} ${cy}v${h}a${rx} ${ry} 0 0 0 ${rx * 2} 0v${-h}`}
              fill={pale}
            />
            <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#e6effb" />
          </g>
        ) : (
          <g stroke={blue} strokeWidth="1.6">
            <path
              d={`M${x} ${y}l${dx} ${-dy}h${front}l${-dx} ${dy}z`}
              fill="#e4effc"
            />
            <path d={`M${x} ${y}h${front}v${h}h${-front}z`} fill={pale} />
            <path
              d={`M${x + front} ${y}l${dx} ${-dy}v${h}l${-dx} ${dy}z`}
              fill="#b5cfea"
            />
          </g>
        )}
        <CaptionText x={160} y={140}>
          {round ? "Diameter " + fmt(w) : fmt(w) + " × " + fmt(d)} {unit}
        </CaptionText>
        <CaptionText x={160} y={157}>
          Depth {fmt(+r.depth)} {small}
        </CaptionText>
      </Graphic>
    );
  }
  return (
    <>
      <Selector
        label="Section"
        names={names}
        value={index}
        change={setSelected}
      />
      {body}
      <Caption>{detail}</Caption>
    </>
  );
}

type MappedRun = { number: number; start: Point; finish: Point; data: Data };
const bearing = (r: Data) => Number(r.bearing ?? 90);
function fenceLayout(runData: Data[], first: number) {
  // Each independently started chain has its own origin. Pack separate chains side by side.
  const groups: MappedRun[][] = [];
  runData.forEach((r, i) => {
    if (i === 0 || r.shared === "New end post") groups.push([]);
    const group = groups[groups.length - 1],
      start = group.at(-1)?.finish ?? { x: 0, y: 0 };
    const angle = (bearing(r) * Math.PI) / 180;
    const finish = {
      x: start.x + Math.sin(angle) * +r.length,
      y: start.y - Math.cos(angle) * +r.length,
    };
    group.push({ number: first + i + 1, start, finish, data: r });
  });
  const plots = groups.map((runs) => {
    const pts = runs.flatMap((r) => [r.start, r.finish]);
    const left = Math.min(...pts.map((p) => p.x)),
      top = Math.min(...pts.map((p) => p.y));
    return {
      runs,
      left,
      top,
      w: Math.max(...pts.map((p) => p.x)) - left,
      h: Math.max(...pts.map((p) => p.y)) - top,
    };
  });
  const width = plots.reduce((n, g) => n + g.w, 0),
    height = Math.max(...plots.map((g) => g.h));
  const gutter = 17,
    usableW = 248 - gutter * (plots.length - 1);
  const k = Math.min(
    usableW / Math.max(width, 1e-15),
    86 / Math.max(height, 1e-15),
  );
  let x = (320 - width * k - gutter * (plots.length - 1)) / 2;
  return plots.flatMap((g) => {
    const offset = x,
      y = 84 - (g.h * k) / 2;
    const project = (p: Point) => ({
      x: offset + (p.x - g.left) * k,
      y: y + (p.y - g.top) * k,
    });
    x += g.w * k + gutter;
    return g.runs.map((r) => ({
      ...r,
      start: project(r.start),
      finish: project(r.finish),
    }));
  });
}

function FenceDrawing({ input }: Props) {
  const [selection, setSelection] = useState(0);
  const all = input.rows.runs,
    selected = Math.min(selection, all.length - 1),
    r = all[selected],
    v = input.values;
  const u = input.system === "Metric" ? "m" : "ft",
    small = input.system === "Metric" ? 100 : 12;
  const first = Math.floor(selected / 8) * 8,
    mapped = fenceLayout(all.slice(first, first + 8), first);
  const byRun = new Map<number, Data[]>();
  for (const g of input.rows.gates) {
    const key = +g.run;
    let gates = byRun.get(key);
    if (!gates) {
      gates = [];
      byRun.set(key, gates);
    }
    gates.push(g);
  }
  const ordered = (i: number) =>
    (byRun.get(i) || []).slice().sort((a, b) => +a.at - +b.at);
  const gates = ordered(selected + 1);
  const limitedGates = gates.slice(0, 32);
  const spans: { start: number; end: number }[] = [];
  let cursor = 0;
  for (const g of limitedGates) {
    if (+g.at > cursor) spans.push({ start: cursor, end: +g.at });
    cursor = +g.at + +g.width;
  }
  const until =
    gates.length > limitedGates.length
      ? +gates[limitedGates.length].at
      : +r.length;
  if (cursor < until) spans.push({ start: cursor, end: until });
  const len = +r.length,
    height = +v.height;
  const k = Math.min(248 / len, 66 / height),
    x0 = 160 - (k * len) / 2,
    bottom = 95,
    top = bottom - k * height;
  const X = (pos: number) => x0 + pos * k;
  const maxBay = Math.min(+v.spacing, +v.section);
  const planDesc = `Plan of runs ${first + 1}–${first + mapped.length}. North is up. Run ${selected + 1} measures ${fmt(len)} ${u} at ${fmt(bearing(r))} degrees clockwise from north.`;
  const elevationDesc = `Run ${selected + 1} is ${fmt(height)} ${u} high with ${gates.length} gate opening(s). Bays are split at gate posts and spaced no farther than ${fmt(maxBay)} ${u} apart.`;
  return (
    <>
      <Selector
        label="Inspect run"
        names={all.map(
          (a, i) =>
            `Run ${i + 1} · ${fmt(+a.length)} ${u} · ${fmt(bearing(a))}°`,
        )}
        value={selected}
        change={setSelection}
      />
      <Graphic title="Fence plan" description={planDesc} height={160}>
        <CaptionText x={12} y={18} anchor="start">
          Plan view
        </CaptionText>
        <path
          d="M301 34V15m-4 6 4-7 4 7"
          stroke={muted}
          fill="none"
          strokeWidth="1.5"
        />
        <CaptionText x={301} y={48}>
          N
        </CaptionText>
        {mapped.map((run) => {
          const { start: a, finish: b } = run,
            L = +run.data.length;
          const point = (d: number) => ({
            x: a.x + ((b.x - a.x) * d) / L,
            y: a.y + ((b.y - a.y) * d) / L,
          });
          const mid = point(L / 2),
            active = run.number === selected + 1;
          return (
            <g key={run.number}>
              <title>{`Run ${run.number}, ${fmt(L)} ${u}, bearing ${fmt(bearing(run.data))}°`}</title>
              {active && (
                <line
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke="#b8d4fa"
                  strokeWidth="8"
                  strokeLinecap="round"
                />
              )}
              <line
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={active ? blue : muted}
                strokeWidth="2.5"
              />
              {ordered(run.number)
                .slice(0, 32)
                .map((g, j) => {
                  const p = point(+g.at),
                    q = point(+g.at + +g.width);
                  return (
                    <g key={j}>
                      <title>{`Gate ${j + 1} starts at ${fmt(+g.at)} ${u} and is ${fmt(+g.width)} ${u} wide.`}</title>
                      <line
                        x1={p.x}
                        y1={p.y}
                        x2={q.x}
                        y2={q.y}
                        stroke="#fff4df"
                        strokeWidth="5"
                      />
                      <line
                        x1={p.x}
                        y1={p.y}
                        x2={q.x}
                        y2={q.y}
                        stroke={gateColor}
                        strokeWidth="2.5"
                        strokeDasharray="4 2"
                      />
                      <circle cx={p.x} cy={p.y} r="2.2" fill={gateColor} />
                      <circle cx={q.x} cy={q.y} r="2.2" fill={gateColor} />
                    </g>
                  );
                })}
              {run.data.shared === "New end post" ? (
                <rect
                  x={a.x - 3}
                  y={a.y - 3}
                  width="6"
                  height="6"
                  stroke={ink}
                  fill="#fff"
                />
              ) : (
                <circle cx={a.x} cy={a.y} r="3.5" fill={ink} />
              )}
              <circle cx={b.x} cy={b.y} r="2.5" fill={ink} />
              <CaptionText x={mid.x} y={mid.y + (run.number % 2 ? -8 : 16)}>
                R{run.number}
              </CaptionText>
            </g>
          );
        })}
        <CaptionText x={160} y={151}>
          Run {selected + 1} · {fmt(len)} {u} · {fmt(bearing(r))}°
        </CaptionText>
      </Graphic>
      <div style={{ marginTop: 8 }}>
        <Graphic
          title={`Run ${selected + 1} elevation`}
          description={elevationDesc}
          height={133}
        >
          <CaptionText x={12} y={18} anchor="start">
            Run {selected + 1} elevation
          </CaptionText>
          <line
            x1="14"
            y1={bottom + 2}
            x2="306"
            y2={bottom + 2}
            stroke="#a3b7c5"
            strokeDasharray="2 3"
          />
          {spans.map((s, i) => {
            const dist = s.end - s.start,
              bays = wholeUnits(dist / maxBay);
            const count =
              v.style === "Panels"
                ? bays
                : bays *
                  wholeUnits(
                    ((dist / bays) * small + +v.gap) / (+v.picket + +v.gap),
                  );
            const left = X(s.start),
              w = dist * k,
              h = height * k;
            return (
              <g key={i}>
                <rect
                  x={left}
                  y={top}
                  width={w}
                  height={h}
                  fill={pale}
                  stroke={blue}
                  strokeWidth="1.2"
                />
                {countCuts(dist, dist / Math.max(1, count)).map((f, j) => (
                  <line
                    key={j}
                    x1={left + w * f}
                    x2={left + w * f}
                    y1={top}
                    y2={bottom}
                    stroke="#88a9cc"
                    strokeWidth=".8"
                  />
                ))}
                {countCuts(dist, dist / bays).map((f, j) => (
                  <line
                    key={j}
                    x1={left + w * f}
                    x2={left + w * f}
                    y1={top - 2}
                    y2={bottom + 1}
                    stroke={ink}
                    strokeWidth="2"
                  />
                ))}
                {indexes(Math.min(3, +v.rails)).map((j, _, list) => (
                  <line
                    key={j}
                    x1={left}
                    y1={top + (h * (j + 1)) / (list.length + 1)}
                    x2={left + w}
                    y2={top + (h * (j + 1)) / (list.length + 1)}
                    stroke="#537397"
                  />
                ))}
              </g>
            );
          })}
          {limitedGates.map((g, i) => {
            const left = X(+g.at),
              right = X(+g.at + +g.width);
            return (
              <g key={i}>
                <rect
                  x={left}
                  y={top + 1}
                  width={right - left}
                  height={Math.max(0, bottom - top - 1)}
                  fill="#fcead5"
                  stroke={gateColor}
                  strokeDasharray="3 2"
                />
                <line
                  x1={left}
                  y1={bottom}
                  x2={right}
                  y2={top}
                  stroke={gateColor}
                />
              </g>
            );
          })}
          <CaptionText x={160} y={121}>
            {fmt(height)} {u} high · {v.style.toLowerCase()}
          </CaptionText>
        </Graphic>
      </div>
      <Caption>
        {elevationDesc}{" "}
        {r.shared === "New end post"
          ? "A square marks a new start."
          : "This run starts at the preceding end post."}{" "}
        {r.end === "Close to first post" &&
          "Its end shares the first post of this chain. "}
        Separate chains are spaced apart for readability. Dashed amber marks
        gates. Dense infill and rails are simplified.
        {all.length > 8 &&
          ` Map shows runs ${first + 1}–${first + mapped.length} of ${all.length}.`}
        {mapped.some((m) => (byRun.get(m.number)?.length || 0) > 32) &&
          " The first 32 gates per displayed run are drawn."}
        {gates.length > 0 && (
          <span style={{ display: "block", marginTop: 4 }}>
            {gates
              .slice(0, 4)
              .map(
                (g, i) =>
                  `Gate ${i + 1}: ${fmt(+g.width)} ${u} wide at ${fmt(+g.at)} ${u}`,
              )
              .join(" · ")}
            {gates.length > 4 && ` · ${gates.length - 4} more`}
          </span>
        )}
      </Caption>
    </>
  );
}

type Bar = [string, number];

function Comparison({ id, input, lines }: Props) {
  const v = input.values;
  let title: string, caption: string, bars: Bar[];
  let format = cash;
  switch (id) {
    case "material-cost": {
      title = "Order cost components";
      const items: Bar[] = input.rows.items.map((r, i) => [
        r.name,
        lines[i].value ?? 0,
      ]);
      bars = items.slice(0, 4);
      if (items.length > bars.length)
        bars.push([
          "Other materials",
          items.slice(4).reduce((sum, [, cost]) => sum + cost, 0),
        ]);
      bars.push(
        ["Shipping", +v.shipping],
        ["Material tax", get(lines, "Tax on materials")],
      );
      caption = `The ${cash(get(lines, "Total material cost"))} order includes material quantities after waste, shipping and tax on materials.`;
      break;
    }
    case "markup":
    case "profit-margin": {
      const pricing = id === "markup";
      const actual = pricing ? "Selling price" : "Revenue";
      title = pricing ? "Cost, price and profit" : "Actual and target pricing";
      bars = [
        ["Cost", +v.cost],
        [actual, get(lines, actual)],
        ["Gross profit", get(lines, "Gross profit")],
      ];
      if (!pricing)
        bars.push(["Target price", get(lines, "Required selling price")]);
      caption = pricing
        ? `Gross profit is the distance between the ${cash(+v.cost)} cost and the ${cash(get(lines, actual))} selling price.`
        : `Compare actual revenue with the selling price required for a ${fmt(+v.margin)}% gross margin. Negative profit extends left of zero.`;
      break;
    }
    case "labor-cost":
      title = "Crew cost components";
      bars = [
        ["Direct wages", get(lines, "Direct wages")],
        [
          "Employer costs & benefits",
          get(lines, "Additional employment costs"),
        ],
        ["Overhead", +v.overhead],
      ];
      caption = `These costs cover ${fmt(+v.workers * (+v.hours + +v.overtime))} crew-hours and add up to ${cash(get(lines, "Total labor cost"))} for this work period.`;
      break;
    case "hourly-rate": {
      const annualHours = +v.weeks * +v.hours;
      const billable = (annualHours * +v.util) / 100;
      title = "Annual working capacity";
      bars = [
        ["Billable hours", billable],
        ["Other working hours", annualHours - billable],
      ];
      format = (n) => fmt(n) + " h";
      caption = `Of ${fmt(annualHours)} working hours, ${fmt(billable)} carry the annual revenue goal. The resulting billable rate is ${cash(get(lines, "Required hourly rate"))} per hour.`;
      break;
    }
    case "freelance-rate": {
      const revenue = get(lines, "Monthly revenue target") * 12;
      title = "Annual revenue allocation";
      bars = [
        ["Income target", +v.income],
        ["Business expenses", +v.expenses],
        ["Tax reserve", (revenue * +v.tax) / 100],
        ["Profit reserve", (revenue * +v.profit) / 100],
      ];
      caption = `The plan allocates ${cash(revenue)} across income, expenses and reserves over ${fmt(52 - +v.vacation)} working weeks.`;
      break;
    }
    case "project-cost": {
      const direct = get(lines, "Direct costs");
      const overhead = (direct * +v.overhead) / 100;
      title = "Selling price build-up";
      bars = [
        ["Direct costs", direct],
        ["Overhead", overhead],
        ["Contingency", ((direct + overhead) * +v.contingency) / 100],
        ["Estimated profit", get(lines, "Estimated profit")],
      ];
      caption = `These amounts build the ${cash(get(lines, "Suggested selling price"))} selling price. Contingency applies after overhead and markup applies to the resulting project cost.`;
      break;
    }
    default:
      return null;
  }
  const low = Math.min(0, ...bars.map(([, value]) => value));
  const high = Math.max(0, ...bars.map(([, value]) => value));
  const scale = 284 / (high - low || 1);
  const zero = 18 - low * scale;
  const description =
    bars.map(([label, value]) => label + " " + format(value)).join(". ") + ".";
  return (
    <>
      <Graphic
        title={title}
        description={description}
        height={42 + bars.length * 37}
      >
        <CaptionText x={14} y={21} anchor="start">
          {title}
        </CaptionText>
        {bars.map(([label, value], i) => {
          const y = 43 + i * 37;
          return (
            <g key={i}>
              <title>{label + " · " + format(value)}</title>
              <text x="16" y={y} fill={ink} fontSize="12">
                {compact(label)}
              </text>
              <text
                x="304"
                y={y}
                fill={ink}
                fontSize="12"
                fontWeight="600"
                textAnchor="end"
              >
                {format(value)}
              </text>
              <line
                x1="18"
                x2="302"
                y1={y + 10}
                y2={y + 10}
                stroke="#d7e4f0"
                strokeWidth="8"
              />
              <rect
                x={zero + Math.min(0, value) * scale}
                y={y + 6}
                width={Math.abs(value) * scale}
                height="8"
                fill={value < 0 ? gateColor : blue}
              />
              <line x1={zero} x2={zero} y1={y + 4} y2={y + 16} stroke={ink} />
            </g>
          );
        })}
      </Graphic>
      <Caption>{caption}</Caption>
    </>
  );
}

export function CalculatorDrawing(props: Props) {
  if (extraById[props.id])
    return <ExtraDrawing diagram={diagramFor(props.id, props.input)} />;
  let drawing: ReactNode;
  switch (props.id) {
    case "fence":
      drawing = <FenceDrawing {...props} />;
      break;
    case "concrete":
    case "roofing":
      drawing = <SectionDrawing {...props} />;
      break;
    case "drywall":
    case "paint":
    case "flooring":
    case "decking":
    case "tile":
    case "carpet":
      drawing = <SurfaceDrawing {...props} />;
      break;
    default:
      drawing = <Comparison {...props} />;
  }
  return <figure style={{ margin: 0, minWidth: 0 }}>{drawing}</figure>;
}
