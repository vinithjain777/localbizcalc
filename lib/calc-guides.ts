import { extras } from "./extras";

type CalculatorGuide = {
  formula: string;
  example: string;
  steps: string[];
  limits: string;
  faq: [string, string][];
};

export const calcGuides: Record<string, CalculatorGuide> = {
  "drywall-calculator": {
    formula:
      "For a rectangular room, wall area equals twice the sum of length and width, multiplied by height. For separate walls, add each width times height. Subtract openings, add the ceiling if selected, then multiply by 1 plus the waste rate. Divide by one sheet’s face area and round up to a whole sheet.",
    example:
      "A 12 × 10 ft room with 8 ft walls has 352 sq ft of wall surface. One 3 × 7 ft door reduces that to 331 sq ft. With the ceiling excluded and 10% waste, allow 364.1 sq ft. Twelve 4 × 8 ft sheets cover the order, costing $192 at $16 each.",
    steps: [
      "Choose units and measure the room or measure each wall separately.",
      "Enter the openings and decide whether to cover the ceiling.",
      "Set the sheet size, cutting allowance and quoted sheet price. Review the rounded order quantity.",
    ],
    limits:
      "The area calculation assumes one layer on each selected face. Separate walls with different board types or thicknesses into their own estimates. Sheet orientation, joints and usable offcuts affect the final takeoff.",
    faq: [
      [
        "How do I count both faces of a partition?",
        "Include each face among the wall measurements. Deduct openings from each face you plan to board.",
      ],
      [
        "Why can the purchased area exceed the waste-adjusted area?",
        "The result rounds the order up to whole sheets. Multiplying the sheet count by its face area gives the area available on site.",
      ],
    ],
  },
  "fence-calculator": {
    formula:
      "Break each run into uninterrupted stretches at gates and corners. Divide a stretch by the chosen spacing and round up to determine whole spans. A straight open stretch needs one more post than spans. Count a shared corner once. Calculate panels or pickets and rails along the fenced lengths, then apply the corresponding unit prices.",
    example:
      "A straight 48 ft run with no gate, 8 ft sections and 8 ft post spacing has six sections and seven posts. At two rails per section it needs twelve rails. Posts at $18 and rails at $9 contribute $234 before panels or pickets.",
    steps: [
      "Measure each run between changes of direction. Mark the positions and widths of gates.",
      "Enter panel length, post spacing, rail count and the width and spacing of pickets.",
      "Review the end and corner post counts against your sketch, then enter supplier prices.",
    ],
    limits:
      "The count assumes the selected components can span the entered distances. Gate hardware, bracing, footings and stepped sections on slopes can change the purchase list. Check those details against the chosen fence system.",
    faq: [
      [
        "What changes when a gate sits in the middle of a run?",
        "The opening removes infill and divides the fence into separate stretches. The posts at its edges must also suit the gate hardware.",
      ],
      [
        "How do I handle an L-shaped boundary?",
        "Measure the two legs separately and identify the common corner. A post at that corner can serve both legs if the fence design allows it.",
      ],
    ],
  },
  "tile-calculator": {
    formula:
      "Multiply the surface length by its width and add the waste allowance. Divide by the face area of one tile to get the minimum whole-tile count. Divide that count by the number of tiles per carton and round up for a full-box order.",
    example:
      "A 12 × 10 ft floor covers 120 sq ft. With 10% waste, twelve-inch square tiles require 132 pieces. At twelve tiles per box, the order is eleven boxes, or $264 at $24 per box.",
    steps: [
      "Measure the tiled surface and confirm the unit printed on the tile packaging.",
      "Enter tile dimensions, pieces per box and an allowance that suits the layout.",
      "Choose the supplier’s pricing basis and check the box total before ordering.",
    ],
    limits:
      "This estimate uses nominal tile face area. Border patterns, narrow cuts, mixed tile sizes and replacement stock can change the allowance. For mosaics, enter the dimensions of the sheet being sold.",
    faq: [
      [
        "Which dimensions should I enter for a mosaic?",
        "Use the coverage dimensions of one mesh-backed sheet and the number of sheets per carton. The individual mosaic pieces are already included.",
      ],
      [
        "Why do tile and carton quantities differ?",
        "The minimum tile count covers the adjusted area. A full-carton purchase can supply extra pieces when that count does not divide evenly by the carton size.",
      ],
    ],
  },
  "flooring-calculator": {
    formula:
      "Add the rectangular floor areas, apply the waste percentage, then divide the result by the coverage printed on one box. Round the box count up. Keep the measured floor area available for labor priced by installed area.",
    example:
      "Two rooms measuring 12 × 10 ft and 10 × 8 ft total 200 sq ft. With 10% waste you need 220 sq ft. A product covering 20 sq ft per box requires eleven boxes. At $3 per sq ft for material and $2 per installed sq ft, the estimated total is $1,060.",
    steps: [
      "Measure each room separately and divide any L-shaped floor into rectangles.",
      "Choose the material and enter coverage from the product label.",
      "Add waste, material pricing and installation pricing. Compare the box count with the supplier quote.",
    ],
    limits:
      "Use one flooring product per calculation. Mixing box sizes or prices requires separate orders. Underlayment, trim, removal and transitions may need additional estimate lines.",
    faq: [
      [
        "What goes in box coverage?",
        "Enter the floor area one unopened box covers. The product label typically lists this separately from the dimensions of an individual plank.",
      ],
      [
        "Can I add a hallway to the same estimate?",
        "Add it as another rectangle when it uses the same product. Measure overlapping doorways once so the room totals share a consistent boundary.",
      ],
    ],
  },
  "decking-calculator": {
    formula:
      "The board face width and the gap together determine how many board rows fit across the deck. The deck length determines the decking needed along those rows. Apply the cutting allowance, convert the material quantity to stock boards and round the purchase up.",
    example:
      "For a 12 × 8 ft deck, orient 12 ft boards along the 12 ft side. With 5½ in faces and ¼ in gaps, sixteen rows cover 91¾ in, so the 96 in width requires a seventeenth row. With no waste added and boards at $20 each, allow $340 for decking.",
    steps: [
      "Enter deck length along the direction of the boards and width across the rows.",
      "Use actual board face width, stock length and the specified gap.",
      "Review the board count and check where each cut and board end will fall on your plan.",
    ],
    limits:
      "Use this material estimator for decking surfaces. Structural sizing, framing, connections and footing design require separate plans. Diagonal boards and picture-frame borders need their own cut layout.",
    faq: [
      [
        "Should I use nominal lumber width?",
        "Use the actual face width supplied for the product. The repeated difference between nominal and face width can change the number of rows.",
      ],
      [
        "Does the board total include framing?",
        "It covers the surface boards entered here. Price joists, beams, posts, fasteners and stairs separately.",
      ],
    ],
  },
  "concrete-calculator": {
    formula:
      "A rectangular section uses length × width × depth. A circular slab or column uses π × radius² × depth or height. Add the section volumes and the waste allowance. Divide by the manufacturer’s mixed yield per bag and round up, or apply a ready-mix price per unit volume.",
    example:
      "A 10 × 12 ft slab poured 6 in deep needs 60 cu ft before waste, about 2.22 cu yd. If the selected mix yields 0.50 cu ft per bag, buy 120 bags with a zero waste allowance. At $6 per bag the estimate is $720.",
    steps: [
      "Choose a shape for each part of the pour and enter dimensions in the labeled units.",
      "Check overlaps where slabs meet footings, then set a waste allowance.",
      "Enter the mixed yield from your chosen bag or the supplier’s volume price.",
    ],
    limits:
      "Depth is assumed uniform within each section. Measurements taken before excavation can differ from the final formwork. Short-load fees, pump charges, reinforcement and finishing labor need separate prices.",
    faq: [
      [
        "Which bag yield should I use?",
        "Use the volume of mixed concrete that one bag produces, as stated on its label or data sheet. Bag weight alone does not determine that volume.",
      ],
      [
        "How do I include a thickened edge?",
        "Enter the slab at its regular thickness, then enter just the additional depth of the edge as a separate section. Account for corner overlaps once.",
      ],
    ],
  },
  "roofing-calculator": {
    formula:
      "Multiply each horizontal projected area, including its overhang, by the pitch factor. For a rise of r units per 12 units of run, the factor is √(1 + (r/12)²). Add the sloped areas, then allow for waste and round up to whole bundles using their published coverage. One roofing square equals 100 sq ft.",
    example:
      "A 30 × 20 ft horizontal footprint with a uniform 6-in-12 pitch and no overhang has about 670.82 sq ft of roof surface, or 6.71 roofing squares. With zero waste and 32 sq ft of coverage per bundle, the material order is 21 bundles.",
    steps: [
      "Measure the horizontal footprint of each section and record the pitch.",
      "Include the eave projection once and check that roof sections cover distinct areas.",
      "Enter waste and bundle coverage for your selected roofing product.",
    ],
    limits:
      "Each section assumes one uniform pitch. Dormers, intersecting valleys, irregular outlines and mixed pitches need separate measurements. Ridge caps, flashing, underlayment and other accessories need their own takeoff.",
    faq: [
      [
        "Do I enter the measured slope length?",
        "Use horizontal plan dimensions. The pitch factor converts projected area into sloped surface area.",
      ],
      [
        "Is one bundle always one-third of a roofing square?",
        "Coverage varies by product. Read the installed coverage stated by the manufacturer and enter that figure.",
      ],
    ],
  },
  "paint-calculator": {
    formula:
      "Multiply the room perimeter by the wall height and subtract the areas of openings. Multiply the paintable area by the number of coats, then divide by the coverage per gallon or liter to estimate liquid volume.",
    example:
      "A 12 × 10 ft room with 8 ft walls provides 352 sq ft of wall area. Openings totaling 32 sq ft leave 320 sq ft. Two coats at 320 sq ft per gallon require 2 gallons, costing $80 at $40 per gallon.",
    steps: [
      "Measure room dimensions and the openings you intend to leave unpainted.",
      "Choose the number of coats and enter the coverage printed on the paint container.",
      "Check the estimated volume and plan the container sizes available in your color.",
    ],
    limits:
      "Coverage changes with surface porosity, texture, application method and color change. Calculate different finishes and primers separately. The volume estimate may require rounding to available container sizes.",
    faq: [
      [
        "Should I deduct a door that will also be painted?",
        "Deduct it from the wall paint calculation if it receives a different finish. Measure its painted faces separately when ordering the door finish.",
      ],
      [
        "Where can I find coverage per coat?",
        "Check the paint label or product data sheet for area per gallon or liter. A test patch can help refine that value on textured or porous surfaces.",
      ],
    ],
  },
  "carpet-calculator": {
    formula:
      "Multiply room length by width for installed floor area. Roll width determines the number of full-width strips needed across the room. Each strip consumes a length of roll, so the purchased area can exceed the installed area even before adding cutting waste.",
    example:
      "A 10 × 18 ft room has 180 sq ft of floor. Running a 12 ft wide roll along the 18 ft dimension takes 216 sq ft of carpet before waste. At $3 per sq ft that cut costs $648.",
    steps: [
      "Measure the room along the intended roll direction and across it.",
      "Enter the stocked roll width, cutting allowance and quoted carpet and fitting prices.",
      "Check the cut lengths and proposed seam placement with your installer.",
    ],
    limits:
      "A rectangular layout provides a starting quantity. Pattern repeats, pile direction, seams and reuse of remnants between rooms can change the order. Stairs and irregular alcoves require their own cutting plan.",
    faq: [
      [
        "Why is the estimated carpet area larger than my floor?",
        "A supplier cuts material from a fixed-width roll. A strip that is trimmed at the wall still consumes the entire width of that part of the roll.",
      ],
      [
        "Can I rotate the carpet to reduce waste?",
        "Compare both orientations when the product and room allow it. Match pile direction and check seam locations before selecting the cut plan.",
      ],
    ],
  },
  "material-cost-calculator": {
    formula:
      "For each line, multiply the measured quantity by 1 plus the waste rate, then multiply by unit price. Combine the item amounts and the entered shipping and tax charges to obtain the order total.",
    example:
      "Twenty boards at $8 each with a 10% allowance cost $176. Four boxes of screws at $12 each add $48. With $25 shipping and zero tax entered, the estimated total is $249.",
    steps: [
      "Give each material its own line and use the unit in which the supplier prices it.",
      "Enter measured quantities, prices and waste allowances.",
      "Add shipping and your quoted tax, then review the itemized costs before carrying them into an estimate.",
    ],
    limits:
      "Quantity allowances can be fractional. Adjust the purchase quantity to a supplier’s pack size or minimum order where necessary. Use a quoted tax treatment and add any delivery constraints separately.",
    faq: [
      [
        "Should I enter price per board or price per bundle?",
        "Match the price to the quantity unit. For a supplier selling bundles, enter the number of bundles and the price of one bundle.",
      ],
      [
        "How should I handle a supplier’s delivery charge?",
        "Enter a shared shipment charge once. When several suppliers make separate deliveries, use their quoted charges to build the shipping total.",
      ],
    ],
  },
  "markup-calculator": {
    formula:
      "Selling price equals cost × (1 + markup rate). To work backward from a selling price, subtract cost to find profit and divide profit by cost for markup. Profit margin uses selling price as its denominator.",
    example:
      "An $80 cost with a 25% markup gives a $100 selling price and $20 profit. That profit is 25% of the $80 cost and 20% of the $100 sale.",
    steps: [
      "Enter the cost of supplying the item or service.",
      "Choose a target markup to price the sale, or supply the known selling price for a reverse calculation.",
      "Read the profit amount and compare the markup and margin percentages before quoting.",
    ],
    limits:
      "The result covers the costs you enter. Include relevant labor and overhead in your cost basis when the quote needs to recover them. A zero cost leaves percentage markup undefined.",
    faq: [
      [
        "What markup gives a 25% gross margin?",
        "With a positive cost, a 25% margin requires a markup of about 33.33%. For example, $75 of cost on a $100 sale leaves $25 of profit.",
      ],
      [
        "Can I use an agreed price to find my markup?",
        "Enter the agreed selling price and your cost. The difference is the profit amount, which the reverse calculation expresses as a percentage of cost.",
      ],
    ],
  },
  "profit-margin-calculator": {
    formula:
      "Gross profit equals revenue minus cost. Divide gross profit by revenue for gross margin and by cost for markup. For a target margin below 100%, required selling price equals cost divided by 1 minus the desired margin rate.",
    example:
      "Revenue of $1,000 against $750 of costs yields $250 gross profit, a 25% gross margin and about 33.33% markup. To earn a 40% gross margin on the same cost, the selling price must reach $1,250.",
    steps: [
      "Enter revenue and matching costs from the same job or accounting period.",
      "Set the gross margin you want to explore.",
      "Compare the actual gross profit with the selling price required for your target.",
    ],
    limits:
      "Gross margin reflects the costs entered and can differ from net margin after other expenses. A percentage with a zero denominator has no defined value. A positive cost cannot support a 100% margin at a finite selling price.",
    faq: [
      [
        "What does a negative margin mean?",
        "Costs exceed revenue for the inputs entered. Review whether the revenue and costs cover the same scope and period.",
      ],
      [
        "Why is the required selling price higher than cost plus the target percentage?",
        "A target margin reserves a fraction of the eventual sale. For a 40% margin, costs must fit into the remaining 60% of the selling price.",
      ],
    ],
  },
  "labor-cost-calculator": {
    formula:
      "Direct wages combine regular hours at the base wage and overtime hours at the selected overtime rate across the crew. Add employer costs, benefits and overhead to get total labor cost. Divide total cost by all crew-hours worked for the effective hourly cost.",
    example:
      "Two workers each working eight regular hours at $25 per hour produce sixteen crew-hours and $400 in direct wages. With no overtime or other employment costs entered, the effective hourly cost is $25.",
    steps: [
      "Enter crew size and hours for one worker over the estimate period.",
      "Specify the base wage, overtime inputs and employer expenses that apply to that crew.",
      "Review both direct wages and the effective cost per crew-hour before pricing the job.",
    ],
    limits:
      "The crew shares the entered wage and schedule. Calculate groups with different pay rates separately. Use employment costs and overtime assumptions applicable to the job and pay period.",
    faq: [
      [
        "What is a crew-hour in this result?",
        "Each hour worked by one person counts once. Three people working four hours each contribute twelve hours to the cost calculation.",
      ],
      [
        "How can I estimate a mixed crew?",
        "Calculate each group with the same wage and schedule, then add the group totals. This preserves the effect of different rates and overtime hours.",
      ],
    ],
  },
  "hourly-rate-calculator": {
    formula:
      "Add desired annual income and annual business expenses for the revenue target. Billable hours equal working weeks × hours per week × billable utilization. Divide the revenue target by billable hours for the required hourly rate.",
    example:
      "An income target of $60,000 and $12,000 in expenses require $72,000 of annual revenue. Working 48 weeks at 40 hours and billing 75% of that time produces 1,440 billable hours. The required rate is $50 per billable hour, averaging $6,000 in revenue per calendar month.",
    steps: [
      "Enter the annual income you want the business to support and its annual running expenses.",
      "Set a realistic working year and typical weekly hours.",
      "Estimate how much working time can be billed and use the rate to check your revenue target.",
    ],
    limits:
      "The estimate depends on your ability to invoice and collect for the expected hours. Seasonal gaps, uncollected invoices and variable expenses can change the rate needed.",
    faq: [
      [
        "Where should I account for time spent preparing estimates?",
        "Include that time in your working hours and reduce billable utilization for hours you expect to spend on unpaid administration and sales.",
      ],
      [
        "How should I allow for vacation?",
        "Reduce the working weeks to the number you expect to work. Use weekly working hours for a typical week during that period.",
      ],
    ],
  },
  "freelance-rate-calculator": {
    formula:
      "Build an annual revenue target from income, business expenses and the selected reserve and profit assumptions. Divide by the billable hours available after time off. The daily rate scales the hourly rate to a working day, and the monthly revenue target spreads annual revenue across twelve months.",
    example:
      "A freelancer targeting $48,000 of income with $12,000 of annual expenses needs $60,000 before any reserve or added profit. With 1,200 billable hours available, the minimum hourly rate is $50 and the average monthly revenue target is $5,000.",
    steps: [
      "List the annual income and expenses your work needs to cover.",
      "Estimate billable time after vacation and allow for unpaid business activity.",
      "Enter your own tax reserve and profit target. Review the hourly and daily rates against your booking pattern.",
    ],
    limits:
      "These figures support business planning. Tax liability depends on personal and business circumstances. Use an independently established reserve and update your estimate when billable time or expenses change.",
    faq: [
      [
        "Should the billable time include prospecting?",
        "Count time you can charge to clients. Allow separately for prospecting, invoicing, training and other unpaid work when estimating availability.",
      ],
      [
        "Can I use this hourly rate for a fixed-price job?",
        "Multiply the rate by the expected billable hours, then review project-specific expenses and scope risk before agreeing on the fee.",
      ],
    ],
  },
  "project-cost-calculator": {
    formula:
      "Add materials, labor, equipment, subcontractors and transportation for direct cost. Include overhead and contingency to build the project cost, then multiply by 1 plus the markup rate for a suggested selling price. Estimated profit equals selling price minus project cost.",
    example:
      "Materials of $2,400, labor of $1,600, equipment of $500, subcontractors of $300 and transport of $200 total $5,000. With zero overhead and contingency and a 20% markup, the quote is $6,000. Estimated profit is $1,000, about 16.67% of the sale.",
    steps: [
      "Collect cost estimates for the same project scope and enter them by category.",
      "Enter overhead and a contingency allowance for uncertainty.",
      "Choose a markup, then check the resulting selling price and estimated profit margin.",
    ],
    limits:
      "The result is a planning estimate based on entered costs. A contingency is an allowance for uncertainty, and actual cost depends on how much of it the job uses. Review changes in scope before issuing the final quote.",
    faq: [
      [
        "Where should I enter hired machinery?",
        "Use the equipment category for a rental you pay directly. When machinery is already covered by a subcontractor’s lump-sum quote, keep that cost on the subcontract line.",
      ],
      [
        "How does markup affect the project’s gross margin?",
        "Markup is applied to project cost. Dividing the resulting profit by selling price gives the gross margin, so a 20% markup on cost produces a margin of about 16.67%.",
      ],
    ],
  },
};
for (const x of extras) calcGuides[x.id + "-calculator"] = x.guide;
