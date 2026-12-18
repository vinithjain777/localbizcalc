import { findTool } from "./registry";

type Industry = { name: string; description: string; slugs: string[] };
export const industries: Record<string, Industry> = {
  roofing: { name: "Roofing", description: "Measure roof slopes and areas, estimate bundles and prepare a roofing quote.", slugs: ["roofing-calculator", "roof-pitch-calculator", "roof-pitch-chart", "roof-area-formula", "roof-pitch-formula", "roofing-estimate-template", "gutter-calculator"] },
  plumbing: {
    name: "Plumbing",
    description: "Calculate tank volume, pipe flow and static pressure, compare pipe sizes, budget septic work and invoice completed visits.",
    slugs: [
      "hydraulic-hose-size-chart",
      "an-fitting-size-chart",
      "tank-volume-calculator", "pipe-flow-rate-calculator", "water-pressure-calculator",
      "plumbing-invoice-template", "plumbing-estimate-template", "work-order-generator",
      "septic-tank-size-calculator", "septic-tank-installation-cost-calculator",
      "npt-thread-dimensions-chart", "pex-tubing-size-chart", "hdpe-pipe-dimensions-chart",
      "pipe-size-chart", "pvc-pipe-sizes-chart", "copper-pipe-sizes-chart",
      "rolling-offset-calculator", "pipe-volume-calculator", "pipe-volume-formula",
      "water-flow-calculator", "rainwater-collection-calculator", "pressure-conversion-calculator",
      "flow-rate-conversion-calculator", "gallons-to-liters-chart",
    ],
  },
  flooring: { name: "Flooring", description: "Measure rooms, plan flooring and tile quantities, and prepare installation estimates.", slugs: ["janka-wood-hardness-chart", "flooring-calculator", "tile-calculator", "carpet-calculator", "square-footage-calculator", "flooring-waste-formula", "tile-quantity-formula", "flooring-estimate-template", "tile-estimate-template"] },
  electrical: { name: "Electrical", description: "Estimate electrical energy costs, convert power to current and explore basic DC divider calculations.", slugs: ["watts-to-amps-calculator", "voltage-divider-calculator", "electricity-cost-calculator", "electrical-estimate-template", "labor-cost-calculator"] },
  hvac: { name: "HVAC", description: "Convert temperatures and airflow, estimate dew point and prepare HVAC job documents.", slugs: ["seer-savings-calculator", "insulation-r-value-chart", "pulley-calculator", "dew-point-calculator", "air-changes-per-hour-calculator", "air-changes-per-hour-formula", "temperature-conversion-calculator", "flow-rate-conversion-calculator", "temperature-conversion-chart", "insulation-calculator", "hvac-estimate-template"] },
  landscaping: { name: "Landscaping", description: "Estimate landscape materials, turf and pavers from measured areas and depths.", slugs: ["retaining-wall-calculator", "aggregate-calculator", "gravel-driveway-calculator", "excavation-calculator", "raised-garden-bed-calculator", "gravel-size-chart", "gravel-calculator", "sand-calculator", "topsoil-calculator", "mulch-calculator", "river-rock-calculator", "paver-calculator", "paver-sand-calculator", "sod-calculator", "grass-seed-calculator", "rainwater-collection-calculator", "percent-slope-formula", "landscaping-estimate-template"] },
  concrete: { name: "Concrete and Masonry", description: "Calculate concrete volume, slabs and blocks, then assemble a material estimate.", slugs: ["retaining-wall-calculator", "post-hole-concrete-calculator", "aggregate-calculator", "excavation-calculator", "concrete-calculator", "concrete-slab-calculator", "concrete-weight-calculator", "concrete-block-calculator", "brick-calculator", "mortar-calculator", "concrete-footing-calculator", "rebar-calculator", "rebar-size-chart", "cement-calculator", "concrete-volume-formula", "concrete-estimate-template", "masonry-estimate-template"] },
  carpentry: { name: "Carpentry and Woodworking", description: "Measure lumber, board feet, studs and sheet materials for carpentry work.", slugs: ["janka-wood-hardness-chart", "bolt-to-wrench-size-chart", "lumber-calculator", "shiplap-calculator", "trim-calculator", "wainscoting-calculator", "plywood-thickness-chart", "lumber-size-chart", "board-foot-calculator", "stud-calculator", "framing-calculator", "plywood-calculator", "linear-feet-calculator", "feet-and-inches-calculator", "drill-bit-size-chart", "screw-size-chart", "nail-size-chart", "stair-stringer-calculator", "stair-rise-and-run-formula", "board-foot-formula", "carpentry-estimate-template"] },
  painting: { name: "Painting", description: "Estimate painted surface area, coating quantities and painting job prices.", slugs: ["paint-calculator", "square-footage-calculator", "paint-coverage-formula", "painting-estimate-template", "labor-cost-calculator"] },
  fencing: { name: "Fencing", description: "Plan fence runs, posts, gates and materials, then prepare a fencing estimate.", slugs: ["post-hole-concrete-calculator", "lumber-size-chart", "fence-calculator", "fence-post-count-formula", "concrete-calculator", "fencing-estimate-template", "material-cost-calculator"] },
  cleaning: { name: "Cleaning", description: "Estimate cleaning visits, floor area and job labor, then prepare a customer quote.", slugs: ["dilution-ratio-calculator", "cleaning-cost-calculator", "commercial-cleaning-bid-calculator", "square-footage-calculator", "cost-per-square-foot-calculator", "labor-cost-calculator", "cleaning-estimate-template", "quotation-generator"] },
  construction: { name: "General Construction", description: "Estimate common job materials, project costs and construction documents.", slugs: ["roller-chain-size-chart", "v-belt-size-chart", "hydraulic-hose-size-chart", "rivet-size-chart", "bolt-to-wrench-size-chart", "metal-gauge-chart", "weld-symbol-chart", "bolt-grade-chart", "c-channel-size-chart", "horsepower-calculator", "an-fitting-size-chart", "drop-ceiling-calculator", "countertop-calculator", "bolt-circle-calculator", "pulley-calculator", "bend-allowance-calculator", "drywall-thickness-chart", "drywall-calculator", "drywall-mud-calculator", "framing-calculator", "concrete-calculator", "steel-weight-calculator", "material-cost-calculator", "project-cost-calculator", "labor-cost-calculator", "construction-estimate-template", "contractor-estimate-template", "construction-proposal-template", "estimate-generator"] },
  business: { name: "Small Business Management", description: "Plan job pricing, overhead and profit and prepare invoices and estimates.", slugs: ["google-review-qr-code-generator", "local-business-schema-generator", "barcode-label-generator", "pdf417-barcode-generator", "gross-annual-income-calculator", "markup-calculator", "profit-margin-calculator", "markup-vs-margin-chart", "oee-calculator", "takt-time-calculator", "overhead-calculator", "job-costing-calculator", "labor-burden-calculator", "service-pricing-calculator", "hourly-rate-calculator", "invoice-generator", "estimate-generator", "job-estimate-template", "work-estimate-template", "scope-of-work-template", "service-proposal-template", "break-even-formula"] },
};
export function industryTools(industry: Industry) {
  return industry.slugs.map((slug) => {
    const tool = findTool(slug);
    if (!tool) throw new Error(`Industry ${industry.name} references missing tool ${slug}`);
    return tool;
  });
}
