import {
  Grid2X2,
  FilePlus2,
  LockKeyhole,
  Download,
  ScanLine,
  ClipboardList,
  Layers3,
  FileCheck2,
} from "lucide-react";
import { brand } from "@/lib/config";
import { metadata as makeMetadata } from "@/lib/seo";
import { tools, categories, activeCategories, popular } from "@/lib/registry";
import { HomePreview } from "@/components/home-preview";
import { HomeSearch } from "@/components/directory";
import { CardDrawing } from "@/components/illustrations";
import { FAQ, JsonData } from "@/components/shared";
import { ToolIcon } from "@/components/icons";
export const metadata = makeMetadata(
  "Free Contractor Calculators, Document Generators & Templates",
  "Calculate materials, price your projects and create professional estimates and invoices. Explore " +
    tools.length +
    " free browser-based contractor and business tools.",
  "/",
);
export default function Home() {
  return (
    <>
      <JsonData
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: brand.name,
          url: brand.origin,
        }}
      />
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <div className="hero-kicker">
              <span />
              Contractor & business toolkit
            </div>
            <h1>
              Free Tools to Run Your Business and <em>Price Your Projects</em>
            </h1>
            <p>
              Calculate materials, estimate project costs and create
              professional business documents. Free to use, with no registration
              required.
            </p>
            <div className="btn-row">
              <a className="btn primary" href="/tools/">
                <Grid2X2 size={17} />
                Explore Free Tools
              </a>
              <a className="btn" href="/estimate-generator/">
                <FilePlus2 size={17} />
                Create an Estimate
              </a>
            </div>
          </div>
          <HomePreview />
        </div>
      </section>
      <div className="wrap">
        <div className="search-strip">
          <HomeSearch />
          <div className="quick-links">
            <span>Quick access</span>
            <a href="/drywall-calculator/">Drywall</a>
            <a href="/markup-calculator/">Markup</a>
            <a href="/invoice-generator/">Invoice</a>
          </div>
        </div>
        <section className="popular-section">
          <div className="section-heading">
            <div>
              <h2>Most popular tools</h2>
              <p>A starting point for everyday estimating and pricing.</p>
            </div>
            <a className="view-link" href="/tools/">
              View all tools
            </a>
          </div>
          <div className="popular-grid">
            {popular.map((t, i) => (
              <a
                className={"popular-card tone-" + i}
                key={t.slug}
                href={t.path + "/"}
              >
                <div className="art-grid">
                  <CardDrawing type={t.icon} />
                </div>
                <div className="popular-body">
                  <span className="card-category">
                    <i />
                    {categories[t.category].short}
                  </span>
                  <h3>{t.name}</h3>
                  <p>{t.description}</p>
                </div>
              </a>
            ))}
          </div>
        </section>
        <section className="category-section">
          <div className="section-heading">
            <div>
              <h2>Browse by category</h2>
              <p>Choose the toolkit that fits the work in front of you.</p>
            </div>
          </div>
          <div className="category-grid">
            {Object.entries(activeCategories).map(([key, c]) => (
              <section className="category-card" key={key}>
                <div className="category-top">
                  <span className={"square-icon " + key}>
                    <ToolIcon name={key} />
                  </span>
                  <span>
                    {tools.filter((t) => t.category === key).length} tools
                  </span>
                </div>
                <h3>
                  <a href={"/" + key + "/"}>{c.name}</a>
                </h3>
                <p>{c.description}</p>
                <div className="category-links">
                  {tools
                    .filter((t) => t.category === key)
                    .slice(0, 3)
                    .map((t) => (
                      <a href={t.path + "/"} key={t.slug}>
                        {t.name}
                      </a>
                    ))}
                </div>
                <a className="view-link" href={"/" + key + "/"}>
                  Explore {c.short.toLowerCase()}
                </a>
              </section>
            ))}
          </div>
        </section>
        <section className="workflow">
          <div>
            <h2>From measurements to invoice</h2>
            <p>Review and edit your numbers at every step.</p>
          </div>
          <div className="workflow-links">
            {[
              [ScanLine, "Measure materials", "/flooring-calculator/"],
              [Layers3, "Price the project", "/project-cost-calculator/"],
              [ClipboardList, "Prepare an estimate", "/estimate-generator/"],
              [FileCheck2, "Create an invoice", "/invoice-generator/"],
            ].map(([Icon, n, p]) => {
              const I = Icon as typeof ScanLine;
              return (
                <a key={String(n)} href={String(p)}>
                  <I size={22} />
                  {String(n)}
                </a>
              );
            })}
          </div>
        </section>
        <section className="benefits">
          <div>
            <LockKeyhole />
            <h3>Private by design</h3>
            <p>Keep project details and saved drafts in your browser.</p>
          </div>
          <div>
            <Download />
            <h3>Ready to share</h3>
            <p>Download clean, itemized PDFs in A4 or US Letter.</p>
          </div>
          <div>
            <Grid2X2 />
            <h3>One connected toolkit</h3>
            <p>Carry a material cost into your estimate without retyping it.</p>
          </div>
        </section>
        <FAQ
          entries={[
            [
              "Do I need an account?",
              "All calculators, templates and PDF downloads are free to use without registration.",
            ],
            [
              "Can I use metric measurements?",
              "Construction calculators support US and metric measurements. Switch units while you work to convert your inputs.",
            ],
            [
              "Where are my documents saved?",
              "Use Save draft to keep a document in this browser on this device. Download a PDF to keep a separate copy.",
            ],
            [
              "Can I create an invoice from an estimate?",
              "Open the estimate and choose Convert to invoice. Review the new document number, payment terms and due date before downloading.",
            ],
          ]}
        />
      </div>
    </>
  );
}
