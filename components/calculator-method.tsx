import katex from "katex";
import { calcGuides } from "@/lib/calc-guides";
import { constructionMethods } from "@/lib/construction-methods";
import { businessMethods } from "@/lib/business-methods";
import { extraById } from "@/lib/extras";
import { Ad } from "./privacy";
function MathFormula({ tex }: { tex: string }) {
  return (
    <span
      dangerouslySetInnerHTML={{
        __html: katex.renderToString(tex, {
          output: "mathml",
          throwOnError: true,
          trust: false,
        }),
      }}
    />
  );
}
const contents = [
  ["calculator", "Inputs"],
  ["results", "Results"],
  ["how-to", "Instructions"],
  ["method", "Formulas"],
  ["variables", "Variables"],
  ["example", "Worked example"],
  ["reference-table", "Reference table"],
  ["interpretation", "Reading results"],
  ["mistakes", "Common mistakes"],
  ["limits", "Limitations"],
  ["sources", "Sources"],
  ["questions", "FAQ"],
  ["related", "Related tools"],
];
export function CalculatorContents() {
  return (
    <nav className="calc-contents" aria-label="On this page">
      <strong>On this page</strong>
      <div>
        {contents.map(([id, name]) => (
          <a key={id} href={"#" + id}>
            {name}
          </a>
        ))}
      </div>
    </nav>
  );
}
export function CalculatorMethod({ slug }: { slug: string }) {
  const id = slug.replace(/-calculator$/, ""),
    m =
      constructionMethods[id] || businessMethods[id] || extraById[id]?.method,
    g = calcGuides[slug];
  return (
    <>
      <h2 id="how-to">How to use this calculator</h2>
      <ol>
        {g.steps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <h2 id="method">Formulas and measurement method</h2>
      <p>{g.formula}</p>
      <div className="equations">
        {m.equations.map(([label, tex]) => (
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
        {m.variables.map(([symbol, meaning]) => (
          <div key={symbol}>
            <dt>
              <MathFormula tex={symbol} />
            </dt>
            <dd>{meaning}</dd>
          </div>
        ))}
      </dl>
      <h2 id="example">Worked example</h2>
      <p className="worked-example">{g.example}</p>
      <h2 id="reference-table">{m.referenceTitle}</h2>
      <table className="report-table method-table">
        <thead>
          <tr>
            {m.referenceHeaders.map((h) => (
              <th key={h} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {m.referenceRows.map(([k, v]) => (
            <tr key={k}>
              <th scope="row">{k}</th>
              <td>{v}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Ad place="article" />
      <h2 id="interpretation">How to interpret the results</h2>
      <p>{m.interpretation}</p>
      <h2 id="mistakes">Common calculation mistakes</h2>
      <ul>
        {m.mistakes.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
      <h2 id="limits">Assumptions and limitations</h2>
      <p>{g.limits}</p>
      <h2 id="sources">References</h2>
      <ul className="calc-sources">
        {m.sources.map((s) => (
          <li key={s.url}>
            <a href={s.url}>{s.title}</a>
          </li>
        ))}
      </ul>
    </>
  );
}
