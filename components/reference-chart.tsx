"use client";
import { useState } from "react";
import { Download, Printer, Search } from "lucide-react";
import type { Chart } from "@/lib/charts/types";
import { track } from "@/lib/events";

const csvCell = (s: string) => '"' + s.replaceAll('"', '""') + '"';
function ChartMark({ id, label }: { id: string; label: string }) {
  if (id === "bolt-grade-chart") {
    const marks = label === "Grade 8" ? 6 : label === "Grade 5" ? 3 : 0;
    return (
      <svg
        aria-hidden="true"
        width="48"
        height="42"
        viewBox="0 0 48 42"
        style={{ display: "block" }}
      >
        <path
          d="M5 21 14.5 4.5H33.5L43 21 33.5 37.5H14.5Z"
          fill="#e2edff"
          stroke="#234e8d"
          strokeWidth="2"
        />
        {Array.from({ length: marks }, (_, i) => (
          <path
            key={i}
            d="M24 7V15"
            stroke="#133c75"
            strokeWidth="2.5"
            transform={`rotate(${(i * 360) / marks} 24 21)`}
          />
        ))}
      </svg>
    );
  }
  if (id !== "weld-symbol-chart") return null;
  const below = "M58 30V48L76 30",
    above = "M58 30V12L76 30";
  const shape: Record<string, string> = {
    "Fillet — other side": above,
    "Fillet — both sides": above + below,
    "Square groove": "M58 30V48 M73 30V48",
    "V groove": "M66 30 54 48 M66 30 78 48",
    "Bevel groove": "M58 30V48 M58 30 76 48",
  };
  return (
    <svg
      aria-hidden="true"
      width="112"
      height="60"
      viewBox="0 0 112 60"
      style={{ display: "block" }}
      fill="none"
      stroke="#19477e"
      strokeWidth="2"
    >
      <path d="M6 51 32 30H106 M7 43 6 51 15 50" />
      <path d={shape[label] ?? below} />
      {label === "All around" && <circle cx="32" cy="30" r="6" />}
      {label === "Field weld" && (
        <path d="M32 30V5L48 11 32 17Z" fill="#19477e" />
      )}
    </svg>
  );
}
export function ReferenceChart({ chart }: { chart: Chart }) {
  const [q, setQ] = useState("");
  const needle = q.trim().toLowerCase();
  const shown = chart.tables.map((t) => ({
    ...t,
    rows: needle
      ? t.rows.filter((r) => r.join(" ").toLowerCase().includes(needle))
      : t.rows,
  }));
  const matches = shown.reduce((n, t) => n + t.rows.length, 0);
  function download() {
    const text = chart.tables
      .map((t) =>
        [
          csvCell(t.title),
          t.headers.map(csvCell).join(","),
          ...t.rows.map((r) => r.map(csvCell).join(",")),
        ].join("\n"),
      )
      .join("\n\n");
    const url = URL.createObjectURL(
      new Blob(["\uFEFF" + text], { type: "text/csv;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = chart.id + ".csv";
    a.click();
    URL.revokeObjectURL(url);
    track("chart_downloaded", chart.id);
  }
  return (
    <section className="chart-block" id="chart">
      <div className="chart-tools">
        <div className="directory-search">
          <Search size={19} />
          <input
            type="search"
            aria-label={"Search " + chart.name}
            placeholder="Search this chart"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <button className="btn small" onClick={() => window.print()}>
          <Printer size={15} /> Print chart
        </button>
        <button className="btn small" onClick={download}>
          <Download size={15} /> Download CSV
        </button>
      </div>
      <p role="status" className="muted">
        {needle
          ? matches + (matches === 1 ? " matching row" : " matching rows")
          : chart.tables.reduce((n, t) => n + t.rows.length, 0) + " rows"}
      </p>
      {shown.map((t) => (
        <div className="chart-table" key={t.title}>
          <h2>{t.title}</h2>
          {t.rows.length ? (
            <div className="table-scroll">
              <table className="report-table method-table">
                <thead>
                  <tr>
                    {t.headers.map((h) => (
                      <th key={h} scope="col">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {t.rows.map((r, i) => (
                    <tr key={i}>
                      {r.map((c, j) =>
                        j === 0 ? (
                          <th key={j} scope="row">
                            <ChartMark id={chart.id} label={c} />
                            {c}
                          </th>
                        ) : (
                          <td key={j}>{c}</td>
                        ),
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="muted">No rows match “{q}”.</p>
          )}
          {t.note && <p className="scope-note">{t.note}</p>}
        </div>
      ))}
    </section>
  );
}
