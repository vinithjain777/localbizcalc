"use client";
import { useState } from "react";
import { Copy, Printer, Download } from "lucide-react";
import type { ReportData } from "@/lib/report-export";
import { reportText } from "@/lib/report-export";
import { formatResult } from "@/lib/calculators";
import { readable } from "@/lib/takeoff-math";
export function CalculatorReport({
  data,
  secondary,
}: {
  data: ReportData;
  secondary: string;
}) {
  const { result } = data,
    [status, setStatus] = useState(""),
    [busy, setBusy] = useState(false),
    [manual, setManual] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(reportText(data));
      setManual(false);
      setStatus("Results copied.");
    } catch {
      setManual(true);
      setStatus("Select and copy the report text below.");
    }
  }
  async function pdf() {
    setBusy(true);
    setStatus("");
    try {
      await (
        await import("@/lib/calculator-pdf")
      ).downloadCalculatorReport(data);
      setStatus("PDF report downloaded.");
    } catch {
      setStatus("PDF unavailable. Retry the download or use Print results.");
    } finally {
      setBusy(false);
    }
  }
  const cards = [
    result.lines.findLast((l) => l.label === result.primary),
    result.lines.findLast((l) => l.label === secondary),
  ].filter((l) => !!l);
  return (
    <div className="calc-report">
      <h2 className="print-title">{data.title} report</h2>
      <div className="summary-cards" aria-live="polite">
        {cards.map((l) => (
          <div key={l.label} className="result-line">
            <span>{l.label}</span>
            <strong>{formatResult(l)}</strong>
          </div>
        ))}
      </div>
      <h3>Quantities and results</h3>
      <table className="report-table">
        <thead>
          <tr>
            <th>Measure</th>
            <th>Value</th>
          </tr>
        </thead>
        <tbody>
          {result.lines.map((l, i) => (
            <tr key={i}>
              <th scope="row">{l.label}</th>
              <td>{formatResult(l)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {result.costs.length > 0 && (
        <>
          <h3>
            {data.slug.endsWith("rate-calculator")
              ? "Annual revenue breakdown"
              : "Itemized costs"}{" "}
            <small>USD</small>
          </h3>
          <table className="report-table">
            <thead>
              <tr>
                <th>Item and rate</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {result.costs.map((c, i) => (
                <tr key={i}>
                  <th scope="row">
                    {c.name}
                    <small>
                      {readable(c.quantity)} {c.unit} × ${readable(c.rate)}
                    </small>
                  </th>
                  <td>
                    {formatResult({ label: "", value: c.amount, unit: "$" })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
      <h3>Calculation steps</h3>
      <ol className="live-steps">
        {result.steps.map((s, i) => (
          <li key={i}>{s}</li>
        ))}
      </ol>
      <h3>Included and excluded</h3>
      <p className="scope-note">{data.scope}</p>
      <div className="print-inputs">
        <h3>Inputs and assumptions</h3>
        {data.inputs.map(([label, value], i) => (
          <p key={i}>
            {label} · {value}
          </p>
        ))}
      </div>
      <div className="report-actions">
        <button className="btn small" onClick={copy}>
          <Copy size={15} />
          Copy results
        </button>
        <button className="btn small" onClick={() => window.print()}>
          <Printer size={15} />
          Print results
        </button>
        <button className="btn small" disabled={busy} onClick={pdf}>
          <Download size={15} />
          {busy ? "Preparing…" : "PDF report"}
        </button>
      </div>
      {manual && (
        <textarea
          aria-label="Report text to copy"
          readOnly
          value={reportText(data)}
          onFocus={(e) => e.target.select()}
        />
      )}
      <p role="status" className="hint">
        {status}
      </p>
    </div>
  );
}
