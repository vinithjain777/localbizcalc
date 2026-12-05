import type { FormulaGuide } from "@/lib/formulas/types";
import { findTool } from "@/lib/registry";
import { MathFormula } from "./math";

export function FormulaBody({ f }: { f: FormulaGuide }) {
  const calc = f.related.map((s) => findTool(s)).find((t) => t);
  return (
    <>
      {calc && (
        <p className="scope-note">
          Try it with numbers: <a href={calc.path + "/"}>{calc.name}</a>.
        </p>
      )}
      <h2 id="equations">The formula</h2>
      <div className="equations">
        {f.equations.map(([label, tex]) => (
          <div key={label}>
            <strong>{label}</strong>
            <div className="math-scroll">
              <MathFormula tex={tex} />
            </div>
          </div>
        ))}
      </div>
      <h2 id="variables">Variables and units</h2>
      <dl className="variables">
        {f.variables.map(([symbol, meaning, unit]) => (
          <div key={symbol}>
            <dt>
              <MathFormula tex={symbol} />
            </dt>
            <dd>
              {meaning}
              {unit && <small> · {unit}</small>}
            </dd>
          </div>
        ))}
      </dl>
      <h2 id="example">Worked example</h2>
      <p className="worked-example">{f.example}</p>
      <h2 id="applications">Where it is used</h2>
      <ul>
        {f.applications.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
      <h2 id="mistakes">Common mistakes</h2>
      <ul>
        {f.mistakes.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
      <h2 id="sources">References</h2>
      <ul className="calc-sources">
        {f.sources.map((s) => (
          <li key={s.url}>
            <a href={s.url}>{s.title}</a>
          </li>
        ))}
      </ul>
    </>
  );
}
