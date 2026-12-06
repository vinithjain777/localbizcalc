import { ChevronRight, Plus } from "lucide-react";
import { categories, activeCategories, tools } from "@/lib/registry";
import { brand } from "@/lib/config";
import { Mark } from "./mark";
import { Ad } from "./privacy";
export function Crumbs({ items }: { items: [string, string][] }) {
  const list: [string, string][] = [["Home", "/"], ...items];
  return (
    <>
      <nav className="crumbs" aria-label="Breadcrumb">
        {list.map(([n, p], i) => (
          <span key={p}>
            {i > 0 && <ChevronRight size={13} />}{" "}
            {i === list.length - 1 ? (
              <span aria-current="page">{n}</span>
            ) : (
              <a href={p}>{n}</a>
            )}
          </span>
        ))}
      </nav>
      <JsonData
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: list.map(([name, url], i) => ({
            "@type": "ListItem",
            position: i + 1,
            name,
            item: brand.origin + url,
          })),
        }}
      />
    </>
  );
}
export function JsonData({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replaceAll("<", "\\u003c"),
      }}
    />
  );
}
export function FAQ({ entries }: { entries: [string, string][] }) {
  return (
    <section className="faq">
      <h2>Frequently asked questions</h2>
      {entries.map(([q, a]) => (
        <details key={q}>
          <summary>
            {q}
            <Plus size={17} />
          </summary>
          <p>{a}</p>
        </details>
      ))}
    </section>
  );
}
export function Footer() {
  return (
    <>
      <Ad place="footer" />
      <footer>
        <div className="wrap footer-grid">
          <div>
            <a href="/" aria-label={brand.name + " home"}>
              <Mark />
            </a>
            <p>
              Free tools for the jobsite
              <br />
              and the back office.
            </p>
          </div>
          {Object.entries(activeCategories).map(([k, c]) => (
            <div key={k}>
              <a className="footer-title" href={"/" + k + "/"}>
                {c.short}
              </a>
              {tools
                .filter((t) => t.category === k)
                .slice(0, 3)
                .map((t) => (
                  <a key={t.slug} href={t.path + "/"}>
                    {t.name}
                  </a>
                ))}
            </div>
          ))}
        </div>
        <div className="wrap footer-bottom">
          <span>
            © {new Date().getFullYear()} {brand.name}
          </span>
          <div>
            {[
              ["About", "about"],
              ["Industries", "industries"],
              ["Contact", "contact"],
              ["Privacy", "privacy-policy"],
              ["Terms", "terms-of-use"],
              ["Disclaimer", "disclaimer"],
              ["Methodology", "calculation-methodology"],
              ["Editorial", "editorial-policy"],
              ["Corrections", "correction-policy"],
              ["Affiliates", "affiliate-disclosure"],
            ].map(([n, s]) => (
              <a key={s} href={"/" + s + "/"}>
                {n}
              </a>
            ))}
          </div>
        </div>
      </footer>
    </>
  );
}
