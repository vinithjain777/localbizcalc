"use client";
import type { ComponentType } from "react";

// Register a planner by importing its component and adding it to this map
// under the same id used in lib/planners.
const planners: Record<string, ComponentType> = {};

export function PlannerView({ id }: { id: string }) {
  const Planner = planners[id];
  return Planner ? (
    <section className="planner-block" id="planner">
      <Planner />
    </section>
  ) : null;
}
