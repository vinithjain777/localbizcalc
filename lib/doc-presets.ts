import { roadmapGenerators } from "./doc-generator-packs";

export type DocPreset = {
  kind: string;
  title: string;
  partyLabel: string;
  deadlineLabel: string;
  fields: { label: string; value: string }[];
  items: { description: string; quantity: number; price: number }[];
  notes: string;
  terms: string;
  intro: string;
  steps: string[];
  example: string;
  audience: string;
  faq: [string, string][];
};

function section(label: string, value: string) {
  return { label, value };
}

function item(description: string, quantity: number, price: number) {
  return { description, quantity, price };
}

const estimate: DocPreset = {
  kind: "estimate",
  title: "Project estimate",
  partyLabel: "Customer",
  deadlineLabel: "Estimate valid until",
  fields: [
    section(
      "Project details",
      "Prepare and repaint the walls of one home office.",
    ),
    section(
      "Estimated completion date",
      "Allow two working days after the agreed start date.",
    ),
    section(
      "Pricing assumptions",
      "Customer will clear furniture and provide access during working hours.",
    ),
  ],
  items: [
    item("Material · Interior wall paint, gallon", 2, 38),
    item("Labor · Preparation and painting, hour", 8, 45),
  ],
  notes:
    "Illustrative prices. Confirm measurements, rates and finish selections before sending.",
  terms: "Material changes and additional work require written approval.",
  intro:
    "Build an estimate with separate material and labor costs, a completion target and a clear validity date.",
  steps: [
    "Describe the job and enter the customer’s details.",
    "List the quantities you expect to buy and the hours you expect to work.",
    "Set the estimate expiry date and review the customer copy before downloading.",
  ],
  example:
    "Two gallons at $38 and eight hours at $45 give a $436 estimate before discounts and tax.",
  audience:
    "Contractors, repair businesses and freelancers who need to give a customer an early price for a defined job.",
  faq: [
    [
      "Where should I record uncertain quantities?",
      "Describe the allowance and its basis in Pricing assumptions. Replace the allowance when you have a supplier quote or site measurement.",
    ],
    [
      "How can I show labor separately?",
      "Add a labor line, use hours for quantity and enter your hourly selling rate as the unit price.",
    ],
  ],
};

const changeOrder: DocPreset = {
  kind: "change-order",
  title: "Change order",
  partyLabel: "Customer",
  deadlineLabel: "Approval requested by",
  fields: [
    section(
      "Original contract reference",
      "Kitchen refresh · Original agreement no. 104",
    ),
    section(
      "Description of changes",
      "Add a washable backsplash to the prep area at the owner’s request.",
    ),
    section(
      "Schedule changes",
      "Allow one additional installation day after tile delivery.",
    ),
    section("Requested by", "Owner representative"),
    section("Customer approval and date", ""),
    section("Contractor approval and date", ""),
  ],
  items: [
    item("Added backsplash material allowance", 1, 120),
    item("Added installation labor, hour", 4, 55),
  ],
  notes:
    "Illustrative prices. Record the reason, dollar adjustment and schedule impact together.",
  terms: "Confirm approval with both parties before scheduling changed work.",
  intro:
    "Record a requested change against the original contract and show the revised price and schedule.",
  steps: [
    "Identify the underlying agreement and enter its value.",
    "Describe the added or removed work and itemize each adjustment.",
    "Record the schedule effect and identify who must approve the change.",
  ],
  example:
    "An extra $120 in material and four hours at $55 increase an $8,000 contract to $8,340 before tax.",
  audience:
    "Builders, remodelers and project managers documenting client-requested revisions during a job.",
  faq: [
    [
      "What belongs in the contract reference?",
      "Use the original contract number, date and project name so both parties can match the change to the signed agreement.",
    ],
    [
      "How do I describe a timing change?",
      "State the original milestone, the extra time and any event that controls the new date, such as delivery of a selected finish.",
    ],
  ],
};

const generators: Record<string, DocPreset> = {
  "estimate-generator": estimate,
  "quotation-generator": {
    kind: "quotation",
    title: "Quotation",
    partyLabel: "Customer",
    deadlineLabel: "Quotation valid until",
    fields: [
      section("Quoted work", "Supply and install two replacement gate hinges."),
      section(
        "Optional services excluded from total",
        "Gate refinishing is available as a separate quotation.",
      ),
      section(
        "Acceptance terms",
        "Confirm the quotation number and selected work in writing.",
      ),
    ],
    items: [
      item("Heavy-duty gate hinge", 2, 24),
      item("Hinge fitting and alignment", 1, 85),
    ],
    notes:
      "Illustrative prices. Confirm supplier availability before issuing the quotation.",
    terms:
      "Quoted pricing applies to the listed quantities until the validity date.",
    intro:
      "Set out the price for an agreed scope and give your customer a clear deadline and method for acceptance.",
    steps: [
      "Specify the exact goods or services you are quoting.",
      "Set firm unit prices and place optional extras in their own section.",
      "Enter a validity date and explain how the customer can accept.",
    ],
    example:
      "Two hinges at $24 and an $85 fitting charge produce a $133 quotation before tax. Refinishing stays outside that total.",
    audience:
      "Fabricators, suppliers and service businesses quoting a defined item or service.",
    faq: [
      [
        "How do I show an optional service?",
        "Describe it in the optional services section. Move it into the priced items when the customer selects it.",
      ],
      [
        "What should an acceptance instruction include?",
        "Identify the quotation number, who receives the approval and the date through which the quoted price applies.",
      ],
    ],
  },
  "invoice-generator": {
    kind: "invoice",
    title: "Invoice",
    partyLabel: "Bill to",
    deadlineLabel: "Payment due date",
    fields: [
      section(
        "Work or purchase reference",
        "Quarterly equipment service · Visit 02",
      ),
      section("Service period", "Spring service visit"),
    ],
    items: [
      item("Scheduled equipment service", 1, 180),
      item("Replacement filter", 2, 18),
    ],
    notes:
      "Illustrative prices. Reconcile completed work and payments with your records.",
    terms: "Please include the invoice number with payment.",
    intro:
      "Invoice completed work, record payments already received and show the outstanding balance.",
    steps: [
      "Enter the customer, invoice number and due date.",
      "Itemize delivered goods or completed services.",
      "Enter payments received and check the balance and remittance instructions.",
    ],
    example:
      "An invoice for $216 with $60 already paid shows a $156 balance when tax and discounts are zero.",
    audience:
      "Tradespeople, consultants and small businesses collecting payment after delivery.",
    faq: [
      [
        "Where does a deposit go?",
        "Record an applied deposit as an amount already paid. Check that it has only been credited once.",
      ],
      [
        "What payment instructions are helpful?",
        "State the accepted payment method and the invoice reference the customer should include.",
      ],
    ],
  },
  "receipt-generator": {
    kind: "receipt",
    title: "Payment receipt",
    partyLabel: "Received from",
    deadlineLabel: "Reference due date (optional)",
    fields: [
      section("Payment date", ""),
      section("Payment method", "Card"),
      section("Transaction reference", ""),
      section("Related invoice", ""),
    ],
    items: [item("Service call", 1, 95)],
    notes:
      "Illustrative example. Enter the amount actually received and the payment date.",
    terms: "Retain this receipt with the related invoice.",
    intro:
      "Create a dated record of a payment with its method, transaction reference and related work.",
    steps: [
      "Identify the payer and the work or invoice the payment covers.",
      "Enter the payment date, method, reference and actual amount received.",
      "Review the receipt against your payment record and download a copy.",
    ],
    example:
      "A $95 card payment for a service visit can be receipted with the card processor’s transaction reference.",
    audience:
      "Mobile service businesses, repair shops and freelancers acknowledging customer payments.",
    faq: [
      [
        "Can I issue a receipt for a partial payment?",
        "Enter the amount received and identify the invoice or installment it covers in the notes.",
      ],
      [
        "Which card details belong on the receipt?",
        "The payment method and processor reference usually identify the transaction. Keep full card numbers and security codes off the receipt.",
      ],
    ],
  },
  "proposal-generator": {
    kind: "proposal",
    title: "Project proposal",
    partyLabel: "Prepared for",
    deadlineLabel: "Response requested by",
    fields: [
      section(
        "Executive summary",
        "Refresh the storefront graphics ahead of the autumn opening.",
      ),
      section(
        "Client requirements",
        "Use the supplied brand palette and retain visibility through the upper glazing.",
      ),
      section(
        "Project objectives",
        "Help visitors identify the entrance and understand opening hours.",
      ),
      section(
        "Deliverables",
        "Two design concepts, one revision and installation of the approved vinyl graphics.",
      ),
      section(
        "Timeline",
        "Week one for design approval. Week two for fabrication and installation.",
      ),
      section(
        "Next steps",
        "Select a concept and confirm the installation access window.",
      ),
    ],
    items: [
      item("Design and proof preparation", 1, 360),
      item("Fabrication and installation", 1, 640),
    ],
    notes:
      "Illustrative pricing assumes one site and customer-supplied artwork.",
    terms: "Scope, dates and final pricing are subject to written agreement.",
    intro:
      "Turn a client brief into a proposal that connects objectives and deliverables to a timeline and price.",
    steps: [
      "Summarize the customer’s requirements and desired outcome.",
      "Break the proposed work into deliverables, dates and pricing.",
      "Close with the decision or information you need from the customer.",
    ],
    example:
      "A sign studio can propose $360 of design work and $640 of production, with installation scheduled after proof approval.",
    audience:
      "Consultants, design studios and specialty contractors proposing a new engagement.",
    faq: [
      [
        "How detailed should the executive summary be?",
        "One short paragraph can cover the customer’s goal, your approach and the outcome you expect to deliver.",
      ],
      [
        "Where do client dependencies belong?",
        "Record approvals, access and supplied materials in the timeline next to the milestone they affect.",
      ],
    ],
  },
  "purchase-order-generator": {
    kind: "purchase-order",
    title: "Purchase order",
    partyLabel: "Supplier",
    deadlineLabel: "Requested delivery date",
    fields: [
      section("Delivery address", ""),
      section("Delivery contact", ""),
      section(
        "Receiving instructions",
        "Call the site lead before unloading at the designated receiving bay.",
      ),
    ],
    items: [
      item("Interior door handle set, satin finish", 6, 31),
      item("Door stop, matching finish", 6, 5),
    ],
    notes:
      "Illustrative unit prices. Confirm product codes, finish and pack size with the supplier.",
    terms:
      "Reference this purchase order on the delivery note and supplier invoice.",
    intro:
      "Send a supplier an itemized purchase request with quantities, delivery details and a purchase order number.",
    steps: [
      "Enter the supplier and your own purchase order reference.",
      "List the product specification, quantity and agreed unit price.",
      "Set the receiving address, delivery date and unloading instructions.",
    ],
    example:
      "Six handle sets at $31 and six matching stops at $5 give a $216 hardware order before tax.",
    audience:
      "Purchasing leads, workshop owners and contractors ordering stock or project materials.",
    faq: [
      [
        "Where should I put a supplier SKU?",
        "Include it in the item description alongside the size, finish and unit of sale.",
      ],
      [
        "What if the site and billing addresses differ?",
        "Use the delivery address field for the site and keep the purchasing business address in the business details.",
      ],
    ],
  },
  "change-order-generator": changeOrder,
  "work-order-generator": {
    kind: "work-order",
    title: "Work order",
    partyLabel: "Customer",
    deadlineLabel: "Scheduled date",
    fields: [
      section("Job location", ""),
      section(
        "Work description",
        "Replace damaged shelving brackets and rehang the existing shelf.",
      ),
      section("Assigned workers", "Maintenance technician"),
      section(
        "Materials",
        "Two compatible brackets and fixings for the existing wall.",
      ),
      section("Completion status", "Scheduled"),
      section("Completion notes", ""),
    ],
    items: [item("Shelf bracket", 2, 12), item("Technician time, hour", 1, 50)],
    notes: "Illustrative prices. Confirm access and materials before dispatch.",
    terms: "Record additional work and obtain approval before proceeding.",
    intro:
      "Give the crew one work order with the location, assignment, materials and completion status.",
    steps: [
      "Record the job address and a specific description of the work.",
      "Assign the crew, schedule the visit and list the parts to bring.",
      "Update completion status and record any follow-up work.",
    ],
    example:
      "A maintenance supervisor can dispatch a technician with two matching brackets and one budgeted labor hour.",
    audience:
      "Maintenance teams, installers and service dispatchers assigning work in the field.",
    faq: [
      [
        "Where can I add site access information?",
        "Place parking, access hours and the on-site contact in job location or notes.",
      ],
      [
        "What should a closeout note cover?",
        "Record what was completed, any parts actually used and any follow-up that remains for the customer or crew.",
      ],
    ],
  },
  "scope-of-work-generator": {
    kind: "scope-of-work",
    title: "Scope of work",
    partyLabel: "Client",
    deadlineLabel: "Target completion date",
    fields: [
      section(
        "Project overview",
        "Install freestanding storage in the customer’s utility room.",
      ),
      section(
        "Included work",
        "Measure the room, assemble three storage units and arrange them to the approved layout.",
      ),
      section(
        "Excluded work",
        "Painting, electrical changes and disposal of existing furniture.",
      ),
      section(
        "Deliverables",
        "Three assembled storage units and a final walkthrough.",
      ),
      section(
        "Milestones",
        "Site measurement, layout approval, installation and walkthrough.",
      ),
      section(
        "Responsibilities",
        "Customer clears the room. Installer brings tools and verifies the supplied unit sizes.",
      ),
      section(
        "Acceptance criteria",
        "Customer confirms the unit count, placement and finish at walkthrough.",
      ),
    ],
    items: [item("Assembly and placement of storage unit", 3, 65)],
    notes:
      "Illustrative pricing assumes the storage units are supplied by the customer.",
    terms: "Agree scope revisions in writing before changing the work.",
    intro:
      "Define the job boundaries, responsibilities, milestones and acceptance criteria in a printable scope of work.",
    steps: [
      "Describe the intended outcome and list the work included and excluded.",
      "Assign responsibilities and give each deliverable a milestone.",
      "Write observable acceptance criteria and review the scope with the client.",
    ],
    example:
      "A storage installation can include three assembled units while leaving wall painting and furniture disposal outside the agreement.",
    audience:
      "Project managers, trade contractors and independent service providers defining project responsibilities.",
    faq: [
      [
        "How should I write acceptance criteria?",
        "Use an outcome the client can inspect, count or otherwise confirm at a named milestone.",
      ],
      [
        "What belongs in exclusions?",
        "Identify work a client might reasonably expect but that the agreed price and schedule leave outside the project.",
      ],
    ],
  },
  "price-list-maker": {
    kind: "price-list",
    title: "Service price list",
    partyLabel: "Prepared for (optional)",
    deadlineLabel: "Prices valid until",
    fields: [
      section(
        "Product or service categories",
        "Workshop services and on-site visits",
      ),
      section(
        "Pricing basis",
        "Each entry is priced for one unit of the service described.",
      ),
    ],
    items: [
      item("Workshop · Bench inspection, per item", 1, 35),
      item("On-site · Local service call, per visit", 1, 75),
    ],
    notes:
      "Illustrative rates. Specify minimum charges and service-area limits here.",
    terms: "Confirm the work required before agreeing a final job price.",
    intro:
      "Publish a branded list of products or services with categories, unit descriptions and editable prices.",
    steps: [
      "Group offerings by the way customers typically shop for them.",
      "Specify whether each price applies per item, visit, hour or package.",
      "Add your business details and review the validity date before sharing.",
    ],
    example:
      "A repair shop can list a $35 bench inspection and a $75 site visit as separate service options.",
    audience:
      "Repair shops, mobile service providers, studios and suppliers distributing a concise rate sheet.",
    faq: [
      [
        "How do I explain a minimum callout fee?",
        "Write the minimum and what it covers in the pricing basis section or the service description.",
      ],
      [
        "How should I distinguish product variants?",
        "Give each size, finish or service level its own clearly named item and unit price.",
      ],
    ],
  },
};

type EstimateTemplate = Pick<
  DocPreset,
  | "title"
  | "fields"
  | "items"
  | "notes"
  | "intro"
  | "steps"
  | "example"
  | "audience"
  | "faq"
>;

function estimateTemplate(template: EstimateTemplate): DocPreset {
  return {
    ...estimate,
    ...template,
    notes: `Illustrative prices. Replace with your own rates. ${template.notes}`,
  };
}

const templates: Record<string, DocPreset> = {
  "construction-estimate-template": estimateTemplate({
    title: "Construction estimate",
    fields: [
      section(
        "Project details",
        "Frame and finish a non-load-bearing partition in an existing office.",
      ),
      section(
        "Included work",
        "Protect adjacent finishes, construct the partition and leave both faces ready for primer.",
      ),
      section(
        "Estimated completion date",
        "Confirm after site access and material delivery are agreed.",
      ),
    ],
    items: [
      item("Framing lumber and fixings allowance", 1, 160),
      item("Drywall sheet", 6, 16),
      item("Carpentry and finishing labor, hour", 12, 52),
    ],
    notes:
      "Electrical relocation, permits and painting are outside this example scope.",
    intro:
      "Break a small build into trade labor, material quantities and allowances so the customer can see where the project budget goes.",
    steps: [
      "Describe the area to be built and record the drawing or site-visit reference.",
      "Separate fixed quantities from allowances that still need supplier confirmation.",
      "Identify exclusions and update the completion target before issuing the estimate.",
    ],
    example:
      "An office partition with $160 for framing, six $16 drywall sheets and twelve $52 labor hours totals $880 before tax.",
    audience:
      "General contractors and remodeling firms estimating small new-build or alteration packages.",
    faq: [
      [
        "How should I price an unselected finish?",
        "Give the finish a separate allowance, state the assumed quantity and explain when the price will be confirmed.",
      ],
      [
        "Where do I put subcontracted work?",
        "Add a named line for each trade package and state the scope covered by the subcontractor’s quote.",
      ],
    ],
  }),
  "roofing-estimate-template": estimateTemplate({
    title: "Roofing estimate",
    fields: [
      section(
        "Roof area and access",
        "Detached garage with a single gable roof and driveway access.",
      ),
      section(
        "Roofing scope",
        "Remove the existing covering and replace underlayment and shingles. Document any deck repairs separately.",
      ),
      section(
        "Estimated completion date",
        "Reserve the next agreed dry-weather installation window.",
      ),
    ],
    items: [
      item("Architectural shingles, bundle", 18, 39),
      item("Underlayment, roll", 1, 85),
      item("Tear-off and installation labor, hour", 16, 58),
      item("Debris disposal allowance", 1, 145),
    ],
    notes:
      "Verify pitch, penetrations, coverage per bundle and disposal charges on site.",
    intro:
      "Estimate a roof covering replacement with separate lines for tear-off, underlayment, shingle bundles and debris removal.",
    steps: [
      "Record the measured roof sections and access conditions.",
      "Use the selected shingle’s coverage to turn the order quantity into bundles.",
      "Document how concealed decking damage and weather delays will be handled.",
    ],
    example:
      "A detached garage reroof can include 18 shingle bundles and one disposal charge, with deck repairs priced only after inspection.",
    audience:
      "Roofing contractors preparing small replacement and outbuilding roof estimates.",
    faq: [
      [
        "How do I account for shingle waste?",
        "Adjust the bundle order for site measurements, cut patterns and the product’s published coverage. State the order basis in your notes.",
      ],
      [
        "How should I describe hidden damage?",
        "Name the inspection point and explain how the customer will review any additional deck replacement work.",
      ],
    ],
  }),
  "landscaping-estimate-template": estimateTemplate({
    title: "Landscaping estimate",
    fields: [
      section(
        "Site and planting plan",
        "Refresh two front planting beds with mulch and low-growing shrubs.",
      ),
      section(
        "Establishment care",
        "Customer waters new planting after the agreed handover.",
      ),
      section(
        "Estimated completion date",
        "One planned installation visit after plant selection and delivery.",
      ),
    ],
    items: [
      item("Shredded mulch, cubic yard", 3, 47),
      item("Shrub, selected container size", 6, 32),
      item("Bed preparation and planting, crew-hour", 6, 75),
      item("Delivery", 1, 60),
    ],
    notes:
      "Confirm plant species, container sizes, bed access and watering responsibilities.",
    intro:
      "Price landscaping work by bed, plant size, bulk material volume and crew time, with delivery and aftercare recorded separately.",
    steps: [
      "Record bed dimensions and select the planting and mulch specification.",
      "Use supplier units for plants and bulk materials, then add delivery and crew time.",
      "Describe who will water and maintain the planting after handover.",
    ],
    example:
      "Three cubic yards of mulch at $47 and six shrubs at $32 give a $333 material allowance before delivery and planting.",
    audience:
      "Landscape installers and garden maintenance businesses quoting planting-bed refreshes.",
    faq: [
      [
        "How can I show a plant substitution?",
        "Include the proposed species, container size and price, then identify any alternative that needs customer approval.",
      ],
      [
        "Where do access costs belong?",
        "Add a line for extra handling or equipment when the distance from the delivery point changes the labor required.",
      ],
    ],
  }),
  "hvac-estimate-template": estimateTemplate({
    title: "HVAC estimate",
    fields: [
      section(
        "System and location",
        "Service one existing ducted system at the customer’s property.",
      ),
      section(
        "Service scope",
        "Inspect the thermostat, replace the customer-approved filter and test controls.",
      ),
      section(
        "Estimated completion date",
        "One scheduled service visit with access to the equipment and thermostat.",
      ),
    ],
    items: [
      item("Compatible programmable thermostat", 1, 110),
      item("Replacement return-air filter", 1, 24),
      item("Technician time, hour", 2, 85),
      item("Dispatch charge", 1, 40),
    ],
    notes:
      "Confirm thermostat compatibility and filter dimensions. Additional fault-finding requires approval.",
    intro:
      "Quote an HVAC service visit with equipment specifications, technician time, dispatch charges and testing included in the scope.",
    steps: [
      "Identify the existing system and verify replacement part compatibility.",
      "Enter the selected equipment and distinguish dispatch from time on site.",
      "Specify the tests included and how additional repair findings will be quoted.",
    ],
    example:
      "A thermostat upgrade with a $110 control, a $24 filter, two $85 labor hours and $40 dispatch totals $344 before tax.",
    audience:
      "HVAC service contractors estimating maintenance visits, controls replacement and minor repairs.",
    faq: [
      [
        "Where do I put the equipment model?",
        "Record the existing model in the system section and the proposed replacement part number in its priced line.",
      ],
      [
        "Can I separate diagnostic and repair work?",
        "Give each activity a separate line and state which repairs require approval after diagnosis.",
      ],
    ],
  }),
  "painting-estimate-template": estimateTemplate({
    title: "Painting estimate",
    fields: [
      section(
        "Rooms and surfaces",
        "Refresh walls in one bedroom. Trim and ceiling are outside the sample scope.",
      ),
      section(
        "Preparation and finish",
        "Protect floors, fill minor nail holes and apply two finish coats of the agreed color.",
      ),
      section(
        "Estimated completion date",
        "Two visits, subject to product drying times.",
      ),
    ],
    items: [
      item("Interior finish paint, gallon", 2, 44),
      item("Masking and surface preparation supplies", 1, 28),
      item("Preparation and coating, hour", 7, 48),
    ],
    notes:
      "Confirm actual coverage, coat count, sheen and color changes before finalizing.",
    intro:
      "Estimate painting by surface and coat count while keeping preparation, finish materials and application labor visible.",
    steps: [
      "Name each included surface and record its condition.",
      "Confirm the coating system, coverage and number of coats with the selected product.",
      "List the supplies and labor, then describe access and drying intervals.",
    ],
    example:
      "Two gallons at $44, $28 of supplies and seven $48 labor hours give a $452 bedroom painting estimate.",
    audience:
      "Residential painters and decorating contractors preparing room-by-room estimates.",
    faq: [
      [
        "How should I handle a dramatic color change?",
        "Record any additional primer or coat allowance and explain the surface condition behind it.",
      ],
      [
        "Should the trim appear separately?",
        "Give trim, doors and ceilings their own lines when their preparation, coating or inclusion differs from the walls.",
      ],
    ],
  }),
  "cleaning-estimate-template": estimateTemplate({
    title: "Cleaning estimate",
    fields: [
      section(
        "Property and frequency",
        "One-time move-out clean of a vacant two-bedroom unit.",
      ),
      section(
        "Room checklist",
        "Kitchen surfaces, bathroom fixtures, floors and reachable interior glass.",
      ),
      section(
        "Estimated completion date",
        "Schedule after the property is vacant and before key return.",
      ),
    ],
    items: [
      item("Move-out cleaning, person-hour", 6, 36),
      item("Oven interior cleaning", 1, 40),
      item("Cleaning consumables allowance", 1, 16),
    ],
    notes:
      "Confirm appliance interiors, access to utilities and the condition of each room.",
    intro:
      "Define a cleaning visit by room, frequency, staff hours and selected add-ons, with a checklist customers can review.",
    steps: [
      "Choose the service frequency and record the condition of the property.",
      "Estimate person-hours and list any selected appliance or specialty cleaning.",
      "Review the room checklist and confirm the access window with the customer.",
    ],
    example:
      "Two cleaners for three hours each use six person-hours. At $36 per person-hour the base labor is $216.",
    audience:
      "Cleaning crews quoting end-of-tenancy work, deep cleans and recurring service visits.",
    faq: [
      [
        "How do I distinguish a first clean from recurring work?",
        "Name the visit type on each line and describe which tasks repeat at the regular service price.",
      ],
      [
        "What if the customer adds an appliance?",
        "Add the appliance as a separate priced service and include it in the room checklist.",
      ],
    ],
  }),
  "plumbing-estimate-template": estimateTemplate({
    title: "Plumbing estimate",
    fields: [
      section(
        "Fixture and location",
        "Replace an existing kitchen mixer faucet in an accessible sink cabinet.",
      ),
      section(
        "Included work",
        "Isolate the supply, remove the old fixture, connect the replacement and check for leaks.",
      ),
      section(
        "Estimated completion date",
        "One appointment after fixture selection and shutoff access are confirmed.",
      ),
    ],
    items: [
      item("Kitchen mixer faucet allowance", 1, 135),
      item("Flexible supply connector", 2, 14),
      item("Plumbing labor, hour", 2, 79),
    ],
    notes:
      "Review the condition of shutoffs and connections. Cabinet alterations are outside this example.",
    intro:
      "Build a plumbing estimate around the fixture, access conditions, connection parts and labor needed for the visit.",
    steps: [
      "Name the fixture and inspect the existing supply and isolation points.",
      "Separate customer-selected fixtures from connectors and other installation parts.",
      "Document testing, access assumptions and the appointment window.",
    ],
    example:
      "One $135 faucet, two $14 connectors and two hours at $79 produce a $321 fixture replacement estimate.",
    audience:
      "Service plumbers and maintenance businesses pricing fixture replacements and small repairs.",
    faq: [
      [
        "How do I quote a customer-supplied fixture?",
        "Remove its purchase cost, identify the fixture in the scope and price the installation labor and supplied connection parts.",
      ],
      [
        "How should I handle damaged isolation valves?",
        "Describe the visible condition and state how the customer will approve any additional valve replacement.",
      ],
    ],
  }),
  "handyman-estimate-template": estimateTemplate({
    title: "Handyman estimate",
    fields: [
      section(
        "Task list",
        "Adjust two sticking cabinet doors and install one customer-supplied curtain rod.",
      ),
      section(
        "Site assumptions",
        "All tasks take place at one property during one visit.",
      ),
      section("Estimated completion date", "One agreed half-day appointment."),
    ],
    items: [
      item("Cabinet door adjustment", 2, 28),
      item("Curtain rod installation", 1, 58),
      item("Small hardware and anchors allowance", 1, 12),
    ],
    notes:
      "Confirm wall construction, hardware on hand and the exact repair list.",
    intro:
      "Group several small repairs into one visit while showing the price and assumptions for each task.",
    steps: [
      "Walk through the punch list and record the quantity of each repair.",
      "Identify which fixtures the customer supplies and which hardware you bring.",
      "Set the visit window and record how extra tasks will be priced.",
    ],
    example:
      "Two $28 adjustments, a $58 installation and a $12 hardware allowance total $126 for the sample visit.",
    audience:
      "Handyman businesses and property maintenance teams pricing multi-task service calls.",
    faq: [
      [
        "How do I show a minimum visit charge?",
        "State the minimum and the work or time it covers so the same labor does not appear twice.",
      ],
      [
        "What if the customer adds another task on site?",
        "Write down its scope and price and confirm the change with the customer before starting the additional task.",
      ],
    ],
  }),
  "flooring-estimate-template": estimateTemplate({
    title: "Flooring estimate",
    fields: [
      section(
        "Rooms and finish",
        "Install click-lock plank flooring in one rectangular room with a measured 180 sq ft floor area.",
      ),
      section(
        "Layout and substrate assumptions",
        "Straight lay over a prepared substrate. Confirm moisture and flatness requirements for the selected product.",
      ),
      section(
        "Estimated completion date",
        "Agree the installation date after site checks and any required acclimation.",
      ),
    ],
    items: [
      item("Plank flooring, 20 sq ft carton", 10, 58),
      item("Flooring installation, sq ft", 180, 3.25),
      item("Doorway transition strip", 1, 26),
    ],
    notes:
      "Confirm carton coverage, trim lengths, doorway transitions and any subfloor preparation.",
    intro:
      "Quote purchased flooring by carton and installation by measured floor area, with explicit layout and substrate assumptions.",
    steps: [
      "Measure each room and establish the total installation area.",
      "Allow for cuts and round the material order up to full cartons.",
      "Price installation against the agreed area, then add transitions, trim and preparation.",
    ],
    example:
      "A 180 sq ft floor with a 10% allowance needs 198 sq ft of material. Ten 20 sq ft cartons cover the order. Labor can be priced on the measured 180 sq ft.",
    audience:
      "Flooring installers preparing plank, laminate and other boxed flooring estimates.",
    faq: [
      [
        "Why do purchased and installed areas differ?",
        "Cuts, layout and pack rounding can increase the purchased area. Use the measured floor area for labor when that matches the customer agreement.",
      ],
      [
        "How should I show subfloor preparation?",
        "Give leveling, repairs or removal work its own priced line and state which site conditions the allowance covers.",
      ],
    ],
  }),
  "change-order-template": {
    ...changeOrder,
    title: "Contract change order",
    fields: [
      section(
        "Original contract reference",
        "Unit 4 fit-out · Agreement CO-14",
      ),
      section(
        "Description of changes",
        "Substitute moisture-resistant board for the original lining in the utility alcove.",
      ),
      section(
        "Cost basis",
        "Incremental upgrade cost only. Original lining allowance is already included in the contract.",
      ),
      section(
        "Schedule changes",
        "Add one working day for delivery before lining the alcove.",
      ),
      section("Customer approval and date", ""),
      section("Contractor approval and date", ""),
    ],
    items: [
      item("Board upgrade price difference, sheet", 8, 9),
      item("Additional handling labor, hour", 2, 48),
    ],
    notes:
      "Illustrative prices. Attach or reference the customer’s selection and confirm the current contract value.",
    intro:
      "Document a material substitution or field revision with its original agreement reference, incremental cost, timing and approval record.",
    steps: [
      "Identify the contract and describe the original allowance or specification.",
      "Price only the difference caused by the revision and record its schedule effect.",
      "Review the revised contract value and complete the dated approval fields.",
    ],
    example:
      "An $8,500 contract increases by $72 in board upgrades and $96 in handling. With zero tax and discounts, the revised value is $8,668.",
    audience:
      "Renovation contractors and fit-out teams recording a product upgrade after the original contract has been agreed.",
    faq: [
      [
        "Should the full replacement product price appear?",
        "If the original contract already includes the base product, price the difference or clearly itemize the credit and replacement so the base allowance is counted once.",
      ],
      [
        "What if the change has no schedule impact?",
        "Record that the agreed completion date still applies and identify any approval deadline required to preserve it.",
      ],
    ],
  },
};

type RoadmapSeed = {
  slug: string; title: string; scope: string; assumption: string; measure: string;
  lines: [string, number, number][]; excludes: string; intro: string;
  sample: string; audience: string; faq: [string, string][];
};
const roadmapSeeds: RoadmapSeed[] = [
  {
    slug: "carpentry-estimate-template", title: "Carpentry estimate", scope: "Build and fit three wall-mounted storage shelves in one room.", assumption: "Existing wall can accept the selected fixings; verify stud locations and finish before ordering.", measure: "Measure shelf spans, depth and the wall substrate before pricing boards and brackets.",
    lines: [["Finished shelf boards", 3, 42], ["Wall brackets and fixings, set", 3, 18], ["Cutting and installation labor, hour", 5, 55]],
    excludes: "Painting, electrical relocation and concealed wall repairs are outside the sample scope.", intro: "Price a small carpentry installation with separate lumber, hardware and fitting labor.", sample: "Three shelf boards, three bracket sets and five labor hours", audience: "Carpenters and fit-out contractors quoting built-in or site-fitted timber work.",
    faq: [["Should cuts be listed separately?", "Include routine cutting in labor, or add a distinct line when a supplier charges for machining."], ["What if the wall needs reinforcement?", "State that as a separate assessed item before confirming the fixed price."]],
  },
  {
    slug: "concrete-estimate-template", title: "Concrete estimate", scope: "Place one measured garden-path slab with prepared subgrade.", assumption: "Allow for a single accessible pour and confirm slab depth, reinforcement and finishing requirements on site.", measure: "Measure length, width and depth, then calculate volume with an explicit order allowance.",
    lines: [["Ready-mix concrete, cubic yard", 3, 145], ["Subgrade preparation, hour", 4, 58], ["Place and finish concrete, hour", 6, 62]],
    excludes: "Engineering design, permits, pumping and unforeseen excavation are not included in the sample.", intro: "Quote a simple concrete pour by ordered volume, preparation time and finishing labor.", sample: "Three cubic yards, four preparation hours and six finishing hours", audience: "Concrete contractors preparing a scope and budget for a small flatwork pour.",
    faq: [["Is ordered volume the same as geometric volume?", "Ordered volume may include a chosen allowance and supplier minimum; show both in your working notes."], ["Where does reinforcement go?", "Add reinforcement as its own measured material and installation line if included."]],
  },
  {
    slug: "decking-estimate-template", title: "Decking estimate", scope: "Replace the walking surface on an existing rectangular deck.", assumption: "Existing framing is serviceable after inspection; selected boards suit the joist layout.", measure: "Record deck dimensions, board width, spacing and stock lengths before counting boards.",
    lines: [["Deck surface board", 28, 19], ["Exterior screws, box", 2, 34], ["Remove and fit surface, hour", 12, 58]],
    excludes: "Framing repairs, railing changes, footings and permits are separate from this surface-only example.", intro: "Separate deck surface boards, fasteners and installation labor while stating framing assumptions.", sample: "Twenty-eight boards, two screw boxes and twelve labor hours", audience: "Deck builders and repair crews quoting a surface replacement.",
    faq: [["Do board counts include a cutting allowance?", "Record the chosen allowance in the quantity notes and verify stock lengths against the layout."], ["How are hidden framing defects handled?", "Exclude unseen repairs or state a separate approval process for discovered work."]],
  },
  {
    slug: "drywall-estimate-template", title: "Drywall estimate", scope: "Board and finish both faces of one non-load-bearing partition.", assumption: "Framing is complete, square and ready for board; openings are confirmed from the drawing.", measure: "Measure each face, deduct openings and round the sheet order to whole boards.",
    lines: [["Gypsum board sheet", 12, 18], ["Joint compound, bucket", 2, 28], ["Hang and finish board, hour", 14, 49]],
    excludes: "Framing, insulation, primer and paint are excluded unless added as priced lines.", intro: "Price sheets, finishing materials and labor for a defined drywall surface.", sample: "Twelve sheets, two compound buckets and fourteen labor hours", audience: "Drywall installers preparing a room or partition estimate.",
    faq: [["Should both partition faces be measured?", "Yes, when both receive board; list any face that remains unfinished as an exclusion."], ["Is paint included?", "No. Add primer and finish paint with their own quantities and scope if requested."]],
  },
  {
    slug: "electrical-estimate-template", title: "Electrical estimate", scope: "Replace four existing light fittings using the present circuit locations.", assumption: "Power can be isolated safely and existing wiring is suitable after inspection by a qualified installer.", measure: "Record each fitting location, product specification and access condition before quoting.",
    lines: [["Customer-selected light fitting allowance", 4, 65], ["Connection accessories, set", 4, 8], ["Licensed installation labor, hour", 6, 85]],
    excludes: "New circuits, panel upgrades, concealed rewiring and inspection fees are not included.", intro: "Prepare a fitting-replacement estimate with equipment allowances and qualified labor separated.", sample: "Four light fittings, four accessory sets and six labor hours", audience: "Electrical contractors quoting a defined fitting replacement, subject to local licensing requirements.",
    faq: [["Can an allowance cover an unselected fitting?", "Yes. State the assumed unit price and revise it when the customer approves a product."], ["Does this template approve the wiring?", "No. A qualified installer must assess site conditions and applicable rules."]],
  },
  {
    slug: "fencing-estimate-template", title: "Fencing estimate", scope: "Install one straight backyard fence run with one pedestrian gate.", assumption: "Boundary, utilities, grade and access are confirmed before post-hole work.", measure: "Measure each straight run and gate position, then count end, corner and gate posts once.",
    lines: [["Fence post", 8, 27], ["Fence panel", 6, 72], ["Pedestrian gate assembly", 1, 180], ["Post setting and panel labor, hour", 12, 56]],
    excludes: "Surveying, permit fees, demolition and difficult ground conditions require separate review.", intro: "Itemize posts, infill panels, gate hardware and installation time for a stated fence layout.", sample: "Eight posts, six panels, one gate and twelve labor hours", audience: "Fence installers quoting runs with a clearly located gate.",
    faq: [["How should a shared corner be counted?", "Count the physical corner post once even when two straight runs meet there."], ["Does this estimate establish a legal boundary?", "No. Confirm boundaries and permissions independently before construction."]],
  },
  {
    slug: "masonry-estimate-template", title: "Masonry estimate", scope: "Build a short non-load-bearing block garden screen.", assumption: "Foundation and reinforcement design are supplied separately for site conditions.", measure: "Measure wall face area, opening sizes and course height before ordering blocks and mortar.",
    lines: [["Concrete masonry block", 120, 2.6], ["Mortar bag", 8, 12], ["Lay block and finish joints, hour", 16, 60]],
    excludes: "Structural design, footing excavation, reinforcement and coatings are excluded.", intro: "List masonry units, mortar and laying labor with a clear boundary around structural work.", sample: "One hundred twenty blocks, eight mortar bags and sixteen labor hours", audience: "Masonry contractors pricing a small non-load-bearing wall package.",
    faq: [["Can block count use gross wall area?", "Deduct openings and account for block format, joint dimensions and waste."], ["Is the footing included?", "No. Add a separately specified footing line only after its design is established."]],
  },
  {
    slug: "pressure-washing-estimate-template", title: "Pressure washing estimate", scope: "Clean one accessible driveway and adjacent paved path.", assumption: "A suitable water connection and drainage route are available; sensitive finishes are identified before work.", measure: "Measure the washable surface and record stains, access and runoff constraints.",
    lines: [["Surface cleaning, sq ft", 800, 0.28], ["Pre-treatment supply allowance", 1, 35], ["Setup and containment labor, hour", 2, 48]],
    excludes: "Oil remediation, sealing, paint removal and wastewater permits are outside this sample.", intro: "Quote a measured washing area with separate treatment and site setup allowances.", sample: "Eight hundred square feet, one treatment allowance and two setup hours", audience: "Exterior cleaning businesses estimating paved-surface washing.",
    faq: [["Should heavily stained sections have one rate?", "Give difficult areas a separate line or describe the stain allowance clearly."], ["Where do runoff controls belong?", "State the expected containment method and add its cost if required for the site."]],
  },
  {
    slug: "siding-estimate-template", title: "Siding estimate", scope: "Replace siding on one accessible exterior wall face.", assumption: "Underlying sheathing is sound; trim and flashing details are confirmed before ordering.", measure: "Measure wall area, deduct openings and record product coverage and stock length.",
    lines: [["Siding carton", 12, 95], ["Flashing and trim allowance", 1, 210], ["Removal and installation labor, hour", 18, 62]],
    excludes: "Hidden sheathing repair, scaffolding and insulation upgrades are separate work.", intro: "Price siding by product packaging with trim, flashing and installation labor shown separately.", sample: "Twelve cartons, one trim allowance and eighteen labor hours", audience: "Exterior contractors quoting a single-wall siding replacement.",
    faq: [["Should I order from net area alone?", "Apply a cutting allowance and round to supplier packages after subtracting measured openings."], ["What if sheathing damage is discovered?", "Record and approve a separate change before expanding the scope."]],
  },
  {
    slug: "tile-estimate-template", title: "Tile estimate", scope: "Tile one bathroom floor with a straight layout and specified grout.", assumption: "Substrate is prepared and meets the selected tile system's flatness and moisture requirements.", measure: "Measure net floor area, tile size, pattern and supplier carton coverage.",
    lines: [["Floor tile carton", 8, 58], ["Thinset and grout allowance", 1, 95], ["Tile setting labor, hour", 14, 64]],
    excludes: "Waterproofing, substrate repair, demolition and specialty trim are separate items.", intro: "Separate tile cartons, setting materials and labor with an explicit substrate assumption.", sample: "Eight tile cartons, one setting-material allowance and fourteen labor hours", audience: "Tile setters pricing a defined floor layout and finish.",
    faq: [["Does carton count include cuts?", "Apply the planned cutting allowance before rounding to whole cartons."], ["Is waterproofing included?", "No. Specify and price it separately where required by the assembly."]],
  },
];
const tradeTemplates: Record<string, DocPreset> = Object.fromEntries(
  roadmapSeeds.map((s) => [s.slug, estimateTemplate({
    title: s.title,
    fields: [section("Job scope", s.scope), section("Site and product assumptions", s.assumption), section("Estimated completion", "Confirm after measurements, product selection and site access are agreed.")],
    items: s.lines.map(([description, quantity, price]) => item(description, quantity, price)),
    notes: s.excludes, intro: s.intro,
    steps: [s.measure, "Replace sample quantities and rates with site measurements and supplier quotes.", "Review exclusions, dates and customer details before issuing the PDF."],
    example: `${s.sample} total $${s.lines.reduce((sum, [, quantity, price]) => sum + quantity * price, 0).toLocaleString("en-US")} in the editable sample before tax.`,
    audience: s.audience, faq: s.faq,
  })]),
);

const businessTemplates: Record<string, DocPreset> = {
  "plumbing-invoice-template": {
    kind: "invoice", title: "Plumbing invoice", partyLabel: "Bill to", deadlineLabel: "Payment due date",
    fields: [
      section("Service address", ""),
      section("Visit date and work order", "WO-104"),
      section("Work completed", "Replaced two worn faucet supply lines in the upstairs bathroom."),
      section("Service notes", "Customer reviewed the completed work at the end of the visit."),
    ],
    items: [
      item("Service call and travel", 1, 65),
      item("Plumber labor, hour", 1.5, 90),
      item("Faucet supply line, each", 2, 15),
    ],
    notes: "Replace the sample work, quantities and charges with the actual service record.",
    terms: "Please quote the invoice number with payment.",
    intro: "Bill a plumbing visit with a service call, labor hours, replacement parts and a payment credit.",
    steps: [
      "Enter the billing contact and service address, then reference the work order and visit date.",
      "Record the completed repair. Replace the example rates, time and installed parts.",
      "Apply any prior payment once, confirm the due date and check the PDF balance.",
    ],
    example: "A $65 call plus 1.5 hours at $90 and two $15 lines totals $230. With no discount or tax, a $50 deposit leaves $180 due.",
    audience: "Plumbers and service teams billing a completed visit to a homeowner, landlord or property manager.",
    faq: [
      ["What if the call fee includes the first hour?", "Describe the included time on the service line and bill only additional hours separately."],
      ["Where do I put a deposit?", "Record it under Amount paid. Avoid adding the same payment as a negative parts or labor line."],
      ["How do I bill a landlord for a tenant visit?", "Put the responsible payer under Bill to and the repair location in Service address."],
    ],
  },
  "work-estimate-template": estimateTemplate({
    title: "Work estimate",
    fields: [section("Work requested", "Adjust two sticking interior doors and replace one damaged hinge."), section("Visit assumptions", "Customer provides clear access to the doors."), section("Completion target", "One visit after the hardware is confirmed.")],
    items: [item("Service visit and setup", 1, 45), item("Door adjustment labor, hour", 2, 60), item("Replacement hinge", 1, 15)],
    notes: "Door replacement and repainting are outside this estimate.",
    intro: "Estimate a short repair visit with separate callout, labor and parts charges.",
    steps: ["Describe the repair and access conditions.", "Enter the visit charge, expected hours and parts.", "Confirm exclusions and the estimate expiry date."],
    example: "A $45 visit, two hours at $60 and a $15 hinge total $180 before tax.",
    audience: "Handymen and local repair businesses pricing single-visit work.",
    faq: [["Where should travel go?", "Include it in the visit charge or add a separate travel line."], ["What if the repair needs a second visit?", "Describe the first visit’s scope and price follow-up work separately."]],
  }),
  "contractor-estimate-template": estimateTemplate({
    title: "Contractor estimate",
    fields: [section("Project and site access", "Refresh the reception area while the office remains open."), section("Work by phase", "Protect occupied areas, complete finish repairs, clean up and walk through with the site contact."), section("Allowance approval", "Confirm the specified trim and final supplier price before ordering.")],
    items: [item("Site protection and cleanup", 1, 160), item("Finish material allowance", 1, 340), item("Finish installation labor, hour", 16, 65)],
    notes: "The material allowance will be reconciled against the approved selection.",
    intro: "Prepare a contractor estimate with phased work, site access requirements and a material allowance.",
    steps: ["Record working hours and access restrictions.", "Price each phase and identify allowances separately.", "State how the customer will approve changes."],
    example: "Site protection at $160, a $340 allowance and sixteen hours at $65 total $1,540 before tax.",
    audience: "General contractors coordinating labor and materials at occupied sites.",
    faq: [["How do I identify an allowance?", "Name it separately and state what quantity or selection it covers."], ["What belongs in a change order?", "Record the approved scope, price and schedule change against the original estimate."]],
  }),
  "job-estimate-template": estimateTemplate({
    title: "Job estimate",
    fields: [section("Job location and quantities", "Clean 1,200 square feet of office flooring during a weekend visit."), section("Job assumptions", "Customer clears desks and provides water and power."), section("Completion target", "Finish in one scheduled shift.")],
    items: [item("Floor cleaning, square foot", 1200, 0.22), item("Spot treatment allowance", 1, 45), item("After-hours access charge", 1, 60)],
    notes: "Furniture moving, carpet repairs and permanent stain removal require separate assessment.",
    intro: "Turn measured job quantities into a customer estimate with unit rates and optional charges.",
    steps: ["Measure the billable area or count the units.", "Enter unit prices and fixed charges on separate lines.", "Review site assumptions and send the dated estimate."],
    example: "Cleaning 1,200 square feet at $0.22 plus $45 for treatment and $60 for access totals $369 before tax.",
    audience: "Cleaning, maintenance and property service businesses quoting measured work.",
    faq: [["Can I mix unit and fixed charges?", "Yes. Enter the measured quantity on unit-rate lines and use quantity one for fixed charges."], ["Where do I put an area deduction?", "Use the net billable area and explain any deduction in the job assumptions."]],
  }),
  "construction-proposal-template": {
    ...generators["proposal-generator"],
    title: "Construction proposal",
    fields: [section("Project objective", "Update the staff break room in an occupied office."), section("Scope and milestones", "Confirm finishes, protect adjacent rooms, install cabinets and complete a punch-list walkthrough."), section("Site responsibilities", "Client coordinates access and clears the work area before mobilization."), section("Acceptance", "Confirm cabinet operation and finish against the approved product schedule.")],
    items: [item("Mobilization and protection", 1, 450), item("Cabinet supply and installation", 1, 2900), item("Closeout and walkthrough", 1, 250)],
    notes: "Illustrative rates. Plumbing, electrical work and permits are outside the sample scope.",
    intro: "Present a construction proposal with work milestones, site responsibilities and an itemized price.",
    steps: ["Describe the project outcome and work phases.", "Record exclusions and assign site responsibilities.", "Review milestones and acceptance before issuing the proposal."],
    example: "A $450 mobilization, $2,900 cabinet package and $250 closeout total $3,600 before tax.",
    audience: "Construction firms proposing small renovation projects.",
    faq: [["How do I show work sequence?", "List the milestones in order and identify approvals or deliveries that affect the start."], ["Where should exclusions appear?", "List them in the proposal notes or add an exclusions section to the scope."]],
  },
  "scope-of-work-template": {
    ...generators["scope-of-work-generator"],
    title: "Scope of work template",
    fields: [section("Project outcome", "Prepare one vacant storefront for the next tenant."), section("Included work", "Clean glazing, remove loose debris and wash accessible floors."), section("Excluded work", "Sign removal, repairs and disposal of fixtures."), section("Client responsibilities", "Provide keys and confirm the areas available for cleaning."), section("Acceptance criteria", "Walk through the premises and check each listed area against the completion checklist.")],
    items: [item("Storefront preparation visit", 1, 260)],
    notes: "The sample price is illustrative. Agree any extra work separately before it begins.",
    intro: "Define the job boundaries, client responsibilities and observable acceptance criteria in an editable scope of work.",
    steps: ["Describe the outcome the client expects.", "List included work, exclusions and responsibilities.", "Agree how completed work will be checked."],
    example: "A storefront scope can include washing the floor and glazing while leaving fixture disposal to the client.",
    audience: "Local service teams and project leads documenting what a job includes.",
    faq: [["How specific should acceptance criteria be?", "List observable checks a client and crew can verify together."], ["Where do I record a client responsibility?", "Add it under Client responsibilities and include a deadline if it affects the work."]],
  },
  "service-proposal-template": {
    ...generators["proposal-generator"],
    title: "Service proposal",
    deadlineLabel: "Proposal valid until",
    fields: [section("Service goal", "Keep a shared office ready for staff each Monday."), section("Visit schedule and deliverables", "Clean common areas weekly and send a checklist to the office contact."), section("Service boundaries", "Window washing and deep carpet cleaning are priced separately."), section("Review and renewal", "Review service quality after the first four visits and agree any schedule changes.")],
    items: [item("Scheduled cleaning visit", 4, 115), item("Initial setup and walkthrough", 1, 90)],
    notes: "Sample pricing covers the first four visits and one setup charge.",
    intro: "Offer a recurring service with a clear visit schedule, deliverables and first-period pricing.",
    steps: ["Summarize the customer’s needs and service frequency.", "Separate recurring visit rates from initial setup fees.", "State review timing and what work is quoted separately."],
    example: "Four visits at $115 plus a $90 setup fee total $550 before tax for the first service period.",
    audience: "Cleaning, maintenance and other local businesses proposing recurring work.",
    faq: [["How should I show the renewal rate?", "State the continuing visit rate and frequency separately from the first-period total."], ["What if a visit must be rescheduled?", "Record how much notice is needed and how a replacement visit will be agreed."]],
  },
};

export const roadmapTemplates = { ...tradeTemplates, ...businessTemplates };

export const docPresets: Record<string, DocPreset> = {
  ...generators,
  ...roadmapGenerators,
  ...templates,
  ...roadmapTemplates,
};
