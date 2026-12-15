import { count, n, pct, pos } from "../../calc-fields";
import { bars, cost, job, price, waste } from "./job-tools";

const group = "Landscaping & earthwork";
const earth = {
  title: "FHWA · Earthwork volumes and shrink/swell factors",
  url: "https://highways.fhwa.dot.gov/federal-lands/pddm/dpg/earthwork-design",
};
export const calcs = [
  job({
    id: "aggregate",
    name: "Aggregate",
    group,
    related: ["gravel-size-chart", "gravel", "excavation"],
    description:
      "Convert a compacted aggregate volume to loose volume, delivery weight and truckloads using a supplier density and payload.",
    fields: [
      [
        pos("V", "Compacted volume", 10, "yard"),
        "Measure the finished layer volume after compaction.",
      ],
      [
        pos("D", "Loose bulk density", 100, "density"),
        "Use the loose density for the material and moisture level quoted.",
      ],
      [
        pos("P", "Payload per truck", 12, "tonnage"),
        "Enter the carrier’s usable weight capacity per load.",
      ],
      [
        pct("E", "Extra loose volume (%)", 20),
        "Enter the additional loose volume needed per 100 units of compacted fill.",
      ],
      price("Aggregate rate", 30, "tonPrice"),
      price("Delivery per trip", 80, undefined, "tripPrice"),
    ],
    secondary: "Order weight",
    source: earth,
    formula:
      "Increase finished volume by the loose-volume percentage. Multiply loose cubic feet by lb/ft³ and divide by 2,000 for short tons. In metric, divide cubic meters times kg/m³ by 1,000.",
    equations: [
      ["Loose volume", "V(1+E/100)"],
      ["Truckloads (metric)", "\\lceil V(1+E/100)D/(1000P)\\rceil"],
    ],
    example:
      "10 yd³ plus 20% gives 12 yd³. At 100 lb/ft³ that weighs 16.2 short tons, requiring two 12-ton trips. At $30/ton and $80/trip the total is $646.",
    reference: [
      "Loose yd³ at 100 lb/ft³",
      "Short tons",
      [
        ["1", "1.35"],
        ["5", "6.75"],
        ["10", "13.5"],
      ],
    ],
    interpretation:
      "Order the calculated weight and confirm the number of trips with the carrier.",
    limits:
      "Includes material by weight and whole trips. Truck body volume, minimum charges and placement are excluded.",
    mistakes: [
      "Using solid rock density",
      "Using shrinkage as the extra loose percentage",
      "Charging for full payloads on a partial final trip",
    ],
    faq: [
      [
        "Is a 20% loss the same as 20% extra?",
        "A loss of 20% of loose volume requires 25% extra because 1 ÷ 0.8 = 1.25.",
      ],
      [
        "Why might I need another truck?",
        "A bulky product can fill the truck body before reaching its weight limit.",
      ],
    ],
    solve(c) {
      const loose = c.num("V") * (1 + c.num("E") / 100);
      const tons = loose * c.num("D") * (c.metric ? 1 / 1000 : 27 / 2000);
      const trips = c.ceil(tons / c.num("P"));
      c.line("Loose volume", loose, c.unit("yard"));
      c.line("Order weight", tons, c.unit("tonnage"));
      c.line("Truckloads", trips);
      c.step(
        `Increase ${c.f(c.num("V"))} by ${c.num("E")}% to get ${c.f(loose)} ${c.unit("yard")}. Round the weight divided by payload up to ${trips} trips.`,
      );
      cost(
        c,
        ["Aggregate", tons, c.unit("tonnage"), c.num("price")],
        ["Haul", trips, "trips", c.num("tripPrice")],
      );
      return bars(
        "Compacted and loose volumes",
        "The loose order includes the extra volume before compaction.",
        ["Finished", c.num("V")],
        ["Loose", loose],
      );
    },
  }),
  job({
    id: "gravel-driveway",
    name: "Gravel Driveway",
    group,
    related: ["aggregate", "gravel-size-chart", "excavation"],
    description:
      "Price a two-layer gravel driveway with separate base and surface depths, extra loose material and delivered volume rates.",
    fields: [
      [
        pos("L", "Driveway length", 90, "length"),
        "Measure the driveway centerline from entrance to end.",
      ],
      [
        pos("W", "Average width", 12, "length"),
        "Use an average width for a gently varying drive.",
      ],
      [
        n("B", "Base depth", 6, "depth"),
        "Enter zero if retaining all of the existing base.",
      ],
      [
        pos("S", "Surface depth", 3, "depth"),
        "Enter only the finished top layer thickness.",
      ],
      waste,
      price("Base rate", 35, "yardPrice", "basePrice"),
      price("Surface rate", 45, "yardPrice"),
    ],
    secondary: "Total loose gravel",
    source: earth,
    formula:
      "Multiply footprint by each finished depth in matching units. Apply the extra allowance to each layer, then price the two loose volumes separately.",
    equations: [
      ["Base volume", "LW B(1+w)"],
      ["Surface volume", "LW S(1+w)"],
    ],
    example:
      "A 90 × 12 ft drive with 6 in of base and 3 in of surface needs 20 and 10 yd³ respectively. With 10% extra, 22 yd³ at $35 plus 11 yd³ at $45 costs $1,265.",
    reference: [
      "Depth over 108 ft²",
      "Volume before extra",
      [
        ["3 in", "1 yd³"],
        ["6 in", "2 yd³"],
        ["9 in", "3 yd³"],
      ],
    ],
    interpretation:
      "Send the separate layer quantities to the supplier, especially if the stone grades differ.",
    limits:
      "Uniform rectangular layers with one shared allowance. Excludes grading, fabric, drainage and labor. Depths are user specifications.",
    mistakes: [
      "Counting the surface twice",
      "Entering total depth as base",
      "Ignoring extra parking bays",
    ],
    faq: [
      [
        "Can I estimate resurfacing only?",
        "Set base depth to zero and enter the new top layer.",
      ],
      [
        "What if the layers compact differently?",
        "Use zero extra here and run each finished volume through the aggregate calculator separately.",
      ],
    ],
    solve(c) {
      const factor = (c.us("L") * c.us("W") * c.up) / 324;
      const base = c.out("yard", factor * c.us("B")),
        top = c.out("yard", factor * c.us("S"));
      const unit = c.unit("yard");
      c.line("Base order", base, unit);
      c.line("Surface order", top, unit);
      c.line("Total loose gravel", base + top, unit);
      c.step(
        `Apply ${c.v.waste}% extra to each layer, then add ${c.f(base)} and ${c.f(top)} ${unit}.`,
      );
      cost(
        c,
        ["Base", base, unit, c.num("basePrice")],
        ["Surface", top, unit, c.num("price")],
      );
      return bars(
        "Layer volumes",
        "Both layers cover the same footprint.",
        ["Base", base],
        ["Surface", top],
      );
    },
  }),
  job({
    id: "excavation",
    name: "Excavation",
    group,
    related: ["aggregate", "cubic-yards", "concrete-footing"],
    description:
      "Estimate bank volume, loose spoil, haul trips and disposal cost for a trench with parallel ends and a trapezoidal cross section.",
    fields: [
      [
        pos("L", "Trench length", 54, "length"),
        "Measure the horizontal length between the end faces.",
      ],
      [
        pos("B", "Bottom width", 2, "length"),
        "Read bottom width from the excavation plan.",
      ],
      [
        pos("T", "Top width", 4, "length"),
        "Measure the full width across the top.",
      ],
      [
        pos("H", "Depth", 3, "length"),
        "Use vertical depth for a constant section.",
      ],
      [
        pct("S", "Swell (%)", 25, 300),
        "Enter the loose volume increase relative to undisturbed soil.",
      ],
      [
        pos("V", "Loose volume per trip", 10, "yard"),
        "Use a hauler-confirmed load volume for this soil.",
      ],
      price("Disposal rate", 15, "yardPrice"),
      price("Haul per trip", 100, undefined, "tripPrice"),
    ],
    secondary: "Loose spoil",
    source: earth,
    formula:
      "Average the top and bottom widths, multiply by depth and length, then apply the swell percentage to the bank volume.",
    equations: [
      ["Bank volume", "LH(B+T)/2"],
      ["Loose volume", "LH(B+T)(1+S/100)/2"],
    ],
    example:
      "54 ft × 3 ft deep × 3 ft average width = 486 ft³ or 18 yd³. At 25% swell the spoil is 22.5 yd³, requiring three 10 yd³ loads.",
    reference: [
      "Swell on 20 bank yd³",
      "Loose yd³",
      [
        ["10%", "22"],
        ["20%", "24"],
        ["30%", "26"],
      ],
    ],
    interpretation: "Use bank volume for the cut and loose volume for hauling.",
    limits:
      "Volume estimate for a supplied section. Excludes excavation labor, backfill and weight limits. A qualified professional must specify excavation protection and geometry.",
    mistakes: [
      "Using only top width",
      "Adding swell twice",
      "Ignoring retained spoil",
    ],
    faq: [
      ["Can I estimate a rectangular cut?", "Use equal top and bottom widths."],
      [
        "Why does the spoil occupy more space?",
        "Disturbing soil can open voids. Enter a project-specific swell estimate.",
      ],
    ],
    solve(c) {
      if (c.num("T") < c.num("B"))
        throw Error("Top width: enter at least the bottom width.");
      const bank = c.out(
        "yard",
        (c.us("L") * c.us("H") * (c.us("B") + c.us("T"))) / 54,
      );
      const loose = bank * (1 + c.num("S") / 100),
        trips = c.ceil(loose / c.num("V")),
        unit = c.unit("yard");
      c.line("Bank volume", bank, unit);
      c.line("Loose spoil", loose, unit);
      c.line("Trips", trips);
      c.step(
        `${c.f(bank)} ${unit} × ${c.f(1 + c.num("S") / 100)} gives ${c.f(loose)} ${unit}. Divide by ${c.v.V} and round up for trips.`,
      );
      cost(
        c,
        ["Disposal", loose, unit, c.num("price")],
        ["Hauling", trips, "trips", c.num("tripPrice")],
      );
      return bars(
        "Volume after digging",
        "Loose spoil includes the specified swell.",
        ["Bank", bank],
        ["Loose", loose],
      );
    },
  }),
  job({
    id: "post-hole-concrete",
    name: "Post Hole Concrete",
    group,
    related: ["fence", "concrete", "concrete-footing"],
    description:
      "Estimate concrete bags and cost for round holes around square posts, subtracting embedded post volume before adding waste.",
    fields: [
      [
        pos("D", "Hole diameter", 12, "small"),
        "Measure across the inside of the round hole.",
      ],
      [
        pos("S", "Square post side", 4, "small"),
        "Measure the actual side of the square post.",
      ],
      [
        pos("H", "Concrete fill height", 2, "length"),
        "Measure only the filled depth surrounding the post.",
      ],
      [
        count("N", "Number of holes", 6),
        "Count identical holes with a post through the entire pour.",
      ],
      [
        pos("Y", "Mixed yield per bag", 0.375, "volume"),
        "Use mixed volume on the bag label.",
      ],
      waste,
      price("Price per bag", 7),
    ],
    source: {
      title: "QUIKRETE · Fast-Setting Concrete Mix yield",
      url: "https://www.quikrete.com/construction-products-guide/-/assets/files/data_sheet-fast%20setting%20concrete%20mix%201004-50.pdf",
    },
    secondary: "Bags required",
    formula:
      "Subtract square post area from circular hole area in matching units. Multiply by fill height and count. Add extra concrete before rounding the combined bag count up.",
    equations: [
      ["Net volume", "NH(\\pi D^2/4-S^2)"],
      ["Bags", "\\lceil NH(\\pi D^2/4-S^2)(1+w)/Y\\rceil"],
    ],
    example:
      "Six 12 in holes with 4 in square posts and 2 ft of fill use about 8.091 ft³. Adding 10% and dividing by 0.375 ft³ per bag gives 24 bags.",
    reference: [
      "Net ft³ with 10% extra to add",
      "Bags at 0.375 ft³",
      [
        ["1", "3"],
        ["2", "6"],
        ["3", "9"],
      ],
    ],
    interpretation:
      "Buy the combined whole bag count if leftover mix can be shared across holes.",
    limits:
      "Centered square posts in uniform cylinders. Excludes gravel, below-post pads and structural sizing. Verify the approved details separately.",
    mistakes: [
      "Using nominal post dimensions",
      "Including a gravel layer",
      "Checking side length instead of diagonal fit",
    ],
    faq: [
      [
        "Why must the hole exceed the diagonal?",
        "All four square corners must fit inside the circle.",
      ],
      [
        "Does bag weight determine yield?",
        "Use the mixed yield for the specific product. Equal weights can give different volumes.",
      ],
    ],
    solve(c) {
      const d = c.us("D") / 12,
        s = c.us("S") / 12;
      if (s * Math.SQRT2 >= d)
        throw Error("Hole diameter: allow more than the post diagonal.");
      const volume = c.out(
        "volume",
        ((Math.PI * d * d) / 4 - s * s) * c.us("H") * c.num("N"),
      );
      const bags = c.ceil((volume * c.up) / c.num("Y"));
      c.line("Net concrete", volume, c.unit("volume"));
      c.line("With extra", volume * c.up, c.unit("volume"));
      c.line("Bags required", bags);
      c.step(
        `Subtract the embedded posts. Multiply ${c.f(volume)} by ${c.f(c.up)} and divide by ${c.f(c.num("Y"))} per bag, rounding up.`,
      );
      cost(c, ["Concrete", bags, "bags", c.num("price")]);
      return bars(
        "Cross-sectional areas",
        "Post area is excluded from the pour.",
        ["Hole", (Math.PI * d * d) / 4],
        ["Post", s * s],
        ["Concrete", (Math.PI * d * d) / 4 - s * s],
      );
    },
  }),
  job({
    id: "raised-garden-bed",
    name: "Raised Garden Bed",
    group,
    related: ["topsoil", "mulch", "cubic-feet"],
    description:
      "Split raised bed fill between soil and compost, round separate bag sizes up and estimate the combined purchase cost.",
    fields: [
      [
        pos("L", "Inside length", 8, "length"),
        "Measure between the inner faces of the end boards.",
      ],
      [
        pos("W", "Inside width", 4, "length"),
        "Measure the clear width inside the frame.",
      ],
      [
        pos("H", "New fill depth", 12, "depth"),
        "Measure from existing fill to the desired soil line.",
      ],
      [count("N", "Beds", 1), "Count equal beds."],
      [
        pct("C", "Compost share (%)", 25),
        "Choose your own volume split for the intended mix.",
      ],
      [pos("A", "Soil per bag", 2, "volume"), "Read soil bag volume."],
      [pos("B", "Compost per bag", 1, "volume"), "Read compost bag volume."],
      price("Soil per bag", 5),
      price("Compost per bag", 4, undefined, "compostPrice"),
    ],
    advanced: ["A", "B"],
    secondary: "Total fill",
    source: {
      title: "University of Minnesota Extension · Raised bed gardens",
      url: "https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/raised-bed-gardens",
    },
    formula:
      "Calculate the internal fill volume in consistent units. Allocate the compost fraction first and assign the remainder to soil. Round each product up separately.",
    equations: [
      ["Soil bags", "\\lceil NLWH(1-C/100)/A\\rceil"],
      ["Compost bags", "\\lceil NLWHC/(100B)\\rceil"],
    ],
    example:
      "An 8 × 4 ft bed filled 1 ft deep needs 32 ft³. At 25% compost, buy eight 1 ft³ compost bags and twelve 2 ft³ soil bags.",
    reference: [
      "Depth in an 8 × 4 ft bed",
      "Total fill",
      [
        ["6 in", "16 ft³"],
        ["9 in", "24 ft³"],
        ["12 in", "32 ft³"],
      ],
    ],
    interpretation:
      "Use the bag counts for purchasing and the unrounded component volumes for mixing.",
    limits:
      "Rectangular fill only. Excludes settling, frame materials, delivery and any recommendation for plant-specific soil composition.",
    mistakes: [
      "Measuring outside edges",
      "Filling to the rim unintentionally",
      "Treating bag weight as volume",
    ],
    faq: [
      ["How do I top up an existing bed?", "Enter the missing depth only."],
      [
        "Can I use a premixed soil?",
        "Set compost to zero and enter the premixed bag volume and price as soil.",
      ],
    ],
    solve(c) {
      const fill = c.out(
        "volume",
        (c.us("L") * c.us("W") * c.us("H") * c.num("N")) / 12,
      );
      const compost = (fill * c.num("C")) / 100,
        soil = (fill * (100 - c.num("C"))) / 100;
      c.line("Total fill", fill, c.unit("volume"));
      c.line("Soil volume", soil, c.unit("volume"));
      c.line("Compost volume", compost, c.unit("volume"));
      const a = c.ceil(soil / c.num("A")),
        b = c.ceil(compost / c.num("B"));
      c.line("Soil bags", a);
      c.line("Compost bags", b);
      c.step(
        `Split ${c.f(fill)} ${c.unit("volume")} at ${c.v.C}% compost. Round each volume divided by its bag size up separately.`,
      );
      cost(
        c,
        ["Soil", a, "bags", c.num("price")],
        ["Compost", b, "bags", c.num("compostPrice")],
      );
      return bars(
        "Fill mix",
        "The bars compare unpackaged volumes.",
        ["Soil", soil],
        ["Compost", compost],
      );
    },
  }),
];
