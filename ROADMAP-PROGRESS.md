# LocalBizCalc roadmap progress

Compared with the user-provided `TradeKit-500-tool-roadmap.csv` by matching proposed URL slugs with the registry. "Implemented" means a route exists in the local production export and passes project checks; deployment status is separate. Candidate rows are not published automatically.

| Resource | Implemented | Roadmap rows |
| --- | ---: | ---: |
| Calculator | 93 | 300 |
| Document generator | 20 | 20 |
| Chart | 17 | 80 |
| Formula guide | 24 | 50 |
| Template | 26 | 50 |

The export has 183 tools and 217 canonical pages, including 13 industry directories and their index. Labor burden, service pricing and commercial cleaning bid were explicitly requested separately and are not roadmap rows. Of the 320 roadmap rows without their own slug, 20 are covered by existing pages as described below. The other 300 candidates remain under implementation or review and have no sitemap entry.

The supplied CSV records positive estimated monthly search volume for 92 unpublished rows. Twenty of those rows are covered by canonical resources, leaving 72 candidates with recorded positive volume. Excluding 14 electrical and solar candidates leaves 58 in the current non-electrical list. Some may overlap existing tools and need review before publication. Another 228 unpublished rows have blank volume estimates, which do not establish zero volume.

## Latest completed groups

- Six business templates for work estimates, contractor estimates, job estimates, construction proposals, scopes of work and service proposals.

- Five calculators for framing, mortar, concrete footings, paver sand and drywall mud. The steel [Pipe Size and Schedule Chart](https://localbizcalc.com/charts/pipe-size-chart/) covers both roadmap searches with one canonical page.

- Six calculators for straight stair layout, brick orders, straight-cut rebar, steel weight, acceleration and kinetic energy. Added nail, screw and rebar size charts and a stair rise and run formula guide.

- Six calculators for concrete weight, measured air changes, rainwater yield, timed water flow, takt time and overall equipment effectiveness. The batch also adds the markup-vs-margin chart and three formula guides for percent slope, pipe volume and air changes.

- Grass seed calculator, drill bit size chart and roof pitch chart, with independently checked examples and linked references.
- Service pricing and commercial cleaning bid calculators, explicitly requested in the development phase, estimate costs and target margin without assuming local rates.
- Labor burden calculator, explicitly requested in the development phase, separates employer costs and productive hours.
- Linear interpolation calculator with range validation, independently checked examples and NIST methodology reference.
- Seven positive-volume calculators: dew point, gear ratio, electricity cost, RPM, watts to amps, voltage divider and slope. Each has a tested formula, input validation, static methodology and a unique indexable route.
- Five business calculators: cleaning cost, annual employee cost, actual job costing, overhead allocation and overtime pay.
- Ten editable document generators: credit note, expense report, material list, payment request, timesheet, delivery note, packing slip, job completion certificate, progress report and project schedule. The last five show quantities without prices in the editor and PDFs.
- Seven interactive conversion calculators: angle, length, mass, pressure, speed, flow rate and temperature.
- Ten NIST-sourced conversion charts, with searchable tables and CSV download.
- Twenty formula guides, ten for business calculations and ten for construction quantities. Their displayed equations come from the matching calculator methods.
- Ten additional trade estimate templates for carpentry, concrete, decking, drywall, electrical, fencing, masonry, pressure washing, siding and tile. Each opens as an editable example with its own scope, assumptions, line items and exclusions.

The remaining candidates are not registered until their calculations or reference data, supporting content and tests are complete. The live production host must be checked after deployment; local HTTP checks do not establish a live deployment status.

## Phase 1 overlap

Two phase 1 names are served by existing calculators instead of duplicate URLs: **Deck Board Calculator** by `/decking-calculator/` (board rows, stock lengths, waste and board cost), and **Paint Cost Calculator** by `/paint-calculator/` (paintable area, volume and estimated paint cost). Both canonical pages remain in the sitemap.

Two phase 2 names use existing calculators: **Construction Labor Cost Calculator** is covered by `/labor-cost-calculator/` (wages, overtime and burden), and **Contractor Hourly Rate Calculator** by `/hourly-rate-calculator/` (annual costs and billable hours). Their duplicate proposed slugs are excluded from the sitemap.

Fifteen more positive-volume roadmap names duplicate an existing calculation: area and wall area use `/square-footage-calculator/`; volume, tank volume and water tank volume use `/cubic-feet-calculator/`; concrete bag uses `/concrete-calculator/`; paint coverage uses `/paint-calculator/`; shingle and roof area use `/roofing-calculator/`; fence cost, fence post and fence picket use `/fence-calculator/`; flooring cost uses `/flooring-calculator/`; drywall cost uses `/drywall-calculator/`; and soil volume uses `/topsoil-calculator/`. The canonical pages already calculate these quantities, so the aliases do not create duplicate sitemap pages.
