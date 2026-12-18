export const businessGenerators: {
  id: string;
  name: string;
  keyword: string;
  description: string;
  snippet: string;
  related: string[];
  steps: string[];
  example: string;
  faq: [string, string][];
  sources: { title: string; url: string }[];
}[] = [
  {
    id: "google-review-qr-code-generator",
    name: "Google Review QR Code Generator",
    keyword: "google review qr code generator",
    description:
      "Turn your Google review link into a QR code and printable counter sign.",
    snippet:
      "Create a free Google review QR code from your Business Profile link. Personalize a printable sign with your business name and download the QR image or PDF.",
    related: [
      "local-business-schema-generator",
      "receipt-generator",
      "invoice-generator",
    ],
    steps: [
      "In your Google Business Profile, open Read reviews, choose Get more reviews and copy the review link for the correct location.",
      "Paste the link, add your business name and choose the sign headline. A Place ID can also be used to construct the review link.",
      "Scan the preview on a phone. Confirm the business and review form, then download a PNG for receipts or print the PDF for your counter.",
    ],
    example:
      "A repair shop can print one sign per location and put the matching QR image on pickup receipts. Ask customers for an honest review without incentives or filtering.",
    faq: [
      [
        "Can I generate a code from the business name alone?",
        "No. A name can match multiple locations. Use the review link or Place ID for the specific profile.",
      ],
      [
        "Will the code expire?",
        "The image contains a direct link with no LocalBizCalc redirect. It works while the destination stays valid. Retest after a location or listing change.",
      ],
      [
        "Does the tool verify my listing?",
        "It checks the link format locally. Open the destination and check the business before printing.",
      ],
    ],
    sources: [
      {
        title: "Google Business Profile Help — create and share a review link",
        url: "https://support.google.com/business/answer/16816815",
      },
    ],
  },
  {
    id: "local-business-schema-generator",
    name: "Local Business Schema Generator",
    keyword: "local business schema generator",
    description:
      "Create a JSON-LD script for a local business location and check the output.",
    snippet:
      "Generate Schema.org LocalBusiness JSON-LD with a business type, postal address, phone, website, image and optional hours. Copy the script or save JSON.",
    related: [
      "google-review-qr-code-generator",
      "service-proposal-template",
      "price-list-maker",
    ],
    steps: [
      "Choose the most specific available business type and enter the public name and physical address shown on the page.",
      "Add the canonical location URL, phone and optional details. Use the hours option only for days that share a schedule.",
      "Copy the entire script to the matching page. Check for existing markup first, then verify the published URL with Google’s Rich Results Test.",
    ],
    example:
      "A plumbing company with two storefronts can generate one Plumber object per location page. Each should have its own address, location URL and hours.",
    faq: [
      [
        "What if I hide my home address?",
        "Avoid publishing private details or inventing a storefront. This generator targets public locations with a physical address.",
      ],
      [
        "Does this guarantee a rich result?",
        "No. Search engines decide eligibility and display. Check that the data matches the visible page.",
      ],
      [
        "What if my schedule changes each day?",
        "Select only days sharing one interval. For multiple intervals add separate OpeningHoursSpecification objects before publishing, or omit hours.",
      ],
    ],
    sources: [
      {
        title: "Google Search Central — LocalBusiness structured data",
        url: "https://developers.google.com/search/docs/appearance/structured-data/local-business",
      },
      {
        title: "Schema.org — LocalBusiness",
        url: "https://schema.org/LocalBusiness",
      },
      {
        title: "Google Rich Results Test",
        url: "https://search.google.com/test/rich-results",
      },
    ],
  },
  {
    id: "barcode-label-generator",
    name: "Barcode Label Generator",
    keyword: "barcode label generator",
    description:
      "Batch print inventory labels from a list of item codes using Code 128 or Code 39.",
    snippet:
      "Paste inventory codes and print a batch of barcode labels on A4 or US Letter sheets. Select Code 128 or Code 39, set copies and download a multi-page PDF.",
    related: [
      "pdf417-barcode-generator",
      "packing-slip-generator",
      "material-list-generator",
    ],
    steps: [
      "Paste one item identifier per line. Keep leading zeros and use the exact characters stored in your inventory software.",
      "Choose Code 128 for mixed-case text or Code 39 for a compatible uppercase inventory system. Set copies per item and paper size.",
      "Download the cut-apart sheet, print at actual size and test the smallest code with the scanner used in your shop.",
    ],
    example:
      "Three part numbers with four copies each produce twelve labels. Each label shows the encoded identifier underneath the bars. A common heading can identify the warehouse.",
    faq: [
      [
        "Can I use a spreadsheet?",
        "Copy one column of plain-text IDs without a header. Repeated rows produce repeated labels.",
      ],
      [
        "Are these retail UPC numbers?",
        "No. This tool encodes your own identifiers. It does not allocate product numbers or create UPC or EAN symbols.",
      ],
      [
        "Can I use pre-cut label stock?",
        "The PDF uses a two-column cut-apart grid. Check your stock dimensions before using adhesive sheets.",
      ],
    ],
    sources: [
      {
        title: "bwip-js — supported barcode formats and rendering",
        url: "https://github.com/metafloor/bwip-js",
      },
    ],
  },
  {
    id: "pdf417-barcode-generator",
    name: "PDF417 Barcode Generator",
    keyword: "pdf417 barcode generator",
    description:
      "Encode text or an order reference as a stacked PDF417 barcode.",
    snippet:
      "Create a PDF417 barcode from text, choose an error correction level and download a PNG or printable PDF. Preview your code locally before scanning.",
    related: [
      "barcode-label-generator",
      "delivery-note-generator",
      "work-order-generator",
    ],
    steps: [
      "Enter a short text record. Line breaks are part of the encoded data.",
      "Select the correction level your receiving software expects. Higher settings can increase the printed area.",
      "Download the PNG or PDF and scan a test print. Compare the decoded text, including line breaks, with the original.",
    ],
    example:
      "A workshop can put the job reference and bin location on separate lines in one symbol. A compatible scanner can retrieve both fields at pickup.",
    faq: [
      [
        "Is PDF417 a PDF document?",
        "PDF417 is a stacked barcode format. The PDF download places that symbol on a printable page.",
      ],
      [
        "Why is the symbol too large?",
        "Longer messages and higher correction levels need more space. Shorten the text or use a supported lower level.",
      ],
      [
        "Is barcode content private?",
        "Anyone with a compatible scanner can read it. Avoid passwords, personal details and sensitive records.",
      ],
    ],
    sources: [
      {
        title: "BWIPP — PDF417 symbology options",
        url: "https://github.com/bwipp/postscriptbarcode/wiki/PDF417",
      },
    ],
  },
];
export const generatorById = Object.fromEntries(
  businessGenerators.map((g) => [g.id, g]),
);
