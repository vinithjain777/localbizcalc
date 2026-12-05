import type { Method } from "./method-type";

const tex = String.raw;
const waste: [string, string] = [
  "w",
  "Entered waste percentage divided by 100. A 10% allowance gives w = 0.10.",
];
const rounded: [string, string] = [
  tex`\lceil x\rceil`,
  "Round x upward to the next whole purchasing unit. A whole number stays unchanged.",
];
const money: [string, string] = [
  "C",
  "Estimated cost in US dollars. Unit prices belong to the quoted supply or labor item.",
];

export const constructionMethods: Record<string, Method> = {
  drywall: {
    equations: [
      [
        "Room walls or individual wall faces",
        tex`G=2(L+W)H\quad\text{or}\quad G=\sum_i L_iH_i`,
      ],
      ["Surface to cover", tex`A=G-\sum_j n_j b_jh_j+A_c`],
      [
        "Whole sheets and cost",
        tex`N=\left\lceil\frac{A(1+w)}{s_ls_w}\right\rceil,\qquad C=Np`,
      ],
    ],
    variables: [
      ["L,W,H", "Room length, width and height, measured in feet or meters."],
      [
        "L_i,H_i",
        "Length and height of individual wall face i in the selected length unit.",
      ],
      ["G,A", "Gross wall area and net area to cover, in ft² or m²."],
      [
        "n_j,b_j,h_j",
        "Count, width and height of opening type j. Count each opening once.",
      ],
      ["A_c", "Room length × width for a selected ceiling, otherwise zero."],
      [
        "s_l,s_w",
        "Length and width of one sheet, in the same length unit as the room.",
      ],
      ["N,p", "Whole sheets to purchase and dollars per sheet."],
      waste,
      rounded,
      money,
    ],
    interpretation:
      "Use net wall area to check the measurement and whole sheets to price the order. For example, a smaller sheet can increase the count even when wall area stays fixed. The calculated cost covers sheets only.",
    referenceTitle: "Sheet face area before cutting",
    referenceHeaders: ["Sheet dimensions", "Area of one face"],
    referenceRows: [
      ["4 × 8 ft", "32 ft²"],
      ["4 × 10 ft", "40 ft²"],
      ["4 × 12 ft", "48 ft²"],
      ["1.2 × 2.4 m", "2.88 m²"],
    ],
    mistakes: [
      "Deducting a door from both the wall length and the openings list counts the same opening twice.",
      "Entering both sides of a partition as one face underestimates the boards needed. Add each face that receives drywall.",
    ],
    sources: [
      {
        title:
          "USG Sheetrock gypsum panel catalog — available panel dimensions",
        url: "https://www.usg.com/api/download-center/v1/assets/0c52518a-f7c1-510b-9281-fb9b8eecfc4f?country=us&download=true",
      },
    ],
  },
  fence: {
    equations: [
      [
        "Bays between a corner or gate pair",
        tex`b_i=\left\lceil\frac{d_i}{\min(s,l)}\right\rceil,\quad B=\sum_i b_i`,
      ],
      ["Posts across connected runs", tex`P=S+B+G-K`],
      [
        "Installed pickets",
        tex`I=\sum_i b_i\left\lceil\frac{d_i/b_i+g}{a+g}\right\rceil`,
      ],
      [
        "Purchased rails and infill",
        tex`R=\lceil Br(1+w)\rceil,\quad F=\lceil J(1+w)\rceil`,
      ],
      ["Order value", tex`C=Pp_P+Rp_R+Fp_F+Gp_G`],
    ],
    variables: [
      [
        "d_i",
        "Positive infill length between consecutive gate edges or run endpoints. Use one common length unit throughout each fraction.",
      ],
      ["s,l", "Maximum post spacing and stock section length."],
      ["b_i,B", "Whole equal bays in span i and total installed bays."],
      [
        "P,S,G,K",
        "Total posts, independent chain starts, gate openings and explicit closures onto a starting post. A shared corner begins no new chain.",
      ],
      [
        "I,a,g",
        "Installed pickets, actual picket width and clear gap. Width, gap and bay length must all use the same unit.",
      ],
      [
        "r,R",
        "Separate rails per bay and total rails to purchase. Use zero if rails are included in the panel price.",
      ],
      [
        "J,F",
        "Installed infill count (I pickets or B panels) and order count after spare allowance.",
      ],
      [
        "p_P,p_R,p_F,p_G",
        "Quoted dollars per post, rail, chosen infill unit and gate. Height guides the selection of stock.",
      ],
      waste,
      rounded,
      money,
    ],
    interpretation:
      "Trace from each new start to the last post. A bay or gate advances one post. Mark a shared corner once; a declared closure reuses the starting post when at least three connected runs return to it. The spare allowance applies to rails and infill separately. Price gate hardware, post foundations, labor and any unlisted accessories separately.",
    referenceTitle: "Checking post counts with an 8 ft bay limit",
    referenceHeaders: ["Layout (no spares)", "Installed quantities"],
    referenceRows: [
      ["Straight 24 ft run", "3 bays, 4 posts"],
      ["Two 8 ft legs sharing a corner", "2 bays, 3 posts"],
      ["Two independent 8 ft runs", "2 bays, 4 posts"],
      [
        "20 ft run with a 4 ft gate starting at 8 ft",
        "2 bays, 1 gate, 4 posts",
      ],
      ["Closed square with four 8 ft sides", "4 bays, 4 posts"],
    ],
    mistakes: [
      "Subtracting gate widths from total length before dividing can hide short bays. Split at each gate location first.",
      "Starting a new chain at an existing corner adds a duplicate post. Bearings locate the endpoints, while the sharing controls determine which posts are reused.",
      "Using a nominal panel dimension as a permitted structural span can misprice the layout. Obtain spacing, gate specifications and installed clearances for the actual system.",
    ],
    sources: [
      {
        title: "Trex Fencing — from the measured layout to the order",
        url: "https://trexfencing.com/wp-content/uploads/2021/01/2021-Trex-Fencing-PSE-Training-042021.pdf#page=14",
      },
    ],
  },
  tile: {
    equations: [
      ["Tile face area", tex`a=uv,\quad A=LW`],
      [
        "Whole pieces and cartons",
        tex`N=\left\lceil\frac{A(1+w)}a\right\rceil,\quad B=\left\lceil\frac{N}{n}\right\rceil`,
      ],
      [
        "Price by selected selling unit",
        tex`C_{\rm tile}=Np,\qquad C_{\rm box}=Bp`,
      ],
    ],
    variables: [
      ["L,W,A", "Surface length, width and resulting area in ft² or m²."],
      [
        "u,v,a",
        "Tile face dimensions converted from inches to feet or centimeters to meters, and their product in ft² or m².",
      ],
      ["N,n,B", "Whole tiles needed, pieces per carton and whole cartons."],
      [
        "p",
        "Dollars per tile or dollars per carton, according to the buying mode.",
      ],
      waste,
      rounded,
      money,
    ],
    interpretation:
      "Whole tiles describe minimum coverage after the allowance. A full-carton order can contain additional pieces because the last carton is indivisible. Per-tile pricing assumes individual pieces can actually be purchased.",
    referenceTitle: "Pieces covering 12 ft² before cuts",
    referenceHeaders: ["Tile face", "Minimum pieces by face area"],
    referenceRows: [
      ["6 × 6 in", "48"],
      ["6 × 12 in", "24"],
      ["12 × 12 in", "12"],
      ["12 × 24 in", "6"],
    ],
    mistakes: [
      "Using inches as feet inflates area by a factor of 144. Enter the face dimensions in the units shown beside the tile fields.",
      "A multi-size pattern can require different counts for each size. Work from the pattern schedule rather than treating all pieces as one size.",
    ],
    sources: [
      {
        title: "Daltile — tile patterns and material takeoff guidance",
        url: "https://www.daltile.com/how-to/floor-patterns",
      },
    ],
  },
  flooring: {
    equations: [
      ["Installed area", tex`A=\sum_i L_iW_i`],
      [
        "Purchase quantity",
        tex`B=\left\lceil\frac{A(1+w)}q\right\rceil,\quad A_p=Bq`,
      ],
      ["Materials plus installation", tex`C=A_p p+A h`],
    ],
    variables: [
      [
        "L_i,W_i",
        "Measured length and width of room or nonoverlapping rectangle i in ft or m.",
      ],
      ["A,A_p", "Installed floor area and purchased carton area in ft² or m²."],
      [
        "B,q",
        "Whole cartons and coverage of one carton in the selected area unit.",
      ],
      [
        "p,h",
        "Material cost per unit of purchased area and installation cost per unit of measured area.",
      ],
      waste,
      rounded,
      money,
    ],
    interpretation:
      "Use the box count for the purchase order and the measured area for the installation quote. Different products and finishes may have different carton coverage. Calculate each product separately before combining costs.",
    referenceTitle: "Carton thresholds for a 20 ft² box",
    referenceHeaders: [
      "Adjusted purchase area",
      "Full boxes and purchased area",
    ],
    referenceRows: [
      ["39 ft²", "2 boxes · 40 ft²"],
      ["40 ft²", "2 boxes · 40 ft²"],
      ["41 ft²", "3 boxes · 60 ft²"],
    ],
    mistakes: [
      "Dividing by the area of a single plank when the input calls for a full box can greatly inflate the order.",
      "Counting the same alcove in two overlapping room rectangles overstates both materials and installation.",
    ],
    sources: [
      {
        title: "Pergo — product specifications and coverage per carton",
        url: "https://www.pergoflooring.com/shop/laminate/elements-ultra/detail/PSR19-148/natural-hickory",
      },
    ],
  },
  decking: {
    equations: [
      ["Rows across the deck", tex`R=\left\lceil\frac{W+g}{b+g}\right\rceil`],
      [
        "Stock per row and whole order",
        tex`T=\left\lceil\frac Ls\right\rceil,\quad N=\lceil RT(1+w)\rceil`,
      ],
      ["Stock length and cost", tex`D=Ns,\qquad C=Np`],
    ],
    variables: [
      [
        "L,W",
        "Deck length along boards and width across rows. Convert W to the same unit as board face width and gap for the row equation.",
      ],
      [
        "b,g",
        "Actual face width and edge-to-edge gap in inches or centimeters. R rows have R − 1 internal gaps.",
      ],
      [
        "R,T",
        "Whole rows across the deck and whole stock boards allocated to each row.",
      ],
      [
        "s,N,D",
        "Stock length in ft or m, purchase count and total purchased length in ft or m.",
      ],
      ["p", "Dollars per stock board."],
      waste,
      rounded,
      money,
    ],
    interpretation:
      "The order allocates whole stock pieces to each row before applying waste. A reusable cutting plan may reduce offcuts across rows. The estimate covers deck surfaces only. Check the framing design, fasteners and installation details separately.",
    referenceTitle: "Span of adjacent rows with a 5½ in face and ¼ in gap",
    referenceHeaders: ["Number of rows", "Total face width plus interior gaps"],
    referenceRows: [
      ["1", "5.50 in"],
      ["2", "11.25 in"],
      ["8", "45.75 in"],
      ["16", "91.75 in"],
    ],
    mistakes: [
      "Using the nominal lumber width instead of the actual face changes every repeated row.",
      "Adding a full gap at both outer edges changes the takeoff. Enter the clear deck width you intend the boards to cover.",
    ],
    sources: [
      {
        title: "Trex — selecting board spacing for the chosen decking system",
        url: "https://www.trex.com/deck-ideas/how-to-space-deck-boards/",
      },
    ],
  },
  concrete: {
    equations: [
      [
        "Cross-sectional area",
        tex`A_i=L_iW_i\quad\text{or}\quad A_i=\pi(D_i/2)^2`,
      ],
      ["Adjusted volume", tex`V=(1+w)\sum_i n_i A_i t_i`],
      [
        "Bagged or volume-priced material",
        tex`B=\left\lceil\frac V y\right\rceil,\quad C_{\rm bags}=Bp_b,\quad C_{\rm bulk}=Vp_v`,
      ],
    ],
    variables: [
      [
        "A_i,L_i,W_i,D_i",
        "Base area, length, width or diameter of section i. Base dimensions use ft or m; area uses ft² or m².",
      ],
      [
        "n_i,t_i",
        "Identical sections and depth. The calculator converts thickness from inches to feet or centimeters to meters before multiplying.",
      ],
      [
        "V,y,B",
        "Volume after allowance in ft³ or m³, mixed volume yielded per bag in the same unit, and whole bags.",
      ],
      [
        "p_b,p_v",
        "Dollars per bag or per cubic foot/cubic meter, as labeled. Convert a price per cubic yard before entering it into a per-ft³ field.",
      ],
      waste,
      rounded,
      money,
    ],
    interpretation:
      "Use one section per shape or depth. The same required mixed volume can imply very different bag counts depending on the selected product. In bulk mode the cost uses adjusted volume directly; bag equivalents remain available for comparison.",
    referenceTitle: "A 12 × 9 ft rectangular slab before waste",
    referenceHeaders: ["Uniform depth", "Volume"],
    referenceRows: [
      ["3 in", "27 ft³ · 1 yd³"],
      ["4 in", "36 ft³ · 1.333 yd³"],
      ["6 in", "54 ft³ · 2 yd³"],
    ],
    mistakes: [
      "Entering a radius in the diameter field quarters a round section’s volume.",
      "Summing overlapping footings and slabs double-counts the shared concrete. Divide the pour into nonoverlapping volumes first.",
    ],
    sources: [
      {
        title: "QUIKRETE — Concrete Mix product data and mixed yield per bag",
        url: "https://www.quikrete.com/pdfs/spec_data-concretemix.pdf",
      },
    ],
  },
  roofing: {
    equations: [
      [
        "Horizontal projection including overhang",
        tex`F_i=(L_i+2e_i)(W_i+2e_i)`,
      ],
      [
        "Inclined area and squares",
        tex`A=\sum_i F_i\sqrt{1+(r_i/12)^2},\quad S=A/a_s`,
      ],
      [
        "Bundles and cost",
        tex`B=\left\lceil\frac{A(1+w)}q\right\rceil,\qquad C=Bp`,
      ],
    ],
    variables: [
      [
        "L_i,W_i,e_i",
        "Horizontal footprint dimensions and uniform overhang on every side, in ft or m.",
      ],
      [
        "F_i,r_i",
        "Projected area and rise per 12 units of horizontal run. Rise and run use matching units.",
      ],
      [
        "A,S,a_s",
        "Roof area, number of roofing squares, and area per square (100 ft² or 9.290304 m²).",
      ],
      [
        "B,q,p",
        "Whole bundles, coverage per bundle in ft² or m², and dollars per bundle.",
      ],
      waste,
      rounded,
      money,
    ],
    interpretation:
      "Squares quantify the roof surface before waste. Use the bundle count to place an order for the selected shingle. Ridge caps, starters, flashing and underlayment require separate takeoffs.",
    referenceTitle: "Inclined area for a 100 ft² horizontal projection",
    referenceHeaders: ["Pitch", "Roof surface before waste"],
    referenceRows: [
      ["0 in 12", "100.00 ft²"],
      ["3 in 12", "103.08 ft²"],
      ["6 in 12", "111.80 ft²"],
      ["12 in 12", "141.42 ft²"],
    ],
    mistakes: [
      "Measuring along the slope and then applying the pitch factor counts slope twice.",
      "If the footprint already includes the eaves, use zero additional overhang. For adjacent roof sections, avoid adding overhang along interior boundaries.",
    ],
    sources: [
      {
        title: "GAF — roofing squares and published bundle coverage",
        url: "https://www.gaf.com/en-us/blog/your-home/how-many-bundles-of-shingles-are-in-a-square---63a47862-f7e1-4e73-abcf-8d09917a8b8d",
      },
    ],
  },
  paint: {
    equations: [
      ["Wall area after openings", tex`A=2(L+W)H-\sum_i n_i b_i h_i`],
      ["Liquid volume and estimated cost", tex`V=\frac{Ak}{q},\qquad C=Vp`],
    ],
    variables: [
      ["L,W,H", "Room length, width and wall height in ft or m."],
      [
        "n_i,b_i,h_i",
        "Count, width and height of openings of type i, in matching length units.",
      ],
      [
        "A,k",
        "Net wall area in ft² or m² and complete coats of the selected finish.",
      ],
      [
        "q,V,p",
        "Single-coat coverage in ft²/US gallon or m²/liter, liquid volume in gallons or liters, and price per liquid unit.",
      ],
      money,
    ],
    interpretation:
      "The liquid result is a consumption estimate. Check available tin sizes before pricing a shopping list, especially when products or colors differ between walls. Primer, ceilings and trim have separate coverage requirements.",
    referenceTitle: "Two coats on 350 ft² of paintable walls",
    referenceHeaders: [
      "Illustrative single-coat coverage",
      "Paint needed for 700 ft² of coating",
    ],
    referenceRows: [
      ["250 ft²/gal", "2.80 US gal"],
      ["350 ft²/gal", "2.00 US gal"],
      ["400 ft²/gal", "1.75 US gal"],
    ],
    mistakes: [
      "Entering a two-coat coverage estimate and also specifying two coats doubles the order.",
      "Removing the area of windows and doors twice lowers the paint volume. Enter the full room dimensions before listing the openings.",
    ],
    sources: [
      {
        title:
          "Benjamin Moore — paint quantity estimation and coverage assumptions",
        url: "https://www.benjaminmoore.com/en-us/paint-calculator",
      },
    ],
  },
  carpet: {
    equations: [
      [
        "Strip length in either orientation",
        tex`D_1=L\left\lceil W/r\right\rceil,\quad D_2=W\left\lceil L/r\right\rceil`,
      ],
      [
        "Purchased area and fitted area",
        tex`A_p=r\min(D_1,D_2)(1+w),\quad A=LW`,
      ],
      ["Material and fitting", tex`C=A_p p+A h`],
    ],
    variables: [
      ["L,W,r", "Room length, room width and fixed roll width in ft or m."],
      [
        "D_1,D_2",
        "Total linear roll length for strips running in either room direction, before waste.",
      ],
      [
        "A_p,A",
        "Purchased roll area after waste and installed floor area, in ft² or m².",
      ],
      [
        "p,h",
        "Carpet price per unit of purchased area and installation price per unit of fitted area.",
      ],
      waste,
      rounded,
      money,
    ],
    interpretation:
      "Use the lower of two rectangular strip layouts as a starting order. A required pile direction or seam location can force the other orientation. Pattern repeats, stairs, padding and fitting consumables need a separate review.",
    referenceTitle: "Two layouts for a 10 × 18 ft room with a 12 ft roll",
    referenceHeaders: [
      "Direction of each strip",
      "Required roll area before waste",
    ],
    referenceRows: [
      ["Along the 18 ft wall", "1 strip × 18 ft × 12 ft = 216 ft²"],
      ["Along the 10 ft wall", "2 strips × 10 ft × 12 ft = 240 ft²"],
      ["Lower order plus 5%", "216 × 1.05 = 226.8 ft²"],
    ],
    mistakes: [
      "Multiplying floor area by the waste rate alone misses the roll-width offcut.",
      "Treating fill pieces as freely rotatable can reverse the pile direction. Check each seam and pattern match before cutting.",
    ],
    sources: [
      {
        title:
          "Shaw Floors — carpet installation planning, seams and pattern direction",
        url: "https://shawfloors.com/en-us/plan-and-install/carpet",
      },
    ],
  },
  "material-cost": {
    equations: [
      [
        "Adjusted quantity and extended line cost",
        tex`Q_i=q_i(1+w_i),\qquad M_i=Q_i p_i`,
      ],
      [
        "Material subtotal and estimated order",
        tex`M=\sum_i M_i,\qquad C=M+Mt+F`,
      ],
    ],
    variables: [
      [
        "q_i,Q_i",
        "Base and adjusted quantities for item i, measured in the row’s unit (pieces, cartons, ft², etc.).",
      ],
      ["w_i", "Item-specific waste percentage divided by 100."],
      [
        "p_i,M_i",
        "Dollars per entered unit and the extended dollar cost for that row.",
      ],
      [
        "M,t,F",
        "Materials subtotal in dollars, manually entered material tax rate as a fraction, and separate shipping in dollars.",
      ],
      money,
    ],
    interpretation:
      "The subtotal includes waste on each item. Shipping is added once after tax on materials. This planning model leaves fractional quantities intact, so round up the input yourself when the seller only offers whole packs.",
    referenceTitle: "Waste sensitivity for 50 ft at $4 per foot",
    referenceHeaders: ["Allowance", "Priced quantity and extended cost"],
    referenceRows: [
      ["0%", "50 ft · $200"],
      ["5%", "52.5 ft · $210"],
      ["10%", "55 ft · $220"],
    ],
    mistakes: [
      "Using the price of a carton with a quantity entered in single pieces multiplies the line by the pack size.",
      "Adding waste here after transferring an order quantity already padded for waste applies the allowance twice. Confirm the supplier’s tax and freight treatment separately.",
    ],
    sources: [
      {
        title:
          "U.S. Government Accountability Office — detailed material quantities and cost build-up",
        url: "https://www.gao.gov/products/gao-20-195g",
      },
    ],
  },
};
