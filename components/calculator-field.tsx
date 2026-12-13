"use client";
import { useId, useState } from "react";
import { CircleHelp } from "lucide-react";
import { unit, type Field, type System } from "@/lib/calculators";
import { guidance } from "@/lib/calculator-settings";
import { fieldBounds } from "@/lib/calc-fields";
export function CalculatorField({
  tool,
  field,
  raw,
  system,
  update,
  error,
}: {
  tool: string;
  field: Field;
  raw: string;
  system: System;
  update: (value: string) => void;
  error?: string;
}) {
  const id = useId(),
    [help, setHelp] = useState(false),
    [editing, setEditing] = useState(false),
    u = unit(field, system),
    label = field.label + (u ? " (" + u + ")" : ""),
    tip = guidance(tool, field);
  const { min, max } = fieldBounds(field, system);
  const display =
    !editing && field.dim && raw.trim() && Number.isFinite(+raw)
      ? String(Number(Number(raw).toPrecision(7)))
      : raw;
  return (
    <div className="calc-field">
      <div className="field-label">
        <label htmlFor={id}>{label}</label>
        <button
          type="button"
          aria-label={"Help for " + label}
          aria-expanded={help}
          aria-controls={id + "-help"}
          title={tip}
          onClick={() => setHelp(!help)}
        >
          <CircleHelp size={15} />
        </button>
      </div>
      {field.choices ? (
        <select
          id={id}
          value={raw}
          aria-invalid={error ? true : undefined}
          aria-describedby={
            [help ? id + "-help" : "", error ? id + "-error" : ""]
              .filter(Boolean)
              .join(" ") || undefined
          }
          onChange={(e) => update(e.target.value)}
        >
          {field.choices.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      ) : (
        <input
          id={id}
          type={field.text ? "text" : "number"}
          value={display}
          min={field.text ? undefined : min}
          max={field.text ? undefined : max}
          step={field.integer ? 1 : "any"}
          maxLength={300}
          onFocus={() => setEditing(true)}
          onBlur={() => setEditing(false)}
          aria-invalid={error ? true : undefined}
          aria-describedby={
            [help ? id + "-help" : "", error ? id + "-error" : ""]
              .filter(Boolean)
              .join(" ") || undefined
          }
          onChange={(e) => update(e.target.value)}
        />
      )}
      <small hidden={!help} id={id + "-help"}>
        {tip}
      </small>
      {error && (
        <small className="field-error" id={id + "-error"}>
          {error}
        </small>
      )}
    </div>
  );
}
