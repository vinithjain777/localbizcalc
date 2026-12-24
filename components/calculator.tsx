"use client";
import "./calculator.css";
import { useEffect, useState, useRef } from "react";
import {
  Plus,
  Trash2,
  Calculator as CalcIcon,
  FilePlus2,
  RotateCcw,
} from "lucide-react";
import {
  specs,
  defaults,
  calculate,
  formatResult,
  convert,
  unit,
  rowDefaults,
  visible,
  activeGroups,
  type Data,
  type Field,
  type Inputs,
} from "@/lib/calculators";
import { CalculatorDrawing } from "./calculator-drawing";
import { CalculatorField } from "./calculator-field";
import { CalculatorReport } from "./calculator-report";
import { settings } from "@/lib/calculator-settings";
import { readable } from "@/lib/takeoff-math";
import { round } from "@/lib/documents";
import type { Tool } from "@/lib/registry";
import { goWith, take } from "@/lib/storage";
import { track } from "@/lib/events";
export function Calculator({ tool }: { tool: Tool }) {
  const id = tool.slug.replace(/-calculator$/, ""),
    spec = specs[id],
    config = settings[id];
  const [input, setInput] = useState<Inputs>(() => defaults(id)),
    [carry, setCarry] = useState("0"),
    [message, setMessage] = useState(""),
    started = useRef(false);
  useEffect(() => {
    track("tool_viewed", tool.slug);
    const t = take(tool.slug);
    if (t?.type === "result") {
      const d = defaults(id);
      if (id === "markup") d.values.cost = String(t.value);
      if (id === "material-cost")
        d.rows.items = [
          {
            name: t.label,
            unit: "lot",
            qty: "1",
            price: String(t.value),
            waste: "0",
          },
        ];
      if (id === "labor-cost") setCarry(String(t.value));
      setInput(d);
      setMessage(
        "Transferred " + t.label + ". Review the amount before continuing.",
      );
    }
  }, [id, tool.slug]);
  function edit(next: Inputs) {
    setMessage("");
    if (!started.current) {
      track("calculation_started", tool.slug);
      started.current = true;
    }
    setInput(next);
    try {
      calculate(id, next);
      track("calculation_completed", tool.slug);
    } catch {}
  }
  let result: ReturnType<typeof calculate> | undefined,
    error = "";
  try {
    result = calculate(id, input);
  } catch (e) {
    error = (e as Error).message;
  }
  const field = (
    f: Field,
    data: Data,
    onChange: (d: Data) => void,
    prefix = "",
  ) => {
    if (!visible(id, f.key, data)) return null;
    return (
      <CalculatorField
        key={f.key}
        tool={id}
        field={f}
        error={
          error.startsWith(prefix + f.label + ":")
            ? error.slice((prefix + f.label + ":").length).trim()
            : undefined
        }
        raw={data[f.key] ?? f.initial}
        system={input.system}
        update={(value) => onChange({ ...data, [f.key]: value })}
      />
    );
  };
  const inputRows: [string, string][] = [];
  function record(fs: Field[], d: Data, prefix = "") {
    for (const f of fs)
      if (visible(id, f.key, d)) {
        const raw = d[f.key] ?? f.initial;
        inputRows.push([
          prefix + f.label,
          f.dim ? readable(+raw) + " " + unit(f, input.system) : raw,
        ]);
      }
  }
  record(spec.fields, input.values);
  for (const group of activeGroups(id, input.values))
    input.rows[group.key].forEach((r, i) =>
      record(group.fields, r, group.label + " " + (i + 1) + " · "),
    );
  function removeRow(group: string, index: number) {
    const rows = {
      ...input.rows,
      [group]: input.rows[group].filter((_, j) => j !== index),
    };
    if (group === "runs") {
      rows.gates = rows.gates
        .filter((g) => +g.run !== index + 1)
        .map((g) =>
          +g.run > index + 1 ? { ...g, run: String(+g.run - 1) } : g,
        );
      if (index === 0 && rows.runs.length)
        rows.runs[0] = { ...rows.runs[0], shared: "New end post" };
    }
    edit({ ...input, rows });
  }
  function transfer(slug: string) {
    if (!result) return;
    const material =
      slug === "material-cost-calculator"
        ? result.lines.find((r) => r.label === "Material cost")?.value
        : null;
    const value = material ?? result.amount;
    try {
      if (id === "labor-cost" && (!carry.trim() || Number(carry) < 0))
        throw Error();
      track("result_transferred", tool.slug);
      goWith(slug, {
        type: "result",
        label: tool.name.replace(" Calculator", "") + " estimate",
        value: round(value + (id === "labor-cost" ? Number(carry) : 0)),
      });
    } catch {
      setMessage(
        "Check the amount and allow browser storage to transfer this result.",
      );
    }
  }
  function focusError() {
    const invalid = document.querySelector<HTMLElement>(
      '#calculator .calc-field [aria-invalid="true"]',
    );
    const group = invalid?.closest("details");
    if (group) group.open = true;
    (invalid ?? document.getElementById("calculator"))?.focus();
  }
  const primary = result?.lines.findLast((line) => line.label === result.primary);
  const estimable = config.estimate !== false,
    hasUnits = spec.fields.some((f) => f.dim) ||
      spec.groups?.some((group) => group.fields.some((f) => f.dim));
  const reportSystem = hasUnits
    ? input.system === "US" ? "US customary units" : "Metric units"
    : id === "feet-and-inches" ? "US customary inputs"
    : result?.lines.some((line) => line.unit === "$") ? "USD" : "Units as shown";
  return (
    <div className="workspace calculator-workspace" id="calculator" tabIndex={-1}>
      <section className="panel">
        <div className="panel-head">
          <h2>
            <CalcIcon size={19} /> Project inputs
          </h2>
          {hasUnits && (
              <div className="segmented">
                {(["US", "Metric"] as const).map((s) => (
                  <button
                    key={s}
                    aria-pressed={s === input.system}
                    onClick={() => edit(convert(id, input, s))}
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
        </div>
        <div className="panel-body">
          <p className="measurement-note">{config.measure}</p>
          {error && (
            <button type="button" className="field-error" onClick={focusError}>
              {error}
            </button>
          )}
          <h3 className="input-heading">Basic inputs</h3>
          <div className="form-grid">
            {spec.fields
              .filter((f) => !config.advanced.includes(f.key))
              .map((f) =>
                field(f, input.values, (values) => edit({ ...input, values })),
              )}
          </div>
          {activeGroups(id, input.values).map((g) => (
            <div className="repeat" key={g.key}>
              {input.rows[g.key].map((row, i) => (
                <fieldset key={i}>
                  <legend>
                    {g.label} {i + 1}
                  </legend>
                  <div className="form-grid">
                    {g.fields.map((f) =>
                      field(
                        f,
                        row,
                        (next) =>
                          edit({
                            ...input,
                            rows: {
                              ...input.rows,
                              [g.key]: input.rows[g.key].map((r, j) =>
                                i === j ? next : r,
                              ),
                            },
                          }),
                        g.label + " " + (i + 1) + " · ",
                      ),
                    )}
                  </div>
                  <button
                    type="button"
                    className="text-btn"
                    onClick={() => removeRow(g.key, i)}
                  >
                    <Trash2 size={14} /> Remove {g.label.toLowerCase()}
                  </button>
                </fieldset>
              ))}
              <button
                type="button"
                className="btn small"
                onClick={() => {
                  const row = rowDefaults(g.fields);
                  if (input.system === "Metric") {
                    const tmp = defaults(id);
                    tmp.rows[g.key] = [row];
                    Object.assign(
                      row,
                      convert(id, tmp, "Metric").rows[g.key][0],
                    );
                  }
                  edit({
                    ...input,
                    rows: {
                      ...input.rows,
                      [g.key]: [...input.rows[g.key], row],
                    },
                  });
                }}
              >
                <Plus size={15} /> Add {g.label.toLowerCase()}
              </button>
            </div>
          ))}
          {config.advanced.some((key) => visible(id, key, input.values)) && (
            <details className="advanced-inputs">
              <summary>Advanced inputs and pricing</summary>
              <div className="form-grid">
                {spec.fields
                  .filter((f) => config.advanced.includes(f.key))
                  .map((f) =>
                    field(f, input.values, (values) =>
                      edit({ ...input, values }),
                    ),
                  )}
              </div>
            </details>
          )}
          {id === "labor-cost" && (
            <label>
              Materials carried into the next tool ($)
              <input
                type="number"
                step="any"
                min="0"
                value={carry}
                onChange={(e) => setCarry(e.target.value)}
              />
            </label>
          )}
          <button
            className="text-btn"
            onClick={() => {
              setInput(defaults(id));
              setCarry("0");
              setMessage("Inputs reset.");
            }}
          >
            <RotateCcw size={14} /> Reset inputs
          </button>
          {primary && (
            <a className="mobile-answer" href="#results">
              <span>{primary.label}<strong>{formatResult(primary)}</strong></span>
              <span>View results ↓</span>
            </a>
          )}
          {result && (
            <div className="calculator-figure">
              <CalculatorDrawing id={id} input={input} lines={result.lines} />
            </div>
          )}
        </div>
      </section>
      <aside className="panel result-panel" id="results" tabIndex={-1}>
        <div className="panel-head">
          <h2>Calculation results</h2>
          <a className="edit-inputs" href="#calculator">Edit inputs ↑</a>
        </div>
        <div className="panel-body">
          {error ? (
            <div className="error" role="alert">
              {error}
              <button type="button" className="text-btn" onClick={focusError}>Review inputs</button>
            </div>
          ) : (
            result && (
              <>
                <CalculatorReport
                  secondary={config.secondary}
                  data={{
                    title: tool.name,
                    slug: tool.slug,
                    scope: config.scope,
                    system: reportSystem,
                    inputs: inputRows,
                    result,
                  }}
                />
              </>
            )
          )}
          {result && estimable && (
            <div className="result-actions">
              <button
                className="btn primary"
                onClick={() => transfer("estimate-generator")}
              >
                <FilePlus2 size={17} />
                Add to estimate
              </button>
              <button
                className="btn"
                onClick={() => transfer("quotation-generator")}
              >
                Create a quotation
              </button>
              {id !== "markup" && (
                <button
                  className="text-btn"
                  onClick={() => transfer("markup-calculator")}
                >
                  Calculate project markup
                </button>
              )}
              {id === "flooring" && (
                <button
                  className="text-btn"
                  onClick={() => transfer("material-cost-calculator")}
                >
                  Review material costs
                </button>
              )}
              {id === "material-cost" && (
                <button
                  className="text-btn"
                  onClick={() => transfer("labor-cost-calculator")}
                >
                  Add labor costs
                </button>
              )}
            </div>
          )}
          <p role="status" className="hint">
            {message}
          </p>
        </div>
      </aside>
    </div>
  );
}
