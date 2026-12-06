import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
const root = path.resolve("out");
function walk(dir) {
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((e) =>
      e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)],
    );
}
const sitemap = fs.readFileSync(path.join(root, "sitemap.xml"), "utf8"),
  urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (m) => new URL(m[1]),
  );
const pages = walk(root).filter(
  (f) =>
    path.basename(f) === "index.html" &&
    !f.includes(path.sep + "404" + path.sep) &&
    !f.includes(path.sep + "_not-found" + path.sep),
);
assert.equal(urls.length, pages.length, "sitemap must list every exported page");
assert.ok(urls.length >= 52);
assert.equal(new Set(urls.map((url) => url.href)).size, urls.length, "duplicate sitemap URL");
assert.ok(!urls.some((url) => url.pathname === "/contact/"), "removed contact page must not be in the sitemap");
const productionOrigin = urls[0]?.origin;
assert.equal(productionOrigin, "https://localbizcalc.com", "use the purchased domain for production URLs");
assert.ok(productionOrigin?.startsWith("https://"), "sitemap needs an HTTPS production origin");
assert.ok(!/localhost|127\.0\.0\.1|0\.0\.0\.0/i.test(productionOrigin), "sitemap must not use a local development host");
assert.ok(urls.every((url) => url.origin === productionOrigin), "mixed sitemap origins");
const robots = fs.readFileSync(path.join(root, "robots.txt"), "utf8");
assert.ok(robots.includes(`Sitemap: ${productionOrigin}/sitemap.xml`), "robots.txt must reference the production sitemap");
const titles = new Set(),
  descriptions = new Set(),
  canonicals = new Set();
let links = 0;
for (const url of urls) {
  const file = path.join(root, url.pathname, "index.html"),
    html = fs.readFileSync(file, "utf8");
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, url.href);
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1],
    desc = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
  assert.ok(title && desc, url.href);
  assert.ok(title.includes("LocalBizCalc"), "page title must use the new brand " + url.href);
  assert.ok(!html.includes("tradekit-fieldwork-tools.beamymound32.chatgpt.site"), "old hosting URL remains in " + url.href);
  assert.ok(!/<meta[^>]+name="robots"[^>]+noindex/i.test(html), "non-indexable sitemap page " + url.href);
  assert.ok(
    !titles.has(title) && !descriptions.has(desc),
    "duplicate metadata " + url,
  );
  titles.add(title);
  descriptions.add(desc);
  assert.ok(html.includes('rel="canonical" href="' + url.href + '"'), url.href);
  assert.ok(html.includes('property="og:image"'), url.href);
  canonicals.add(url.pathname);
  if (url.pathname.endsWith("-calculator/")) {
    for (const id of [
      "calculator",
      "results",
      "how-to",
      "method",
      "variables",
      "example",
      "reference-table",
      "interpretation",
      "mistakes",
      "limits",
      "sources",
      "questions",
      "related",
    ]) {
      assert.ok(
        html.includes('id="' + id + '"') && html.includes('href="#' + id + '"'),
        url.pathname + " missing linked guide section " + id,
      );
    }
    assert.ok(
      html.includes("<math") &&
        html.includes("<figure") &&
        html.includes("PDF report"),
      url.pathname + " missing rendered methodology or controls",
    );
  }
  if (url.pathname.endsWith("-chart/"))
    assert.ok(html.includes("<table") && html.includes("Scope and limits") && html.includes('id="related"'), "chart content missing " + url.href);
  if (url.pathname.endsWith("-formula/"))
    assert.ok(html.includes("<math") && html.includes('id="variables"') && html.includes('id="example"') && html.includes('id="related"'), "formula content missing " + url.href);
  for (const [, href] of html.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)) {
    if (!href.startsWith("/")) continue;
    const target = new URL(href, url).pathname;
    assert.ok(
      fs.existsSync(path.join(root, target, "index.html")) ||
        fs.existsSync(path.join(root, target)),
      "broken: " + url + " -> " + href,
    );
    links++;
  }
}
assert.equal(canonicals.size, urls.length);
assert.ok(walk(root).some((s) => s.endsWith("404.html")));
assert.ok(fs.statSync(path.join(root, "social.png")).size > 1024);
assert.ok(fs.statSync(path.join(root, "fonts", "document.ttf")).size > 10000);
console.log(
  urls.length +
    " canonical pages, metadata, social image, PDF font, 404 and " +
    links +
    " internal links verified.",
);
