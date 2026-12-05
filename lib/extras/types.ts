import type { Group, Field, Spec } from "../calc-fields";
import type { Ctx, Diagram } from "../calc-ctx";
import type { Method } from "../method-type";

export type CalcGuide = {
  formula: string;
  example: string;
  steps: string[];
  limits: string;
  faq: [string, string][];
};
export type ExtraCalc = {
  /** Slug without the "-calculator" suffix. */
  id: string;
  name: string;
  /** Sub-category used to filter the directory. */
  group: string;
  category: "construction-calculators" | "business-calculators";
  keyword: string;
  description: string;
  /** Meta description. */
  snippet: string;
  /** Other calculator ids (without the suffix). */
  related: string[];
  spec: Spec;
  /** Help text for every input key, including grouped inputs. */
  help: Record<string, string>;
  settings: {
    advanced: string[];
    secondary: string;
    scope: string;
    measure: string;
    /** False for pure measurement tools that carry no material cost. */
    estimate?: boolean;
  };
  visible?: (key: string, d: Record<string, string>) => boolean;
  activeGroup?: (group: string, v: Record<string, string>) => boolean;
  compute: (c: Ctx) => void;
  diagram: (c: Ctx) => Diagram;
  guide: CalcGuide;
  method: Method;
};
export type { Group, Field };
