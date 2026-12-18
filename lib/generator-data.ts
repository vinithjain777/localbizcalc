export type Values = Record<string, string>;
export const types = [
  "LocalBusiness",
  "Store",
  "HomeAndConstructionBusiness",
  "GeneralContractor",
  "Plumber",
  "RoofingContractor",
  "HVACBusiness",
  "HousePainter",
  "Locksmith",
  "AutoRepair",
  "Restaurant",
  "Dentist",
  "BeautySalon",
  "HairSalon",
  "RealEstateAgent",
];
export const days = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];
function url(raw: string) {
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    throw Error("Enter a complete URL starting with https:// or http://.");
  }
  if (
    !["http:", "https:"].includes(parsed.protocol) ||
    parsed.username ||
    parsed.password ||
    !parsed.hostname.includes(".")
  )
    throw Error("Use a public web URL without login details.");
  return parsed;
}
export function reviewURL(value: string) {
  const raw = value.trim();
  if (!raw)
    throw Error(
      "Paste the link from Get more reviews or enter your Google Place ID.",
    );
  if (/^[A-Za-z0-9_-]{15,250}$/.test(raw))
    return "https://search.google.com/local/writereview?placeid=" + raw;
  const u = url(raw);
  const host = u.hostname,
    path = u.pathname;
  const valid =
    (host === "g.page" && /^\/(?:r\/)?[\w.-]+\/review\/?$/.test(path)) ||
    (host === "search.google.com" &&
      path === "/local/writereview" &&
      !!u.searchParams.get("placeid")?.trim()) ||
    (host === "maps.app.goo.gl" && /^\/[\w-]+\/?$/.test(path)) ||
    (["www.google.com", "maps.google.com", "google.com"].includes(host) &&
      path.startsWith("/maps/") &&
      path.length > 6);
  if (!valid || u.protocol !== "https:" || u.port || raw.length > 800)
    throw Error(
      "Use a secure Google review or Maps link from the business profile. Check that the link opens the review form.",
    );
  return u.href;
}
export function labels(value: string, format: string, copies: number) {
  if (!Number.isInteger(copies) || copies < 1 || copies > 100)
    throw Error("Enter 1 to 100 whole copies per item.");
  const codes = value
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .filter((s) => s.trim());
  if (!codes.length) throw Error("Enter at least one item code.");
  if (codes.length * copies > 100)
    throw Error("Use up to 100 labels per batch, including copies.");
  codes.forEach((s, i) => {
    if (s !== s.trim() || s.length > 32 || !/^[ -~]+$/.test(s))
      throw Error(
        "Item " +
          (i + 1) +
          " needs 1–32 printable ASCII characters without outer spaces or tabs.",
      );
    if (format === "code39" && !/^[A-Z0-9 .$/+%-]+$/.test(s))
      throw Error(
        "Item " +
          (i + 1) +
          " needs uppercase letters, digits or Code 39 punctuation (space . - $ / + %).",
      );
  });
  return codes.flatMap((s) => Array<string>(copies).fill(s));
}
export function payload(text: string) {
  if (!text.trim() || text.length > 800 || !/^([\x20-\x7E]|\n)+$/.test(text))
    throw Error(
      "Enter 1–800 printable ASCII characters. Line breaks are allowed.",
    );
  return text;
}
export function schema(v: Values) {
  const get = (k: string) => v[k]?.trim() || "";
  if (!types.includes(get("type"))) throw Error("Choose a business type.");
  if (!get("name") || !get("street") || !get("city"))
    throw Error("Enter the public business name, street address and city.");
  const country = get("country").toUpperCase();
  if (!/^[A-Z]{2}$/.test(country))
    throw Error("Use the two-letter country code, for example US or IN.");
  const address = {
    "@type": "PostalAddress",
    streetAddress: get("street"),
    addressLocality: get("city"),
    addressRegion: get("region") || undefined,
    postalCode: get("zip") || undefined,
    addressCountry: country,
  };
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": get("type"),
    name: get("name"),
    address,
  };
  if (get("website")) {
    const u = url(get("website"));
    u.hash = "";
    data.url = u.href;
    data["@id"] = u.href + "#business";
  }
  if (get("phone")) data.telephone = get("phone");
  if (get("image")) data.image = url(get("image")).href;
  if (get("price")) data.priceRange = get("price");
  if (v.hours === "yes") {
    const active = days.filter((day) => v[day] === "yes");
    if (!active.length) throw Error("Select at least one open day.");
    const time = /^([01]\d|2[0-3]):[0-5]\d$/;
    if (!time.test(v.open) || !time.test(v.close) || v.open >= v.close)
      throw Error(
        "Choose opening and closing times within the same day, closing later than opening.",
      );
    data.openingHoursSpecification = [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: active.map((s) => "https://schema.org/" + s),
        opens: v.open,
        closes: v.close,
      },
    ];
  }
  return JSON.stringify(data, null, 2)
    .replaceAll("<", "\\u003c")
    .replaceAll(">", "\\u003e");
}
