import type { PlannerMeta } from "./types";

export const planners: PlannerMeta[] = [];
export const plannerById: Record<string, PlannerMeta> = Object.fromEntries(
  planners.map((p) => [p.id, p]),
);
