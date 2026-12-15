"use client";
import { useState } from "react";
import { RoomDrawing } from "./illustrations";
import { PanelsTopLeft, SlidersHorizontal } from "lucide-react";
import { calculate, defaults } from "@/lib/calculators";
export function HomePreview() {
  const [size, setSize] = useState("16,12"),
    [length, width] = size.split(",").map(Number);
  const input = defaults("drywall");
  Object.assign(input.values, {
    length: String(length),
    width: String(width),
    ceiling: "No",
  });
  const sheets = calculate("drywall", input).lines.find(
    (r) => r.label === "Drywall sheets",
  )!.value;
  return (
    <section
      className="workbench"
      aria-label="Interactive drywall calculator preview"
    >
      <div className="blueprint">
        <header>
          <span>
            <span className="live-dot" /> Live calculator
          </span>
          <span className="plan-label">ROOM PLAN / ISO</span>
        </header>
        <RoomDrawing length={length} width={width} />
        <span className="drawing-cross">+</span>
      </div>
      <div className="workbench-bottom">
        <div className="preview-title">
          <span className="square-icon">
            <PanelsTopLeft size={18} />
          </span>
          <div>
            <a className="preview-link" href="/drywall-calculator/">
              <strong>
                Drywall calculator<span aria-hidden="true"> ↗</span>
              </strong>
            </a>
            <label className="room-select">
              <select
                aria-label="Preview room dimensions"
                value={size}
                onChange={(e) => setSize(e.target.value)}
              >
                <option value="16,12">16 × 12 ft room</option>
                <option value="20,16">20 × 16 ft room</option>
                <option value="12,10">12 × 10 ft room</option>
              </select>
              <SlidersHorizontal size={13} />
            </label>
          </div>
        </div>
        <div className="preview-number" aria-live="polite">
          <b>{sheets}</b>
          <span>sheets needed</span>
        </div>
      </div>
    </section>
  );
}
