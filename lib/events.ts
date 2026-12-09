import { brand } from "./config";
export const consentKey = "tradekit:consent:v2";
export type EventName =
  | "tool_viewed"
  | "calculation_started"
  | "calculation_completed"
  | "result_transferred"
  | "document_started"
  | "document_created"
  | "pdf_downloaded"
  | "chart_downloaded"
  | "template_selected"
  | "related_tool_clicked"
  | "tool_search_used";
declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}
export function consent() {
  try {
    return localStorage.getItem(consentKey) === "yes";
  } catch {
    return false;
  }
}
export function track(event: EventName, tool: string) {
  if (
    typeof window === "undefined" ||
    !consent() ||
    (!brand.ga && !brand.gtm) ||
    !/^[a-z-]{1,70}$/.test(tool)
  )
    return;
  if (brand.gtm) window.dataLayer?.push({ event, tool_id: tool });
  else window.gtag?.("event", event, { tool_id: tool });
}
