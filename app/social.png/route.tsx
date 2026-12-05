import { ImageResponse } from "next/og";
import { brand } from "@/lib/config";
export const dynamic = "force-static";
export function GET() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 75,
        background: "#132c4f",
        color: "white",
        borderBottom: "22px solid " + brand.primary,
      }}
    >
      <div style={{ fontSize: 46 }}>{brand.name}</div>
      <div
        style={{
          fontSize: 78,
          letterSpacing: -3,
          lineHeight: 1.06,
          maxWidth: 1000,
        }}
      >
        Free contractor and business tools
      </div>
      <div style={{ fontSize: 32, color: "#bdd7fb" }}>
        Calculators · Documents · Trade templates
      </div>
    </div>,
    { width: 1200, height: 630 },
  );
}
