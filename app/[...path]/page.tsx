import {
  CalculatorContents,
  CalculatorMethod,
} from "@/components/calculator-method";
import { notFound } from "next/navigation";
import { BookOpen } from "lucide-react";
import { tools, categories, activeCategories, findTool, type Category } from "@/lib/registry";
import { paths, isGuide, articlePath } from "@/lib/routes";
import { articles, guideSlugs } from "@/lib/articles";
import { brand } from "@/lib/config";
import { metadata } from "@/lib/seo";
import { calcGuides } from "@/lib/calc-guides";
import { docPresets } from "@/lib/doc-presets";
import { Directory } from "@/components/directory";
import { Calculator } from "@/components/calculator";
import { DocumentEditor } from "@/components/document-editor";
import { BusinessGenerator } from "@/components/business-generator";
import { generatorById } from "@/lib/business-generators";
import { ReferenceChart } from "@/components/reference-chart";
import { FormulaBody } from "@/components/formula-guide";
import { chartById } from "@/lib/charts";
import { formulaById } from "@/lib/formulas";
import { plannerById } from "@/lib/planners";
import { PlannerView } from "@/components/planners";
import { ToolIcon } from "@/components/icons";
import { Crumbs, FAQ, JsonData } from "@/components/shared";
import { DataActions, Ad } from "@/components/privacy";
import { RelatedLink } from "@/components/related";
import { industries, industryTools } from "@/lib/industries";
import { ToolCard } from "@/components/directory";
export const dynamicParams = false;
const toolWorkflows: Record<string, { title: string; description: string; slugs: string[] }[]> = {
  tools: [
    { title: "Estimate materials for a job", description: "Calculate quantities before you price the order. Use the whole bags, sheets or cans from your takeoff when entering supplier prices.", slugs: ["concrete-calculator", "plywood-calculator", "paint-calculator", "material-cost-calculator"] },
    { title: "Set a price and send an estimate", description: "Start with labor and overhead, then check the margin after materials and other direct costs. Use the approved quantities and prices in your client estimate.", slugs: ["hourly-rate-calculator", "gross-profit-calculator", "estimate-generator"] },
  ],
  electrical: [
    { title: "Estimate energy use and operating cost", description: "Use equipment wattage and operating hours to estimate the energy used. Apply the rate and billing period from your utility bill.", slugs: ["electricity-cost-calculator", "electrical-estimate-template"] },
    { title: "Check basic electrical calculations", description: "Use the watts-to-amps tool for a current estimate in the applicable power mode. Use the voltage divider tool for two resistors in a basic DC circuit. Equipment selection, protection and conductor sizing require a separate design.", slugs: ["watts-to-amps-calculator", "voltage-divider-calculator"] },
  ],
};
export function generateStaticParams() {
  return paths
    .filter((p) => p !== "/")
    .map((p) => ({ path: p.split("/").filter(Boolean) }));
}
type Props = { params: Promise<{ path: string[] }> };
function resolve(parts: string[]) {
  const path = "/" + parts.join("/"),
    key = parts.at(-1)!,
    tool = tools.find((t) => t.path === path),
    category = parts.length === 1 ? activeCategories[key as Category] : undefined,
    article = articlePath(key) === path ? articles[key] : undefined,
    industry = parts.length === 2 && parts[0] === "industries" ? industries[key] : undefined,
    industryIndex = path === "/industries";
  const title =
      (industry ? industry.name + " Tools" : industryIndex ? "Tools by Industry" : undefined) ||
      tool?.name ||
      category?.name ||
      article?.title ||
      (key === "tools" ? "All Tools" : "Resources"),
    description =
      industry?.description ||
      (industryIndex ? "Browse calculators, templates and reference resources for construction trades and small businesses." : undefined) ||
      tool?.description ||
      category?.description ||
      article?.intro ||
      (key === "tools"
        ? "Search all " +
          tools.length +
          " calculators, documents, templates, charts and formulas."
        : "Practical guides to measuring jobs, pricing work and preparing customer documents.");
  return { path, key, tool, category, article, industry, industryIndex, title, description };
}
export async function generateMetadata({ params }: Props) {
  const r = resolve((await params).path);
  return metadata(
    r.tool?.seoTitle || r.title,
    r.tool?.seoDescription || r.description,
    r.path + "/",
  );
}
export default async function Page({ params }: Props) {
  const parts = (await params).path,
    { path, key, tool, category, article, industry, industryIndex, title, description } = resolve(parts);
  if (!paths.includes(path + "/")) notFound();
  const parent: [string, string][] = tool
    ? [[categories[tool.category].name, "/" + tool.category + "/"]]
    : industry
      ? [["Tools by industry", "/industries/"]]
    : isGuide(key)
      ? [["Resources", "/resources/"]]
      : [];
  const guide = calcGuides[key],
    doc = docPresets[key],
    generator = generatorById[key],
    chart = chartById[key],
    formula = formulaById[key],
    planner = plannerById[key];
  const sidebarTools = tool
    ? [
        ...new Set([
          ...tool.related,
          ...(tool.category === "document-generators" && !generator
            ? ["construction-estimate-template", "change-order-template"]
            : []),
        ]),
      ].flatMap((s) => findTool(s) ?? [])
    : [];
  return (
    <div className="wrap inner-page">
      <Crumbs items={[...parent, [title, path + "/"]]} />
      <header className="page-title">
        {(tool || category) && (
          <span className="square-icon">
            <ToolIcon name={tool?.icon || key} size={23} />
          </span>
        )}
        <h1>{title}</h1>
        <p>{doc?.intro || description}</p>
      </header>
      {industryIndex && (
        <section className="tool-grid" aria-label="Industries">
          {Object.entries(industries).map(([slug, item]) => (
            <a key={slug} className="tool-card" href={"/industries/" + slug + "/"}>
              <div><h2>{item.name}</h2><p>{item.description}</p></div>
            </a>
          ))}
        </section>
      )}
      {industry && (
        <section aria-label={industry.name + " resources"}>
          <h2>Calculators, documents and references</h2>
          <p>{industry.description} Review each tool's assumptions and use measurements and prices from your project.</p>
          <div className="tool-grid">{industryTools(industry).map((item) => <ToolCard key={item.slug} tool={item} />)}</div>
        </section>
      )}
      {(category || key === "tools") && (
        <>
          <Directory category={category ? key : undefined} />
          <section className="more-links">
            <h2>Explore the toolkit</h2>
            <div className="btn-row">
              {Object.entries(activeCategories)
                .filter(([s]) => s !== key)
                .map(([s, c]) => (
                  <a key={s} className="btn small" href={"/" + s + "/"}>
                    {c.name}
                  </a>
                ))}
            </div>
          </section>
        </>
      )}
      {(industry || key === "tools") && toolWorkflows[key]?.map((workflow) => (
        <section className="more-links" key={workflow.title}>
          <h2>{workflow.title}</h2>
          <p>{workflow.description}</p>
          <ul>
            {workflow.slugs.map((slug) => {
              const item = findTool(slug)!;
              return <li key={slug}><a href={item.path + "/"}>{item.name}</a></li>;
            })}
          </ul>
        </section>
      ))}
      {key === "resources" && (
        <div className="tool-grid">
          {guideSlugs.map((s) => (
            <a key={s} className="tool-card" href={articlePath(s) + "/"}>
              <span className="square-icon">
                <BookOpen size={20} />
              </span>
              <div>
                <h2>{articles[s].title}</h2>
                <p>{articles[s].intro}</p>
              </div>
            </a>
          ))}
        </div>
      )}
      {article && (
        <article className="prose">
          {article.sections.map((s) => (
            <section key={s.heading}>
              <h2>{s.heading}</h2>
              <p>{s.body}</p>
            </section>
          ))}
          {key === "privacy-policy" && <DataActions />}
          <h2>Related pages</h2>
          <div className="btn-row">
            {article.related.map((url) => {
              const k = url.split("/").filter(Boolean).at(-1)!;
              return (
                <a
                  className="btn small"
                  key={url}
                  href={url.replace(/\/?$/, "/")}
                >
                  {findTool(k)?.name ||
                    articles[k]?.title ||
                    categories[k as Category]?.name ||
                    k.replaceAll("-", " ")}
                </a>
              );
            })}
          </div>
        </article>
      )}
      {tool && (
        <>
          <JsonData
            data={{
              "@context": "https://schema.org",
              "@type": chart || formula ? "WebPage" : "WebApplication",
              name: tool.name,
              url: brand.origin + tool.path + "/",
              ...(chart || formula
                ? {}
                : {
                    applicationCategory: "BusinessApplication",
                    operatingSystem: "Any with a web browser",
                    offers: {
                      "@type": "Offer",
                      price: "0",
                      priceCurrency: "USD",
                    },
                  }),
              description: tool.description,
            }}
          />
          {guide ? (
            <>
              <CalculatorContents />
              <Calculator tool={tool} />
            </>
          ) : chart ? (
            <>
              <section className="scope-box" aria-label="Scope of this chart">
                <h2>Scope and limits</h2>
                <dl>
                  <dt>Region</dt>
                  <dd>{chart.scope.region}</dd>
                  <dt>Standard</dt>
                  <dd>{chart.scope.standard}</dd>
                  <dt>Edition</dt>
                  <dd>{chart.scope.edition}</dd>
                  <dt>Limits</dt>
                  <dd>{chart.scope.limits}</dd>
                </dl>
              </section>
              <ReferenceChart chart={chart} />
            </>
          ) : planner ? (
            <PlannerView id={key} />
          ) : generator ? (
            <BusinessGenerator slug={key} key={key} />
          ) : formula ? null : (
            <DocumentEditor slug={key} preset={doc} />
          )}
          <Ad place="result" />
          <div className="article-layout">
            <article className="prose">
              {guide ? (
                <CalculatorMethod slug={key} />
              ) : chart ? (
                <>
                  <p>{chart.intro}</p>
                  <h2>How to use this chart</h2>
                  <ol>
                    {chart.howTo.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ol>
                  <h2 id="sources">References</h2>
                  <ul className="calc-sources">
                    {chart.sources.map((s) => (
                      <li key={s.url}>
                        <a href={s.url}>{s.title}</a>
                      </li>
                    ))}
                  </ul>
                </>
              ) : formula ? (
                <>
                  <p>{formula.intro}</p>
                  <FormulaBody f={formula} />
                </>
              ) : planner ? (
                <p>{planner.description}</p>
                ) : generator ? (
                  <>
                    <h2>How to use the {generator.name}</h2>
                    <ol>{generator.steps.map(s=><li key={s}>{s}</li>)}</ol>
                    <h2>Example</h2>
                    <p>{generator.example}</p>
                    <h2>References</h2>
                    <ul>{generator.sources.map(s=><li key={s.url}><a href={s.url}>{s.title}</a></li>)}</ul>
                  </>
              ) : (
                <>
                  <h2>How to create your {doc.title.toLowerCase()}</h2>
                  <ol>
                    {doc.steps.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ol>
                  <h2>Example use case</h2>
                  <p>{doc.example}</p>
                  <h2>Who uses this document?</h2>
                  <p>{doc.audience}</p>
                </>
              )}
              {!guide && <Ad place="article" />}
              <div id="questions">
                <FAQ
                  entries={
                    (guide || chart || formula || generator || doc || { faq: [] }).faq
                  }
                />
              </div>
            </article>
            <aside className="related-panel" id="related">
              <h2>Related tools</h2>
              {sidebarTools.map((t) => (
                <RelatedLink
                  key={t.slug}
                  name={t.name}
                  path={t.path + "/"}
                  slug={t.slug}
                />
              ))}
              <a className="view-link" href={"/" + tool.category + "/"}>
                Browse {categories[tool.category].short.toLowerCase()}
              </a>
              {Object.entries(industries)
                .filter(([, item]) => item.slugs.includes(tool.slug))
                .slice(0, 3)
                .map(([slug, item]) => (
                  <a className="view-link" key={slug} href={`/industries/${slug}/`}>
                    {item.name} tools
                  </a>
                ))}
              {["flooring", "square-footage", "baseboard", "drywall", "paint", "tile", "countertop"].includes(key.replace(/-calculator$/, "")) && (
                <a className="view-link" href="/resources/measuring-materials/">
                  How to measure a room and list materials
                </a>
              )}
              {["estimate-generator", "invoice-generator", "work-estimate-template", "plumbing-invoice-template", "job-costing-calculator"].includes(tool.slug) && (
                <a className="view-link" href="/resources/estimate-to-invoice/">
                  Turn an approved estimate into an invoice
                </a>
              )}
              <Ad place="sidebar" />
            </aside>
          </div>
        </>
      )}
    </div>
  );
}
