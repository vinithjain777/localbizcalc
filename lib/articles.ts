export type Article = {
  title: string;
  intro: string;
  sections: { heading: string; body: string }[];
  related: string[];
};

export const guideSlugs = [
  "measuring-materials",
  "pricing-a-project",
  "estimate-to-invoice",
] as const;

export const articles: Record<string, Article> = {
  "measuring-materials": {
    title: "Measure a room and build a material list",
    intro:
      "A flooring order starts with the surface you need to cover and ends with the cartons your supplier can deliver. Keep both quantities on your takeoff.",
    sections: [
      {
        heading: "Sketch the shape before measuring",
        body: "Draw the room from above and mark alcoves, cabinets and doorways. Split an L-shaped room into rectangles that meet edge to edge. Write the length and width inside each rectangle, using the same unit throughout. Identify any area that will keep its existing finish.",
      },
      {
        heading: "Separate measured area from order quantity",
        body: "Suppose a main room measures 12 by 14 feet and an adjoining alcove measures 4 by 6 feet. Their combined area is 168 + 24 = 192 square feet. An illustrative 10% cutting allowance raises the order target to 211.2 square feet. At 20 square feet per carton, round up to 11 cartons. The delivered coverage is 220 square feet.",
      },
      {
        heading: "Use the supplier’s selling unit",
        body: "At an illustrative $46 per carton, those 11 cartons cost $506 before delivery and tax. Enter 11 cartons at $46 each in the material cost calculator. Set the waste allowance on that line to zero because the carton count already includes it. Keep the original 192 square feet for an installer who bills by area laid.",
      },
      {
        heading: "Check the cuts against the room",
        body: "Review plank direction, thresholds and the manufacturer’s stagger instructions. A narrow last row or a run of small alcoves can change how many offcuts you reuse. Confirm the final carton size and shade or lot requirements with the supplier before ordering.",
      },
    ],
    related: [
      "/flooring-calculator",
      "/material-cost-calculator",
      "/templates/flooring-estimate-template",
    ],
  },
  "pricing-a-project": {
    title: "Turn a job cost into a selling price",
    intro:
      "Build a cost sheet that shows what you expect to spend, what you need to recover and how much profit the proposed price leaves.",
    sections: [
      {
        heading: "Put each cost on one line",
        body: "Use supplier quotes for materials, including freight. Multiply expected crew hours by your loaded labor rate and include equipment hire and subcontractor quotes. Note whether each line already includes overhead. A loaded rate that includes the same overhead allowance as the project total can count the expense twice.",
      },
      {
        heading: "Choose your pricing basis",
        body: "Imagine $1,200 in materials, $680 in labor and $120 in rental charges. With an additional $200 allowance for overhead, the cost basis is $2,200. A 25% markup adds $550 and gives a selling price of $2,750. Dividing the $550 profit by $2,750 gives a 20% margin. To target a 25% margin on the same costs, divide $2,200 by 0.75 for a price of $2,933.33.",
      },
      {
        heading: "Price the uncertainty explicitly",
        body: "Write down which quantities came from a site visit and which depend on conditions you cannot inspect yet. For example, quote a specified area of floor preparation and state the unit price for extra preparation approved by the customer. Record a contingency separately from profit so you can see the effect when costs change.",
      },
      {
        heading: "Review the customer’s copy",
        body: "Set out the work, the included materials, the price and the period for which the estimate is valid. Check the customer-facing total against the cost sheet and record the version you send. Tax treatment depends on the transaction and location. Enter the rate that applies to the job after checking the applicable rules.",
      },
    ],
    related: [
      "/project-cost-calculator",
      "/labor-cost-calculator",
      "/markup-calculator",
      "/estimate-generator",
    ],
  },
  "estimate-to-invoice": {
    title: "Carry an approved estimate through to an invoice",
    intro:
      "An estimate describes planned work. An invoice records the amount due for an agreed stage or completed job. Use a document number to keep each step traceable.",
    sections: [
      {
        heading: "Save the estimate the customer approved",
        body: "Give the estimate its own number, issue date and validity date. List quantities, units, inclusions and exclusions so you can identify later changes. Download the agreed version as a PDF and keep the approval alongside it. A browser draft can change as you continue editing.",
      },
      {
        heading: "Record the difference when scope changes",
        body: "Reference the original estimate or contract number on a change order. Describe the added or removed work, its cost and any effect on completion. For an illustrative $2,400 job with an approved $180 addition, the revised price is $2,580 before any applicable tax. Save the change approval with the original documents.",
      },
      {
        heading: "Prepare the bill for the agreed stage",
        body: "Transfer the estimate to the invoice generator and review the items against the work actually billable. Assign an invoice number, enter the issue and due dates, and reference the approved change. If $600 was already paid against the $2,580 total, record it as an amount paid. In this example the balance is $1,980.",
      },
      {
        heading: "Match the receipt to the payment",
        body: "Once funds arrive, record the payment date, amount, method and invoice reference on the receipt. For a partial payment, show just the amount received and retain the outstanding balance on your invoice records. Download the final documents and store them with your job files.",
      },
    ],
    related: [
      "/estimate-generator",
      "/change-order-generator",
      "/invoice-generator",
      "/receipt-generator",
    ],
  },
  "privacy-policy": {
    title: "Privacy policy",
    intro:
      "Draft for review before publication. This notice describes how the tools handle project details, local drafts and optional measurement.",
    sections: [
      {
        heading: "What stays in your browser",
        body: "The calculators use values you enter on your device. The document editor assembles the preview and PDF in your browser, including any customer information, logo and prices you add. A transfer between tools uses browser storage. A downloaded PDF goes to the location your browser uses for downloads.",
      },
      {
        heading: "Draft storage and removal",
        body: "A saved draft belongs to the browser profile and site address in which you created it. Another person using that profile may be able to open it. Use the draft deletion control or clear this site’s browser data to remove stored drafts. Downloaded files and copies already shared must be managed separately.",
      },
      {
        heading: "Website delivery and optional measurement",
        body: "Your browser contacts the hosting provider to request a page and its assets. The provider can receive technical information such as an IP address and the requested path. Optional analytics is disabled by default and requires configuration and the applicable consent. Measurement events identify tool actions. Customer details, document contents and search text are excluded from those events.",
      },
      {
        heading: "Advertising and email",
        body: "Advertising is disabled by default. If you choose to email the operator, the message, your address and any attachments pass through the email providers involved. Before public launch, the operator should identify its contact address, hosting and optional service providers, applicable retention periods and privacy request procedures in this notice.",
      },
    ],
    related: ["/contact", "/affiliate-disclosure"],
  },
  "terms-of-use": {
    title: "Terms of use",
    intro:
      "Draft for review before publication. These terms describe use of the free calculators, templates and document generators.",
    sections: [
      {
        heading: "Using the tools",
        body: "You can calculate a quantity, prepare a customer document and download your finished PDF without an account. You may edit the example documents for your own projects and business correspondence. Provide only information and images you are entitled to use.",
      },
      {
        heading: "Reviewing a document",
        body: "You choose the scope, prices, quantities, rates, dates and wording in a document. Before sharing it, verify the recipient, arithmetic, payment details and any obligations the parties expect to undertake. Example prices and language are illustrative.",
      },
      {
        heading: "Keeping your records",
        body: "Download and retain copies of documents you intend to keep, together with approvals, receipts and any supporting measurements. Your browser can remove local data when you clear site storage, use private browsing or change devices.",
      },
      {
        heading: "Operator review",
        body: "Before publication, the operator should add its legal identity, contact details and effective date, and review these terms for the places where the service will be offered.",
      },
    ],
    related: ["/privacy-policy", "/disclaimer", "/contact"],
  },
  disclaimer: {
    title: "Disclaimer",
    intro:
      "Draft for review before publication. The tools provide planning estimates based on your measurements and assumptions.",
    sections: [
      {
        heading: "Quantities and site conditions",
        body: "Verify dimensions on site and compare the result with supplier pack sizes, product coverage, manufacturer instructions and your layout. Irregular shapes, breakage, seams and inaccessible conditions can change the final quantity. Structural sizing and load checks require a separate assessment by a qualified professional.",
      },
      {
        heading: "Prices and tax assumptions",
        body: "Illustrative prices in forms and templates are editable. Obtain current supplier and labor quotes for the job. Select tax and reserve rates appropriate to your circumstances and consult a qualified adviser when you need advice on a specific liability.",
      },
      {
        heading: "Business documents",
        body: "A generated PDF records the values and wording you choose. Check contract references, approval requirements, local requirements and terms with the other party before signing or sending a document. The operator should review this notice before launch.",
      },
    ],
    related: ["/terms-of-use", "/resources/pricing-a-project"],
  },
  "calculation-methodology": {
    title: "Calculation methodology",
    intro:
      "Draft for review before publication. This page explains how the calculators turn your inputs into results.",
    sections: [
      {
        heading: "Deterministic formulas",
        body: "Every calculator applies a published geometric or arithmetic formula to the numbers you enter. There is no artificial intelligence, no remote calculation service and no hidden adjustment. The formulas appear on each calculator page and match the code that produces the result.",
      },
      {
        heading: "Validation and units",
        body: "Blank, negative, non-numeric and out-of-range inputs are rejected with a message beside the field instead of producing a result. Switching between US and metric units converts your entries, and automated tests confirm that both systems return the same quantities and costs.",
      },
      {
        heading: "Rounding and allowances",
        body: "Items that are bought whole, such as sheets, boxes, bags and boards, are rounded up. Measured quantities are rounded only for display. Waste, compaction and similar allowances are inputs you control and are applied exactly as described in the worked steps.",
      },
      {
        heading: "Planning values and limits",
        body: "Where a calculator needs a material density, coverage or yield, it starts with an editable planning value. Replace it with the figure on your product label or supplier quote. The tools estimate materials and costs; they do not assess structural capacity, electrical protection, energy compliance or code compliance.",
      },
    ],
    related: ["/disclaimer", "/editorial-policy", "/correction-policy"],
  },
  "editorial-policy": {
    title: "Editorial policy",
    intro:
      "Draft for review before publication. This page describes how calculator pages and guides are written.",
    sections: [
      {
        heading: "Original, topic-specific content",
        body: "Explanations, worked examples and reference tables are written for each tool. Content length follows the complexity of the calculation instead of a word-count target, and pages do not copy text from other sites.",
      },
      {
        heading: "Sources and verification",
        body: "Reference links are included only when the linked page exists and supports the point being made. Reference tables are arithmetic that can be checked from the formulas on the page. Worked examples use the same default inputs the calculator opens with.",
      },
      {
        heading: "Prices and recommendations",
        body: "Prices shown in forms are illustrative and editable. Any affiliate relationship is disclosed on the affiliate disclosure page, and recommendations are not ranked by commission.",
      },
    ],
    related: ["/calculation-methodology", "/correction-policy", "/affiliate-disclosure"],
  },
  "correction-policy": {
    title: "Correction policy",
    intro:
      "Draft for review before publication. This page explains how errors are reported and handled.",
    sections: [
      {
        heading: "Reporting a problem",
        body: "If a result, formula, example or reference looks wrong, use the contact page and include the calculator name, the inputs you entered and the result you expected.",
      },
      {
        heading: "How reports are handled",
        body: "A reported problem is checked against the published formula by hand. A confirmed error is fixed in the calculator and covered by a new automated test so it does not return.",
      },
    ],
    related: ["/contact", "/calculation-methodology", "/editorial-policy"],
  },
  about: {
    title: "About us",
    intro:
      "These tools help contractors, tradespeople, freelancers and homeowners carry a job from its first measurements to its final paperwork.",
    sections: [
      {
        heading: "From measurements to a material order",
        body: "Estimate boards, cartons, sheets, paint or concrete using the dimensions and coverage for your project. Enter your own pack sizes, price and waste allowance. The explanation alongside each calculator shows how the result was worked out.",
      },
      {
        heading: "From job costs to business documents",
        body: "Use the business calculators to budget labor and overhead or compare markup and margin. Carry the result into an editable estimate, then prepare the quotation, work order, invoice or receipt you need. Trade-specific templates supply sample items you can replace with your own scope and prices.",
      },
      {
        heading: "Built for work on your device",
        body: "You can edit a document and download a PDF without registering. Saved drafts live in your browser. Download the documents you need for your job records before moving to another device.",
      },
    ],
    related: ["/tools", "/resources", "/contact"],
  },
  contact: {
    title: "Contact us",
    intro:
      "Use this page for questions about a tool, a calculation or a document layout. Contact is by email when the site operator has provided an address.",
    sections: [
      {
        heading: "Report a calculation issue",
        body: "Include the tool name, unit system, sample inputs and the result you expected. A short example using invented measurements or prices is usually enough to reproduce the calculation.",
      },
      {
        heading: "Report an editing or PDF issue",
        body: "Include the document type, browser, device and paper size. Describe the step where the preview or download differed from what you expected. Replace customer names, addresses, payment details and logos with sample values before sharing an example.",
      },
    ],
    related: ["/about", "/privacy-policy", "/tools"],
  },
  "affiliate-disclosure": {
    title: "Affiliate disclosure",
    intro:
      "Draft for review before publication. This notice explains how a commercial link would be identified if the operator adds one.",
    sections: [
      {
        heading: "Commission disclosures",
        body: "If a purchase through a product or supplier link can earn the operator a commission, the page should explain that relationship beside the recommendation. Read the seller’s price, specifications, delivery terms and return policy before ordering.",
      },
      {
        heading: "Advertising and estimates",
        body: "Display advertising is disabled by default. Enter the price from your chosen supplier into a calculator or document. Example unit costs are editable assumptions and do not represent a supplier quote.",
      },
      {
        heading: "Publication review",
        body: "The operator should review this disclosure against its actual commercial arrangements before launch and when adding a partner, sponsored placement or commission-bearing link.",
      },
    ],
    related: ["/privacy-policy", "/about", "/contact"],
  },
};
