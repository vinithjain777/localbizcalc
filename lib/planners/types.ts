export type PlannerMeta = {
  /** Slug ending in "-planner", "-optimizer", "-visualizer", etc.; page at /planners/<id>/. */
  id: string;
  name: string;
  keyword: string;
  description: string;
  snippet: string;
  related: string[];
};
