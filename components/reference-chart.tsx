"use client";
import { useState } from "react";
import { Download, Printer, Search } from "lucide-react";
import type { Chart } from "@/lib/charts/types";
import { track } from "@/lib/events";

const csvCell = (s: string) => '"' + s.replaceAll('"', '""') + '"';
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
