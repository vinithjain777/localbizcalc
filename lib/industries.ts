import { findTool } from "./registry";

type Industry = { name: string; description: string; slugs: string[] };
export const industries: Record<string, Industry> = {
  roofing: { name: "Roofing", description: "Measure roof slopes and areas, estimate bundles and prepare a roofing quote.", slugs: ["roofing-calculator", "roof-pitch-calculator", "roof-pitch-chart", "roof-area-formula", "roof-pitch-formula", "roofing-estimate-template", "gutter-calculator"] },
  plumbing: { name: "Plumbing", description: "Estimate pipe capacity, convert pressure and flow, and prepare plumbing work documents.", slugs: ["pipe-volume-calculator", "pipe-volume-formula", "water-flow-calculator", "rainwater-collection-calculator", "pressure-conversion-calculator", "flow-rate-conversion-calculator", "gallons-to-liters-chart", "plumbing-estimate-template", "work-order-generator"] },
  flooring: { name: "Flooring", description: "Measure rooms, plan flooring and tile quantities, and prepare installation estimates.", slugs: ["flooring-calculator", "tile-calculator", "carpet-calculator", "square-footage-calculator", "flooring-waste-formula", "tile-quantity-formula", "flooring-estimate-template", "tile-estimate-template"] },
  electrical: { name: "Electrical", description: "Estimate electrical energy costs, convert power to current and explore basic DC divider calculations.", slugs: ["watts-to-amps-calculator", "voltage-divider-calculator", "electricity-cost-calculator", "electrical-estimate-template", "labor-cost-calculator"] },
  hvac: { name: "HVAC", description: "Convert temperatures and airflow, estimate dew point and prepare HVAC job documents.", slugs: ["dew-point-calculator", "air-changes-per-hour-calculator", "air-changes-per-hour-formula", "temperature-conversion-calculator", "flow-rate-conversion-calculator", "temperature-conversion-chart", "insulation-calculator", "hvac-estimate-template"] },
  landscaping: { name: "Landscaping", description: "Estimate landscape materials, turf and pavers from measured areas and depths.", slugs: ["gravel-calculator", "sand-calculator", "topsoil-calculator", "mulch-calculator", "river-rock-calculator", "paver-calculator", "sod-calculator", "grass-seed-calculator", "rainwater-collection-calculator", "percent-slope-formula", "landscaping-estimate-template"] },
  concrete: { name: "Concrete and Masonry", description: "Calculate concrete volume, slabs and blocks, then assemble a material estimate.", slugs: ["concrete-calculator", "concrete-slab-calculator", "concrete-weight-calculator", "concrete-block-calculator", "cement-calculator", "concrete-volume-formula", "concrete-estimate-template", "masonry-estimate-template"] },
  carpentry: { name: "Carpentry and Woodworking", description: "Measure lumber, board feet, studs and sheet materials for carpentry work.", slugs: ["board-foot-calculator", "stud-calculator", "plywood-calculator", "linear-feet-calculator", "feet-and-inches-calculator", "drill-bit-size-chart", "board-foot-formula", "carpentry-estimate-template"] },
  painting: { name: "Painting", description: "Estimate painted surface area, coating quantities and painting job prices.", slugs: ["paint-calculator", "square-footage-calculator", "paint-coverage-formula", "painting-estimate-template", "labor-cost-calculator"] },
  fencing: { name: "Fencing", description: "Plan fence runs, posts, gates and materials, then prepare a fencing estimate.", slugs: ["fence-calculator", "fence-post-count-formula", "concrete-calculator", "fencing-estimate-template", "material-cost-calculator"] },
  cleaning: { name: "Cleaning", description: "Estimate cleaning visits, floor area and job labor, then prepare a customer quote.", slugs: ["cleaning-cost-calculator", "commercial-cleaning-bid-calculator", "square-footage-calculator", "cost-per-square-foot-calculator", "labor-cost-calculator", "cleaning-estimate-template", "quotation-generator"] },
  construction: { name: "General Construction", description: "Estimate common job materials, project costs and construction documents.", slugs: ["drywall-calculator", "concrete-calculator", "material-cost-calculator", "project-cost-calculator", "labor-cost-calculator", "construction-estimate-template", "estimate-generator"] },
  business: { name: "Small Business Management", description: "Plan job pricing, overhead and profit and prepare invoices and estimates.", slugs: ["markup-calculator", "profit-margin-calculator", "markup-vs-margin-chart", "oee-calculator", "takt-time-calculator", "overhead-calculator", "job-costing-calculator", "labor-burden-calculator", "service-pricing-calculator", "hourly-rate-calculator", "invoice-generator", "estimate-generator", "break-even-formula"] },
};
export function industryTools(industry: Industry) {
  return industry.slugs.map((slug) => {
    const tool = findTool(slug);
    if (!tool) throw new Error(`Industry ${industry.name} references missing tool ${slug}`);
    return tool;
  });
}
