"use client";

import { useId, type ReactNode } from "react";
import type { Diagram } from "@/lib/calc-ctx";

const blue = "#285ca9",
  pale = "#d5e5f9",
  paler = "#e8f1fc",
  ink = "#193650",
  muted = "#476177";
const clamp = (x: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, x));
const safe = (x: number) => (Number.isFinite(x) && x > 0 ? x : 1);

function Label({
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
    <text x={x} y={y} fontSize={9.5} fill={ink} textAnchor={anchor}>
      {children}
    </text>
  );
}
const stroke = { stroke: blue, strokeWidth: 1.4, strokeLinejoin: "round" } as const;

function Tank({ d }: { d: Diagram }) {
  const mask = useId();
  const y = 140 - 116 * clamp(d.ratios[0], 0, 1);
  const section = d.variant === "round"
    ? <circle cx={89} cy={82} r={58} />
    : <rect x={31} y={24} width={116} height={116} rx={2} />;
  return (
    <>
      <defs><clipPath id={mask}>{section}</clipPath></defs>
      <g fill="white">{section}</g>
      <g clipPath={"url(#" + mask + ")"}>
        <rect x={31} y={y} width={116} height={140 - y} fill="#87c9fb" />
        <path d={`M31 ${y}h116`} stroke={blue} strokeWidth={2} />
      </g>
      <g {...stroke} fill="none">{section}</g>
      <path d="M161 24v116 M156 24h10 M156 140h10" stroke={muted} />
      <path d={`M161 ${y}l9 -4v8Z`} fill={blue} />
      <Label x={236} y={40}>Liquid depth</Label>
      <Label x={236} y={56}>{d.labels[0]}</Label>
      <Label x={236} y={90}>Volume filled</Label>
      <Label x={236} y={106}>{d.labels[1]}</Label>
      <rect x={190} y={115} width={92} height={7} fill={pale} />
      <rect x={190} y={115} width={92 * d.ratios[1]} height={7} fill={blue} />
    </>
  );
}

function Prism({ d }: { d: Diagram }) {
  const [L, W, D] = d.ratios.map(safe),
    m = Math.max(L, W),
    lp = (150 * L) / m,
    wp = (100 * W) / m,
    dp = clamp((150 * D) / m, 14, 60),
    ox = wp * 0.55,
    oy = wp * 0.4,
    x0 = 50,
    y0 = 122;
  const p = (pts: [number, number][]) => pts.map((q) => q.join(",")).join(" ");
  return (
    <>
      <polygon
        points={p([[x0, y0 - dp], [x0 + lp, y0 - dp], [x0 + lp + ox, y0 - dp - oy], [x0 + ox, y0 - dp - oy]])}
        fill={pale}
        {...stroke}
      />
      <polygon
        points={p([[x0 + lp, y0 - dp], [x0 + lp, y0], [x0 + lp + ox, y0 - oy], [x0 + lp + ox, y0 - dp - oy]])}
        fill="#bcd5f2"
        {...stroke}
      />
      <rect x={x0} y={y0 - dp} width={lp} height={dp} fill={paler} {...stroke} />
      <Label x={x0 + lp / 2} y={y0 + 14}>{d.labels[0]}</Label>
      <Label x={x0 + ox + lp / 2} y={y0 - dp - oy - 6}>{d.labels[1]}</Label>
      <Label x={x0 - 6} y={y0 - dp / 2 + 3} anchor="end">{d.labels[2]}</Label>
    </>
  );
}

function Plan({ d }: { d: Diagram }) {
  const [L, W] = d.ratios.map(safe),
    m = Math.max(L, W),
    w = (210 * L) / m,
    h = clamp((110 * W) / m, 24, 110),
    x = (320 - w) / 2,
    y = 28;
  const cols = clamp(Math.round(w / 22), 2, 12),
    rows = clamp(Math.round(h / 22), 2, 6);
  return (
    <>
      <rect x={x} y={y} width={w} height={h} fill={paler} {...stroke} />
      {Array.from({ length: cols - 1 }, (_, i) => (
        <line key={"c" + i} x1={x + ((i + 1) * w) / cols} x2={x + ((i + 1) * w) / cols} y1={y} y2={y + h} stroke={pale} />
      ))}
      {Array.from({ length: rows - 1 }, (_, i) => (
        <line key={"r" + i} y1={y + ((i + 1) * h) / rows} y2={y + ((i + 1) * h) / rows} x1={x} x2={x + w} stroke={pale} />
      ))}
      <Label x={160} y={y + h / 2 + 3}>{d.labels[2]}</Label>
      <Label x={160} y={y + h + 15}>{d.labels[0]}</Label>
      <Label x={x - 6} y={y + h / 2 + 3} anchor="end">{d.labels[1]}</Label>
    </>
  );
}

function Wall({ d }: { d: Diagram }) {
  const [L, H] = d.ratios.map(safe),
    spacing = d.ratios[2] || 0,
    course = d.ratios[3] || 0,
    m = Math.max(L, H * 1.4),
    w = Math.min((230 * L) / m, 210),
    h = clamp((230 * H) / m, 30, 120),
    x = Math.max((320 - w) / 2, 90),
    y = 22;
  const studs = spacing > 0 ? Math.min(60, Math.floor(L / spacing)) : 0,
    courses = course > 0 ? Math.min(30, Math.floor(H / course)) : 0;
  return (
    <>
      <rect x={x} y={y} width={w} height={h} fill={paler} {...stroke} />
      {Array.from({ length: studs }, (_, i) => (
        <line key={"s" + i} x1={x + ((i + 1) * spacing * w) / L} x2={x + ((i + 1) * spacing * w) / L} y1={y} y2={y + h} stroke={blue} strokeWidth={1} />
      ))}
      {Array.from({ length: courses }, (_, i) => (
        <line key={"b" + i} y1={y + h - ((i + 1) * course * h) / H} y2={y + h - ((i + 1) * course * h) / H} x1={x} x2={x + w} stroke={pale} strokeWidth={1} />
      ))}
      <Label x={160} y={y + h + 15}>{d.labels[0]}</Label>
      <Label x={x - 6} y={y + h / 2 + 3} anchor="end">{d.labels[1]}</Label>
      <Label x={160} y={y + h + 29}>{d.labels[2]}</Label>
    </>
  );
}

function Roof({ d }: { d: Diagram }) {
  const run = safe(d.ratios[0]),
    rise = d.ratios[1] === 0 ? 0 : safe(d.ratios[1]),
    m = Math.max(run, rise),
    w = (200 * run) / m,
    h = rise === 0 ? 0 : clamp((110 * rise) / m, 12, 110),
    x = 60,
    y = 135;
  return (
    <>
      <polygon points={`${x},${y} ${x + w},${y} ${x + w},${y - h}`} fill={paler} {...stroke} />
      {rise > 0 && <path d={`M${x + w - 12},${y} v-12 h12`} fill="none" stroke={blue} />}
      <Label x={x + w / 2} y={y + 15}>{d.labels[0]}</Label>
      <Label x={x + w + 6} y={y - h / 2 + 3} anchor="start">{d.labels[1]}</Label>
      <Label x={x + w / 2 - 14} y={y - h / 2 - 8}>{d.labels[2]}</Label>
    </>
  );
}

function Pipe({ d }: { d: Diagram }) {
  const [L, D] = d.ratios.map(safe),
    w = clamp((190 * L) / Math.max(L, D * 4), 60, 190),
    h = clamp((70 * D) / Math.max(L / 4, D), 18, 70),
    x = 55,
    cy = 80;
  return (
    <>
      <path d={`M${x},${cy - h / 2} h${w} v${h} h-${w} z`} fill={paler} stroke="none" />
      <line x1={x} x2={x + w} y1={cy - h / 2} y2={cy - h / 2} {...stroke} />
      <line x1={x} x2={x + w} y1={cy + h / 2} y2={cy + h / 2} {...stroke} />
      <ellipse cx={x} cy={cy} rx={h / 4} ry={h / 2} fill={pale} {...stroke} />
      <ellipse cx={x + w} cy={cy} rx={h / 4} ry={h / 2} fill="#bcd5f2" {...stroke} />
      <Label x={x + w / 2} y={cy + h / 2 + 16}>{d.labels[0]}</Label>
      <Label x={x - h / 4 - 6} y={cy + 3} anchor="end">{d.labels[1]}</Label>
      <Label x={x + w / 2} y={cy + 3}>{d.labels[2]}</Label>
    </>
  );
}

function Pool({ d }: { d: Diagram }) {
  const [L, W, shallow, deep] = d.ratios.map(safe),
    m = Math.max(L, W),
    w = (200 * L) / m,
    h = clamp((70 * W) / m, 20, 70),
    x = (320 - w) / 2,
    y = 16;
  const shape =
    d.variant === "rectangle" ? (
      <rect x={x} y={y} width={w} height={h} rx={4} fill={pale} {...stroke} />
    ) : (
      <ellipse cx={160} cy={y + h / 2} rx={w / 2} ry={h / 2} fill={pale} {...stroke} />
    );
  const dm = Math.max(shallow, deep),
    s = (36 * shallow) / dm,
    e = (36 * deep) / dm,
    py = 140;
  return (
    <>
      {shape}
      <Label x={160} y={y + h / 2 + 3}>{d.labels[0]}</Label>
      <Label x={x - 6} y={y + h / 2 + 3} anchor="end">{d.labels[1]}</Label>
      <polygon points={`${x},${py - 36} ${x + w},${py - 36} ${x + w},${py - 36 + e} ${x},${py - 36 + s}`} fill={paler} {...stroke} />
      <Label x={160} y={py + 18}>{d.labels[2]}</Label>
    </>
  );
}

function Ruler({ d }: { d: Diagram }) {
  const total = Number.isFinite(d.ratios[0]) ? Math.max(0, d.ratios[0]) : 0,
    feet = Math.max(1, Math.ceil(total / 12)),
    step = Math.max(1, Math.ceil(feet / 6)) * 12,
    ticks = Math.max(1, Math.ceil(total / step)),
    span = ticks * step,
    w = 260,
    x = 30,
    y = 70;
  return (
    <>
      <rect x={x} y={y} width={w} height={26} fill="#fff6d6" stroke={blue} strokeWidth={1.2} />
      <rect x={x} y={y} width={(w * total) / span} height={26} fill={pale} stroke={blue} strokeWidth={1.2} />
      {Array.from({ length: ticks + 1 }, (_, i) => (
        <g key={i}>
          <line x1={x + (i * w) / ticks} x2={x + (i * w) / ticks} y1={y + 12} y2={y + 26} stroke={ink} />
          <Label x={x + (i * w) / ticks} y={y + 40}>{step >= 12 ? String(Math.round((i * step) / 12)) + " ft" : ""}</Label>
        </g>
      ))}
      <Label x={160} y={y - 12}>{d.labels[0]}</Label>
    </>
  );
}

function Gutter({ d }: { d: Diagram }) {
  const [L, spouts, sections] = d.ratios,
    x = 30,
    w = 260,
    y = 42,
    sp = Math.max(1, Math.round(spouts || 1)),
    sec = clamp(Math.round(sections || 1), 1, 40);
  return (
    <>
      <rect x={x} y={y + 8} width={w} height={70} fill={paler} stroke={blue} strokeWidth={1} />
      <rect x={x - 4} y={y} width={w + 8} height={8} rx={3} fill={pale} {...stroke} />
      {Array.from({ length: sec - 1 }, (_, i) => (
        <line key={"j" + i} x1={x + ((i + 1) * w) / sec} x2={x + ((i + 1) * w) / sec} y1={y} y2={y + 8} stroke={blue} />
      ))}
      {Array.from({ length: sp }, (_, i) => {
        const cx = x + ((i + 0.5) * w) / sp;
        return <rect key={"d" + i} x={cx - 3} y={y + 8} width={6} height={70} fill="#bcd5f2" {...stroke} />;
      })}
      <Label x={160} y={y + 96}>{d.labels[0] || String(L)}</Label>
      <Label x={160} y={y + 110}>{[d.labels[1], d.labels[2]].filter(Boolean).join(" · ")}</Label>
    </>
  );
}

function BoltCircle({ d }: { d: Diagram }) {
  const [count, start, selected] = d.ratios;
  const indices = count > 100 ? [selected] : Array.from({ length: count }, (_, i) => i + 1);
  return (
    <g>
      <circle cx={160} cy={76} r={59} fill={paler} {...stroke} strokeDasharray="4 3" />
      <path d="M82 76H238 M160 8V144" stroke={pale} />
      {indices.map(index => {
        const angle = (start + 360 * (index - 1) / count) * Math.PI / 180;
        const x = 160 + 59 * Math.cos(angle), y = 76 - 59 * Math.sin(angle);
        return (
          <g key={index}>
            {selected === index && <line x1={160} y1={76} x2={x} y2={y} stroke={blue} />}
            <circle cx={x} cy={y} r={selected === index ? 5 : Math.min(4, 140 / count)}
              fill={selected === index ? blue : "white"} stroke={blue} />
          </g>
        );
      })}
      <Label x={160} y={158}>Diameter {d.labels[0]}</Label>
    </g>
  );
}

function Bars({ d }: { d: Diagram }) {
  const vals = d.ratios.slice(0, 6).map((v) => (Number.isFinite(v) ? Math.abs(v) : 0)),
    max = Math.max(...vals, 1e-9),
    row = 24;
  return (
    <>
      {vals.map((v, i) => {
        const w = clamp((150 * v) / max, v > 0 ? 3 : 0, 150);
        return (
          <g key={i}>
            <Label x={110} y={30 + i * row + 9} anchor="end">{d.labels[i] ?? ""}</Label>
            <rect x={118} y={30 + i * row} width={w} height={14} rx={3} fill={i % 2 ? "#bcd5f2" : pale} {...stroke} />
          </g>
        );
      })}
    </>
  );
}

export function ExtraDrawing({ diagram: d }: { diagram: Diagram }) {
  const uid = useId();
  const body = {
    tank: <Tank d={d} />,
    "bolt-circle": <BoltCircle d={d} />,
    prism: <Prism d={d} />,
    plan: <Plan d={d} />,
    wall: <Wall d={d} />,
    roof: <Roof d={d} />,
    pipe: <Pipe d={d} />,
    pool: <Pool d={d} />,
    ruler: <Ruler d={d} />,
    gutter: <Gutter d={d} />,
    bars: <Bars d={d} />,
  }[d.kind];
  return (
    <figure style={{ margin: 0, minWidth: 0 }}>
      <svg
        viewBox="0 0 320 167"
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
        <title id={uid + "-t"}>{d.title}</title>
        <desc id={uid + "-d"}>{d.description}</desc>
        {body}
      </svg>
      <figcaption style={{ fontSize: 12, color: muted, textAlign: "center", marginTop: 6 }}>
        {d.caption}
      </figcaption>
    </figure>
  );
}
