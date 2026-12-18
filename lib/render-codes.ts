import { code128, code39, pdf417, qrcode } from "@bwip-js/browser";
export type SymbolFormat = "code128" | "code39" | "pdf417" | "qrcode";
const encoders = { code128, code39, pdf417, qrcode };
export function renderCodes(
  format: SymbolFormat,
  values: string[],
  level: string,
) {
  const cache = new Map<string, string>();
  return values.map((text) => {
    const existing = cache.get(text);
    if (existing) return existing;
    const canvas = document.createElement("canvas");
    const options = {
      bcid: format,
      text,
      backgroundcolor: "FFFFFF",
      scale: format === "qrcode" ? 8 : format === "pdf417" ? 4 : 3,
      padding: format === "qrcode" ? 4 : format === "pdf417" ? 5 : 12,
      ...(format === "pdf417"
        ? { eclevel: Number(level) }
        : format === "qrcode"
          ? { eclevel: "M" }
          : { height: 12 }),
    };
    encoders[format](canvas, options);
    const src = canvas.toDataURL("image/png");
    cache.set(text, src);
    return src;
  });
}
