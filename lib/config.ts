export const brand = {
  name: process.env.NEXT_PUBLIC_BRAND_NAME || "LocalBizCalc",
  origin: (
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://localbizcalc.com"
  ).replace(/\/$/, ""),
  primary: process.env.NEXT_PUBLIC_PRIMARY_COLOR || "#2563EB",
  logo: process.env.NEXT_PUBLIC_LOGO_PATH || "/localbizcalc-logo.png",
  contact: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
  ga: process.env.NEXT_PUBLIC_GA4_ID || "",
  gtm: process.env.NEXT_PUBLIC_GTM_ID || "",
  clarity: process.env.NEXT_PUBLIC_CLARITY_ID ?? "zq7cf7ddsg",
  publisher: process.env.NEXT_PUBLIC_AD_PUBLISHER || "",
  slots: {
    article: process.env.NEXT_PUBLIC_AD_ARTICLE,
    result: process.env.NEXT_PUBLIC_AD_RESULT,
    sidebar: process.env.NEXT_PUBLIC_AD_SIDEBAR,
    footer: process.env.NEXT_PUBLIC_AD_FOOTER,
  },
};

// Advertising is deliberately disabled for the current development phase.
// A future release must explicitly change this switch before slots can load.
export const advertisingEnabled = false;
