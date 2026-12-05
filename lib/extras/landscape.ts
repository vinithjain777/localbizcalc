import type { Method } from "../method-type";
import { bulk } from "./bulk";
import {
  ceilVar,
  costVar,
  sources,
  tex,
  wasteVar,
} from "./shared";

const coverage: [string, string][] = [
  ["1 inch (2.5 cm)", "324 ft² (30.1 m²)"],
  ["2 inches (5 cm)", "162 ft² (15.0 m²)"],
  ["3 inches (7.6 cm)", "108 ft² (10.0 m²)"],
  ["4 inches (10 cm)", "81 ft² (7.5 m²)"],
  ["6 inches (15 cm)", "54 ft² (5.0 m²)"],
];
function volumeMethod(
  noun: string,
  interpretation: string,
  mistakes: string[],
  refs: { title: string; url: string }[],
  tonnage = true,
  ref?: { title: string; headers: [string, string]; rows: [string, string][] },
): Method {
  return {
    equations: [
      [
        "Volume of every area",
        tex`V=\sum_i n_i\,A_i\,\frac{d_i}{12}\quad(\text{ft}^3,\ A\text{ in ft}^2,\ d\text{ in inches})`,
      ],
      [
        "Order volume",
        tex`V_o=V(1+w),\qquad Y=\frac{V_o}{27}\ \text{yd}^3`,
      ],
      tonnage
        ? [
            "Weight and cost",
            tex`T=\frac{V_o\,\rho}{2000},\qquad C=T\,p_t+F\ \ \text{or}\ \ C=Y\,p_y+F`,
          ]
        : ["Cost", tex`C=Y\,p_y+F\ \ \text{or}\ \ C=N\,p_b+F`],
    ],
    variables: [
      ["A_i", "Plan area of shape i: length × width, π(d/2)² or ½ × base × height."],
      ["d_i", "Layer depth in inches (centimeters are converted internally)."],
      ["n_i", "Count of identical areas with the same dimensions."],
      ["V,V_o", "Volume before and after the allowance, in cubic feet."],
      ["Y", "Order volume in cubic yards. One cubic yard is 27 cubic feet."],
      ...(tonnage
        ? ([
            ["\\rho", `Planning density of the ${noun} in pounds per cubic foot.`],
            ["T", "Weight in US short tons (2,000 lb). One metric tonne is 1,000 kg."],
          ] as [string, string][])
        : ([["N", "Whole bags purchased after rounding up."]] as [string, string][])),
      ["p_t,p_y,p_b", "Price per ton, per cubic yard and per bag."],
      ["F", "Delivery or hauling fee for the order."],
      wasteVar,
      ceilVar,
      costVar,
    ],
    interpretation,
    referenceTitle: ref?.title ?? "Area one cubic yard covers at a given depth",
    referenceHeaders: ref?.headers ?? ["Layer depth", "Coverage of 1 yd³"],
    referenceRows: ref?.rows ?? coverage,
    mistakes,
    sources: refs,
  };
}

export const gravel = bulk({
  id: "gravel",
  name: "Gravel Calculator",
  keyword: "gravel calculator",
  description:
    "Convert driveway, path or base dimensions into cubic yards, tons and cost.",
  snippet:
    "Calculate how much gravel you need from area and depth. See cubic yards, tons and cost with a compaction allowance, in US or metric units.",
  related: ["sand", "concrete", "material-cost"],
  noun: "gravel",
  depth: 3,
  wasteLabel: "Waste and compaction allowance (%)",
  waste: 10,
  bases: ["Per ton", "Per cubic yard"],
  density: 100,
  tonPrice: 35,
  yardPrice: 48,
  measure:
    "Measure the finished footprint of each area. Enter the compacted layer depth in the small unit, and add a separate area for each shape.",
  scope:
    "Includes the stone volume, allowance, weight at the entered planning density and the quoted price. Geotextile, edging, compaction equipment and labor are separate.",
  tip: "Gravel is normally sold by the ton or the cubic yard. Ask your supplier for the loose density of the exact grade.",
  help: {
    density:
      "Loose weight of one cubic foot of this gravel. 100 lb/ft³ equals 2,700 lb per cubic yard, a planning value; grades differ.",
    waste:
      "Covers compaction and spillage. Crushed stone commonly needs more than rounded pea gravel; enter your own figure.",
    depth: "Finished (compacted) depth of the gravel layer.",
  },
  guide: {
    formula:
      "Multiply each area by its layer depth in feet to get cubic feet, add the allowance for compaction and spillage, then divide by 27 for cubic yards. Multiply cubic feet by the density and divide by 2,000 to get short tons. Price the order by the ton or by the cubic yard and add any delivery fee.",
    example:
      "A 20 × 10 ft area covered to 3 in deep holds 200 × 0.25 = 50 ft³. A 10% allowance gives 55 ft³, or 2.04 yd³. At 100 lb/ft³ that is 5,500 lb, or 2.75 tons, costing $96.25 at $35 per ton.",
    steps: [
      "Choose US or metric units and enter each area's shape and dimensions.",
      "Enter the finished layer depth and an allowance for compaction and spillage.",
      "Set the density and price your supplier quotes, then read the volume, weight and cost.",
    ],
    limits:
      "The density is a planning value, and loose, moist or compacted material weighs differently. Order by the supplier's own conversion between tons and cubic yards. Sloped sub-grades and irregular edges change the real volume.",
    faq: [
      [
        "How deep should a gravel layer be?",
        "Depth depends on the use and the grade of stone, so check the product supplier's guidance. The calculator prices whatever depth you enter.",
      ],
      [
        "Why does the weight differ from my supplier's quote?",
        "Suppliers convert cubic yards to tons with their own density. Replace the planning density with their figure to match the quote.",
      ],
    ],
  },
  method: volumeMethod(
    "gravel",
    "Use the order volume to compare delivery loads and the weight to check truck limits. If the supplier sells by the ton, the cost follows the weight; if by the cubic yard, it follows volume.",
    [
      "Entering depth in feet when the field is in inches.",
      "Forgetting to add compaction, so the layer ends up thinner than planned.",
      "Using a density from another stone type when pricing by the ton.",
    ],
    [sources.gravel, sources.cubicYard, sources.nistConversions],
  ),
});

const weightRef = (rho: number[]) => ({
  title: "Weight of one cubic yard at a planning density",
  headers: ["Density" as const, "One cubic yard weighs" as const] as [
    string,
    string,
  ],
  rows: rho.map((d): [string, string] => [
    d + " lb/ft³",
    (d * 27).toLocaleString("en-US") +
      " lb · " +
      ((d * 27) / 2000).toFixed(3).replace(/0+$/, "") +
      " tons",
  ]),
});

export const sand = bulk({
  id: "sand",
  name: "Sand Calculator",
  keyword: "sand calculator",
  description:
    "Estimate sand for a paver bed, sandbox or fill from area, depth and density.",
  snippet:
    "Work out how much sand to order from area and depth. See cubic yards, tons and cost with a settling allowance, in US or metric units.",
  related: ["gravel", "paver", "cement"],
  noun: "sand",
  depth: 2,
  wasteLabel: "Waste and settling allowance (%)",
  waste: 10,
  bases: ["Per ton", "Per cubic yard"],
  density: 100,
  tonPrice: 30,
  yardPrice: 40,
  measure:
    "Measure the surface the sand will cover and enter the loose depth in the small unit. Use one area per distinct shape or depth.",
  scope:
    "Includes the sand volume, allowance, weight at the entered planning density and the quoted price. Edging, geotextile, compaction and labor are separate.",
  help: {
    density:
      "Weight of one cubic foot of loose sand. Moisture changes it a lot, so use the figure your supplier quotes if you have it.",
    waste:
      "Covers settling, screeding losses and spillage. Increase it for a bed that will be compacted or screeded heavily.",
    depth: "Loose depth of the sand layer before compaction.",
  },
  guide: {
    formula:
      "Multiply each area by its depth in feet to find cubic feet, add the allowance, and divide by 27 to convert to cubic yards. Multiply the cubic feet by the density and divide by 2,000 to find short tons, then price by weight or volume.",
    example:
      "A 20 × 10 ft area filled 2 in deep holds 200 × 2 ÷ 12 = 33.33 ft³. A 10% allowance gives 36.67 ft³, or 1.36 yd³. At 100 lb/ft³ that is 3,667 lb, or 1.83 tons, which costs $55.00 at $30 per ton.",
    steps: [
      "Select US or metric units and add each area with its shape and dimensions.",
      "Enter the loose sand depth and an allowance for settling and spillage.",
      "Set the density and supplier price, then read the volume, weight and cost.",
    ],
    limits:
      "Sand density changes with moisture and grain size, and bedding sand compacts once it is screeded. Treat the default density as a planning value and confirm the delivered weight with your supplier.",
    faq: [
      [
        "How can I order sand by the bag instead?",
        "Divide the cubic-foot result by the bag volume printed on the label and round up. Bag sizes vary by product.",
      ],
      [
        "Does wet sand weigh more than dry sand?",
        "Yes. Water adds weight without changing volume, so a ton-based order of wet sand covers less area than a ton of dry sand.",
      ],
    ],
  },
  method: volumeMethod(
    "sand",
    "Order by weight when the supplier sells by the ton and by volume when it sells by the cubic yard. The two lines should agree when the density matches the supplier's own conversion.",
    [
      "Entering the compacted depth when the sand is delivered loose.",
      "Ignoring moisture when converting between tons and cubic yards.",
      "Using a single rectangle for an irregular bed instead of splitting it into shapes.",
    ],
    [sources.cubicYard, sources.nistConversions],
    true,
    weightRef([90, 100, 110, 120]),
  ),
});

export const topsoil = bulk({
  id: "topsoil",
  name: "Topsoil Calculator",
  keyword: "topsoil calculator",
  description:
    "Find how much topsoil a lawn, bed or raised planter needs by area and depth.",
  snippet:
    "Calculate topsoil for lawns, garden beds and raised planters from area and depth. See cubic yards, tons and cost with a settling allowance.",
  related: ["mulch", "sod", "gravel"],
  noun: "topsoil",
  depth: 4,
  wasteLabel: "Waste and settling allowance (%)",
  waste: 15,
  bases: ["Per cubic yard", "Per ton"],
  density: 75,
  tonPrice: 28,
  yardPrice: 35,
  measure:
    "Measure each bed or lawn patch. Enter the depth of the finished soil layer, and split beds of different depths into separate areas.",
  scope:
    "Includes the soil volume, settling allowance, weight at the entered planning density and the quoted price. Amendments, grading, delivery tools and labor are separate.",
  help: {
    density:
      "Weight of one cubic foot of loose topsoil. Moist or screened soil is heavier than dry compost-rich blends, so use your supplier's figure.",
    waste:
      "Soil settles after watering, so many people order more than the exact volume. Enter the allowance that suits your site.",
    depth: "Depth of the finished topsoil layer after spreading.",
  },
  guide: {
    formula:
      "Multiply each area by its depth in feet, add the settling allowance and divide by 27 to find cubic yards. Multiply cubic feet by the density and divide by 2,000 to find tons when the soil is sold by weight.",
    example:
      "A 20 × 10 ft bed covered 4 in deep needs 200 × 4 ÷ 12 = 66.67 ft³. A 15% allowance gives 76.67 ft³, or 2.84 yd³, costing $99.38 at $35 per cubic yard. At 75 lb/ft³ the load weighs about 2.88 tons.",
    steps: [
      "Select units and enter each lawn or bed as a shape with its dimensions.",
      "Enter the finished soil depth and a settling allowance.",
      "Choose the pricing method and enter your supplier's price, then read the order volume.",
    ],
    limits:
      "Soil density, moisture and screening vary by supplier. The calculator assumes a uniform depth over each area, so slopes and raised mounds need separate entries.",
    faq: [
      [
        "How much topsoil do I need for a new lawn?",
        "That depends on the existing soil and the seed or sod you choose, so check the product guidance. Enter the depth you decide on and the tool returns the volume.",
      ],
      [
        "Why order extra topsoil?",
        "Spread soil settles and mixes with the layer below it. The allowance keeps the finished depth close to your target.",
      ],
    ],
  },
  method: volumeMethod(
    "topsoil",
    "Use the cubic-yard figure to compare bulk delivery prices and the weight to check what a trailer can carry. A deeper layer scales the order in direct proportion.",
    [
      "Entering one depth for beds that are filled to different depths.",
      "Skipping the settling allowance, which leaves the soil too shallow.",
      "Treating a pickup-truck bed as a cubic-yard measure without checking its real volume.",
    ],
    [sources.topsoil, sources.cubicYard, sources.nistConversions],
    true,
    weightRef([60, 70, 80, 90]),
  ),
});

export const mulch = bulk({
  id: "mulch",
  name: "Mulch Calculator",
  keyword: "mulch calculator",
  description:
    "Calculate mulch for garden beds by area and depth, as cubic yards or bags.",
  snippet:
    "Estimate how much mulch your beds need. Enter area and depth to see cubic yards, bag counts and cost in US or metric units.",
  related: ["topsoil", "sod", "landscape-rock"],
  noun: "mulch",
  depth: 3,
  wasteLabel: "Waste allowance (%)",
  waste: 5,
  bases: ["Per cubic yard", "Per bag"],
  yardPrice: 38,
  bagVol: 2,
  bagPrice: 4.5,
  measure:
    "Measure each bed as a shape, subtracting trees or stones by splitting the bed. Enter the mulch depth you plan to spread.",
  scope:
    "Includes the mulch volume, allowance and the chosen bulk or bagged price. Edging, weed barrier, delivery tools and labor are separate.",
  help: {
    waste: "Spare mulch for uneven beds and spillage, as a percentage of the base volume.",
    depth: "Depth of the spread mulch layer.",
    bagVol: "Volume printed on the mulch bag label, such as 2 ft³.",
    bagPrice: "Price for one bag of mulch.",
    yardPrice: "Bulk price for one cubic yard (metric: one cubic meter).",
  },
  guide: {
    formula:
      "Multiply each bed's area by the mulch depth in feet, add the allowance and divide by 27 for cubic yards. For bagged mulch, divide the cubic feet by the bag volume and round up to whole bags.",
    example:
      "A 20 × 10 ft bed mulched 3 in deep holds 200 × 3 ÷ 12 = 50 ft³. With a 5% allowance the order is 52.5 ft³, or 1.94 yd³, which costs $73.89 at $38 per cubic yard. In 2 ft³ bags that is 27 bags, costing $121.50 at $4.50 each.",
    steps: [
      "Choose units and enter each bed's shape and dimensions.",
      "Enter the mulch depth and a small allowance for spillage.",
      "Pick bulk or bagged pricing and enter the supplier's price.",
    ],
    limits:
      "The result assumes a uniform depth and a flat bed surface. Mulch products vary in density and bag size, so confirm the volume printed on the label. Weed barrier and edging are not included.",
    faq: [
      [
        "Is bagged or bulk mulch cheaper?",
        "Compare the cost lines for both methods. Bulk usually suits large beds, but delivery fees and storage space can change the answer.",
      ],
      [
        "How often should I refresh mulch?",
        "That depends on the product and the climate. The calculator only sizes the order you decide on.",
      ],
    ],
  },
  method: volumeMethod(
    "mulch",
    "Compare the bulk cost with the bagged cost to see which method is cheaper for your bed size. Bags are always rounded up, so a few spare bags can appear.",
    [
      "Entering the bag volume in cubic yards instead of cubic feet.",
      "Forgetting that depth applies to every bed and not just the largest one.",
      "Ordering to the exact volume, which leaves thin patches after spreading.",
    ],
    [sources.mulch, sources.cubicYard, sources.nistConversions],
    false,
  ),
});

export const riverRock = bulk({
  id: "river-rock",
  name: "River Rock Calculator",
  keyword: "river rock calculator",
  description:
    "Estimate river rock for beds, drainage strips and borders by area and depth.",
  snippet:
    "Find how much river rock you need for beds and drainage strips. See cubic yards, tons and cost with a spare allowance, in US or metric units.",
  related: ["landscape-rock", "gravel", "mulch"],
  noun: "river rock",
  depth: 3,
  wasteLabel: "Waste allowance (%)",
  waste: 5,
  bases: ["Per ton", "Per cubic yard"],
  density: 100,
  tonPrice: 60,
  yardPrice: 85,
  measure:
    "Measure each bed or strip as a shape. Enter the depth of the finished rock layer, which should be at least the size of the stones you buy.",
  scope:
    "Includes the rock volume, allowance, weight at the entered planning density and the quoted price. Landscape fabric, edging, delivery tools and labor are separate.",
  help: {
    density:
      "Weight of one cubic foot of loose river rock. Stone type and size change it, so use your supplier's tons-per-yard figure if you have it.",
    waste: "Spare rock for uneven ground and spillage.",
    depth: "Depth of the spread rock layer. Keep it deeper than the largest stone.",
  },
  guide: {
    formula:
      "Multiply each area by its depth in feet, add the allowance and divide by 27 for cubic yards. Multiply cubic feet by the density and divide by 2,000 to get tons, then price by weight or volume.",
    example:
      "A 20 × 10 ft bed covered 3 in deep holds 50 ft³. A 5% allowance gives 52.5 ft³, or 1.94 yd³. At 100 lb/ft³ that is 5,250 lb, or 2.63 tons, which costs $157.50 at $60 per ton.",
    steps: [
      "Choose units and enter each bed or strip as a shape.",
      "Enter the rock depth and a spare allowance.",
      "Set the density and your supplier's price, then read the order.",
    ],
    limits:
      "River rock size and stone type change how tightly it packs, so the default density is only a planning value. The estimate assumes a uniform depth and does not include fabric or edging.",
    faq: [
      [
        "Why does the supplier quote tons per cubic yard differently?",
        "Rock density depends on the stone and its size. Enter the supplier's figure as the planning density to match their conversion.",
      ],
      [
        "Should I put fabric under river rock?",
        "Many installers do, but it is a design choice. Fabric is not included in this material estimate.",
      ],
    ],
  },
  method: volumeMethod(
    "river rock",
    "Large decorative stone is often sold by the ton, so the weight line drives the cost. If you price by the cubic yard, rely on the volume line.",
    [
      "Using a depth shallower than the stone size, which exposes the ground.",
      "Mixing up tons and tonnes when switching to metric.",
      "Ordering by volume but pricing by weight with the wrong density.",
    ],
    [sources.gravel, sources.cubicYard, sources.nistConversions],
    true,
    weightRef([90, 100, 110, 120]),
  ),
});

export const landscapeRock = bulk({
  id: "landscape-rock",
  name: "Landscape Rock Calculator",
  keyword: "landscape rock calculator",
  description:
    "Plan decorative landscape rock for beds and borders by area and depth.",
  snippet:
    "Calculate how much landscape rock your beds and borders need. See cubic yards, tons and cost with a spare allowance, in US or metric units.",
  related: ["river-rock", "gravel", "mulch"],
  noun: "landscape rock",
  depth: 4,
  wasteLabel: "Waste allowance (%)",
  waste: 5,
  bases: ["Per ton", "Per cubic yard"],
  density: 95,
  tonPrice: 50,
  yardPrice: 70,
  measure:
    "Measure each bed, border or path. Enter the depth of the finished rock layer and split different depths into separate areas.",
  scope:
    "Includes the rock volume, allowance, weight at the entered planning density and the quoted price. Fabric, edging, equipment and labor are separate.",
  help: {
    density:
      "Weight of one cubic foot of loose decorative rock. Varied stone types differ widely, so enter your supplier's figure when you have it.",
    waste: "Spare rock for uneven edges and spillage.",
    depth: "Depth of the spread rock layer.",
  },
  guide: {
    formula:
      "Multiply each area by its depth in feet, add the allowance and divide by 27 for cubic yards. Multiply cubic feet by the density and divide by 2,000 to find tons.",
    example:
      "A 20 × 10 ft bed covered 4 in deep holds 66.67 ft³. A 5% allowance gives 70 ft³, or 2.59 yd³. At 95 lb/ft³ that is 6,650 lb, or 3.33 tons, costing $166.25 at $50 per ton.",
    steps: [
      "Choose US or metric units and enter each bed or border as a shape.",
      "Set the rock depth and a spare allowance.",
      "Enter the density and price your supplier quotes, then read the order.",
    ],
    limits:
      "Decorative stone varies in size, shape and weight, so use the planning density only as a starting point. Slopes and irregular edges change the real quantity.",
    faq: [
      [
        "What is the difference between landscape rock and river rock?",
        "Names vary by supplier. This tool treats them separately only so you can keep different planning defaults; both use the same volume formula.",
      ],
      [
        "Can I use this for a drainage trench?",
        "Enter the trench as a rectangle with its depth. Design the drainage separately, since this tool only counts material.",
      ],
    ],
  },
  method: volumeMethod(
    "landscape rock",
    "Use the volume to compare per-yard prices and the weight to compare per-ton prices. Deeper layers raise both numbers in direct proportion.",
    [
      "Applying one depth to areas that will be covered at different depths.",
      "Using the density of a different stone type.",
      "Forgetting the allowance, so the last bed runs short.",
    ],
    [sources.gravel, sources.cubicYard, sources.nistConversions],
    true,
    weightRef([80, 90, 100, 110]),
  ),
});

export const asphalt = bulk({
  id: "asphalt",
  name: "Asphalt Calculator",
  keyword: "asphalt calculator",
  description:
    "Estimate asphalt tons for a driveway or patch from area, thickness and density.",
  snippet:
    "Calculate asphalt tons for a driveway, lot or patch from area and thickness. See weight and cost with a compaction allowance in US or metric units.",
  related: ["gravel", "concrete-slab", "square-footage"],
  noun: "asphalt mix",
  depth: 2,
  wasteLabel: "Waste and compaction allowance (%)",
  waste: 5,
  bases: ["Per ton"],
  density: 145,
  tonPrice: 120,
  secondary: "Weight (US tons)",
  measure:
    "Measure the paved footprint as one or more shapes. Enter the compacted thickness of the asphalt layer in the small unit.",
  scope:
    "Includes the asphalt weight at the entered compacted density and the quoted price per ton. Base preparation, tack coat, rolling, sealing and labor are separate.",
  tip: "Asphalt is sold by weight. Use the compacted density from your paving contractor or plant.",
  help: {
    density:
      "Compacted weight of one cubic foot of the mix. 145 lb/ft³ is about 2,320 kg/m³ and is a planning value; ask the plant for its figure.",
    waste:
      "Covers material lost to uneven sub-grades and edges, plus any difference between loose and compacted volume.",
    depth: "Compacted thickness of the finished asphalt layer.",
    tonPrice: "Price for one ton of mix (metric: one tonne), delivered or at the plant.",
  },
  guide: {
    formula:
      "Multiply each area by its compacted thickness in feet to get cubic feet, add the allowance, and multiply by the compacted density in pounds per cubic foot. Divide by 2,000 for short tons and multiply by the price per ton.",
    example:
      "A 20 × 10 ft patch laid 2 in thick holds 200 × 2 ÷ 12 = 33.33 ft³. A 5% allowance gives 35 ft³. At 145 lb/ft³ that is 5,075 lb, or 2.54 tons, which costs $304.50 at $120 per ton.",
    steps: [
      "Choose units and enter each paved area as a shape.",
      "Enter the compacted thickness and an allowance for edges and the sub-grade.",
      "Enter the mix density and price per ton to see the order weight and cost.",
    ],
    limits:
      "Mix density varies by design and compaction, and thickness is rarely uniform in the field. Small jobs often face minimum-load charges, which you can add as a delivery fee. Pavement design is outside this tool.",
    faq: [
      [
        "How thick should asphalt be?",
        "Thickness depends on the traffic, the base and local practice, so ask a paving professional. The calculator prices whatever thickness you enter.",
      ],
      [
        "Why is the order weight higher than I expected?",
        "Asphalt is dense, about 145 lb/ft³ in this default. Every inch of thickness over a large area adds up quickly.",
      ],
    ],
  },
  method: volumeMethod(
    "asphalt mix",
    "The headline weight is what the plant loads on the truck, so compare it with the truck capacity. A small change in thickness or density changes the order noticeably.",
    [
      "Entering loose depth instead of compacted thickness.",
      "Using a density from a different mix without checking it.",
      "Forgetting minimum-load or trucking charges on small patches.",
    ],
    [sources.asphalt, sources.nistConversions],
    true,
    {
      title: "Weight of asphalt per 1,000 ft² at 145 lb/ft³",
      headers: ["Compacted thickness", "Weight of the layer"],
      rows: [
        ["1 inch", "12,083 lb · 6.04 tons"],
        ["2 inches", "24,167 lb · 12.08 tons"],
        ["3 inches", "36,250 lb · 18.13 tons"],
        ["4 inches", "48,333 lb · 24.17 tons"],
      ],
    },
  ),
});
