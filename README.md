# LocalBizCalc

LocalBizCalc is a static-exported Next.js application for construction takeoffs, business pricing and customer documents. The tool library includes calculators, editable documents, templates, reference charts and formula guides. Project inputs, uploaded logos, document drafts and PDFs stay on the device. The application has no account system, database, payment processor or AI integration.

## Run locally

Use Node.js 22.12 or later with npm. Run commands from this directory.

```sh
npm ci
npm run dev
```

Open `http://localhost:3000`. The development server reloads source changes. On Windows, `npm.cmd` can be used where PowerShell restricts npm scripts.

## Production build and deployment

```sh
npm run build
node tests/export.mjs
npm start
```

The build type-checks the application and generates `out/`. The start command serves that export on port 3000. Publish the **contents of out** at the domain root on a static host that permits your intended commercial use. Preserve directory index handling, the `_next/` assets, fonts, social image, sitemap and robots file. Configure missing routes to return `404.html` with HTTP 404. An SPA fallback to the homepage would give incorrect status codes and metadata. No server functions or runtime credentials are required.

For the current Hostinger **Advanced → Git** connection, `main` includes a copy of the built export at the repository root, so deploying that branch into `public_html` serves `index.html` directly. After changing source, run the build and copy the **contents** of `out/` to the repository root before pushing `main` again. The separate `hostinger-static` branch contains only the built files and is preferable when configuring a fresh Git deployment. Hostinger's Node.js web app flow is another option: use `main`, `npm ci && npm run build`, and `out` as the static output directory when that flow offers build settings. For a manual upload, upload the **contents** of `out/` to `public_html`.

## Included tools

| Group | Tools |
| --- | --- |
| Construction and measurement | Drywall, fence, tile, flooring, decking, concrete, roofing, paint, carpet, material cost, plus 35 more: gravel, sand, topsoil, mulch, river rock, landscape rock, asphalt, concrete slab, cement, concrete block, paver, sod, plywood, siding, stud, insulation, baseboard, gutter, wallpaper, square footage, cubic feet, cubic yards, linear feet, feet and inches, board foot, pool volume, roof pitch, pipe volume, and angle, length, mass, pressure, speed, flow rate and temperature conversion |
| Business | Markup, profit margin, labor cost, hourly rate, freelance rate, project cost, cost per square foot, discount, sales tax, commission, deposit, gross profit, break even, revenue, net profit, payback period and ROI |
| Documents | Estimate, quotation, invoice, receipt, proposal, purchase order, change order, work order, scope of work, price list |
| Editable templates | Construction, roofing, landscaping, HVAC, painting, cleaning, plumbing, handyman and flooring estimates, plus change orders and ten more trade estimate presets for carpentry, concrete, decking, drywall, electrical, fencing, masonry, pressure washing, siding and tile |
| Reference charts | Ten unit and measurement conversion tables, including foot, inch, area, volume, mass, pressure, angle, fractions and temperature |
| Formula guides | Twenty business and construction formulas linked to the corresponding calculators |

The directory and category pages, three resource guides, nine informational pages and the homepage bring the sitemap to 158 canonical routes. The custom 404 is excluded. Progress against the 500-tool roadmap is tracked in `ROADMAP-PROGRESS.md`.

## Working with projects

- Change the unit system in a construction calculator to convert existing measurements and dimension-dependent prices. Counts and percentages keep their meanings. Material-cost line items accept a user-defined unit.
- Results update as inputs change. Flooring can pass its material subtotal to the material cost calculator. From there, add crew labor costs, review the carried material amount, apply markup and create an estimate.
- Results and document conversions use one-time, same-tab session storage. Transferred amounts from calculators are USD. A compatible saved estimate can receive an additional item. If a saved document uses another currency, the new editable document starts in USD. The saved draft changes only when the user chooses **Save draft**.
- Each generator and template has a separate saved draft. Save before leaving if you want to return. **Reset editor** restores the example, **Delete saved draft** removes the saved copy, and the Privacy Policy has a site-wide draft deletion control. Clearing site storage also removes drafts.
- Change the example details, quantities, prices, dates and tax rate before issuing a document. The PDF uses the entered currency. No currency conversion or tax-rate lookup takes place. Change orders support signed adjustments. The price list presents individual unit prices.
- Document totals round each line to two decimals, subtract the percentage discount, then apply tax to the discounted subtotal. Invoice payments reduce the balance due. Numbers and dates are editable and document numbering is assigned by the user.
- Download A4 or US Letter PDFs in Studio or Classic style. PDFs contain selectable text, a locally served font, paginated tables and an optional logo. Browser print styles also isolate the document preview. Use the PDF download for precise paper sizing.
- Logos must be decodable PNG or JPEG images up to 1 MB and 16 megapixels. Accepted images are rasterized locally and scaled to a maximum dimension of 800 pixels.

## Source map

| Location | Responsibility |
| --- | --- |
| `app/` | App Router pages, static route generation, sitemap, robots, social image, typography and design tokens |
| `lib/registry.ts`, `lib/routes.ts` | Tool names, canonical paths, icons, keywords, SEO text, categories and related tools |
| `lib/calculators.ts`, `lib/calc-guides.ts` | Input definitions, unit conversion, pure calculation functions, validation, worked examples and limitations for the original 16 calculators |
| `lib/calc-fields.ts`, `lib/calc-ctx.ts`, `lib/extras/` | Newer calculators. Each is one self-contained `ExtraCalc` (inputs, calculation, help text, guide, formulas, diagram). Calculation runs in US units and is converted for display, so US and metric always agree. Add a calculator by exporting an `ExtraCalc` and listing it in `lib/extras/index.ts` |
| `lib/documents.ts`, `lib/doc-presets.ts` | Document schema, per-document fields, industry examples and totals |
| `components/document-editor.tsx`, `lib/pdf.ts` | Editor, live preview and on-demand PDF generation |
| `lib/storage.ts` | Validated local drafts and same-tab transfers. This is the boundary for a future persistence adapter. |
| `lib/articles.ts` | Resource, legal and informational content |
| `lib/config.ts`, `lib/events.ts`, `components/privacy.tsx` | Branding, optional integrations, preferences, ad placements and affiliate-link component |

Add a calculator by registering its slug, fields, calculation branch and guide. Add a document by registering its slug and preset. Shared directory, navigation, category listings, SEO and sitemap generation use the registry.

## Verification

```sh
npm test
npm run build
node tests/export.mjs
```

To run browser and Lighthouse checks, start the static export in one terminal.

```sh
npm run test:serve
```

In another terminal run the following commands.

```sh
npm run test:browser
node tests/lighthouse.mjs
```

Browser tests use an installed Chromium, Chrome or Edge executable. Set `CHROME_PATH` for a nonstandard installation and `TEST_URL` to change the server origin. Test fixtures contain synthetic information. Screenshots, accessibility findings and Lighthouse reports are written under ignored `.qa/`.

The suites exercise all 16 calculation engines, every generator and template, unit conversions, undefined margins, gate positioning, draft persistence and deletion, invalid storage, the connected estimating workflow, real PDF downloads, logo embedding, US Letter pagination, mobile views and automated accessibility rules. Export checks inspect every sitemap page, H1, metadata, canonical URL and internal link. Lighthouse runs the mobile preset on the homepage, drywall calculator and estimate generator. Lab results depend on the browser, host and machine. Field Core Web Vitals require production traffic.

### Recorded verification

The final static export passed all 316 engine, calculator and preset tests. The export checker verified 158 canonical pages and 7,572 internal link occurrences. Browser tests exercise the tools and templates, the complete flooring-to-invoice transfer, saved drafts, logo uploads, item reordering and multi-page PDF downloads. Desktop and mobile views are checked with axe.

| Final local mobile Lighthouse run | Performance | Accessibility | Best practices | SEO |
| --- | ---: | ---: | ---: | ---: |
| Homepage | 88 | 100 | 100 | 100 |
| Drywall calculator | 89 | 100 | 100 | 100 |
| Estimate generator | 88 | 100 | 100 | 100 |

The previous run measured 91, 92 and 91 for performance on the same three routes. The final homepage run measured 1.1 seconds for largest contentful paint, zero layout shift and 480 milliseconds of total blocking time. Recheck the final domain on the actual host before using these figures for launch decisions.

## Configuration before public launch

Copy `.env.example` to `.env.local` and edit the values. Variables prefixed by `NEXT_PUBLIC_` are public, build-time settings. Keep secrets outside these variables and this repository.

- [ ] Set the final brand, canonical HTTPS origin, accent color and monitored contact email. Optionally place a logo under `public/` and configure its root-relative URL. The remaining palette is defined in `app/globals.css`. Replace the favicon if changing the identity.
- [ ] Configure domain ownership, DNS, HTTPS, the hosting plan and 404 routing. Verify the public audience when ready to launch.
- [ ] Have the site operator review legal drafts, privacy disclosures, commercial terms and jurisdiction-specific requirements. Replace the review labels with approved text.
- [ ] Confirm calculator assumptions, illustrative rates and document wording for the intended audience. Replace placeholder business identity before sharing individual documents.
- [ ] Microsoft Clarity uses the configured public project ID and loads after the visitor allows usage analytics. Set `NEXT_PUBLIC_CLARITY_ID=` for builds without Clarity. For optional Google measurement, GTM takes precedence over GA4. Configure Google analytics to disable automatic form collection, enhanced measurement of searches, URL query collection, user-provided data and remarketing. Only pass the named event and registered tool slug. Never configure tags to read form values, local storage or document text.
- [ ] The built-in opt-in gate keeps third-party scripts unloaded until a choice is made. Review consent requirements for each launch market and install any publisher-required certified consent platform before enabling ads. Preferences can be changed on the Privacy Policy page.
- [ ] For approved advertising, configure a real publisher ID and the desired slot IDs. Informational, below-results, desktop-sidebar and above-footer placements reserve space when enabled. Confirm separation from controls and validate the publisher’s required site ownership files.
- [ ] Add affiliate destinations only after commercial arrangements are confirmed. Use the affiliate-link component and review the disclosure. No affiliate links are configured initially.
- [ ] Rebuild, run all checks, inspect representative PDFs and run mobile Lighthouse against the deployed domain. Verify sitemap and canonical origins, then submit the sitemap through your search console account.

### Analytics events

The event allowlist includes `tool_viewed`, `calculation_started`, `calculation_completed`, `result_transferred`, `document_started`, `document_created`, `pdf_downloaded`, `chart_downloaded`, `template_selected`, `related_tool_clicked` and `tool_search_used`. The application payload contains the tool identifier only. Search text, prices, measurements, names, emails, addresses, document numbers and file contents are excluded.

Self-hosted Inter and the Geist font used in PDF downloads are distributed under the SIL Open Font License. The font notices are included in `public/FONT-LICENSES.txt`.

