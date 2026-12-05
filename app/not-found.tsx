import { metadata as meta } from "@/lib/seo";
export const metadata = meta(
  "Page not found",
  "Find a calculator, business document or template in the tool directory.",
  "/404/",
);
export default function Missing() {
  return (
    <div className="wrap inner-page">
      <div className="page-title">
        <h1>Page not found</h1>
        <p>This address doesn’t match a tool or resource.</p>
        <a className="btn primary" href="/tools/">
          Browse all tools
        </a>
      </div>
    </div>
  );
}
