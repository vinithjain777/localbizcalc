"use client";
import { useEffect, useRef, useState } from "react";
import { advertisingEnabled, brand } from "@/lib/config";
import { consent, consentKey } from "@/lib/events";
import { deleteDrafts } from "@/lib/storage";
declare global {
  interface Window {
    adsbygoogle?: unknown[];
    clarity?: Clarity;
  }
}
type Clarity = ((...args: unknown[]) => void) & { q?: unknown[][] };
const clarityOptOutKey = "tradekit:clarity-opt-out";
const analytics = Boolean(
    /^G-[A-Z0-9]+$/.test(brand.ga) || /^GTM-[A-Z0-9]+$/.test(brand.gtm),
  ),
  advertising = advertisingEnabled && /^ca-pub-\d{16}$/.test(brand.publisher),
  clarityEnabled = /^[a-z0-9]+$/.test(brand.clarity),
  hasOptionalServices = analytics || advertising;
function allowClarity() {
  if (document.getElementById("tk-clarity")) return;
  const clarity: Clarity = (...args) => (clarity.q ??= []).push(args);
  window.clarity ??= clarity;
  window.clarity("consentv2", {
    ad_Storage: "denied",
    analytics_Storage: "denied",
  });
  script("tk-clarity", "https://www.clarity.ms/tag/" + brand.clarity, false);
}
function script(id: string, url: string, anonymous = true) {
  if (document.getElementById(id)) return;
  const el = document.createElement("script");
  el.id = id;
  el.async = true;
  el.src = url;
  if (anonymous) el.crossOrigin = "anonymous";
  document.head.appendChild(el);
}
export function PrivacyControls() {
  const [ask, setAsk] = useState(false);
  useEffect(() => {
    try {
      if (clarityEnabled && localStorage.getItem(clarityOptOutKey) !== "yes" &&
          localStorage.getItem(consentKey) !== "no") allowClarity();
    } catch {
      // Browser storage may be unavailable.
    }
    if (!hasOptionalServices) return;
    function refresh() {
      if (consent()) {
        window.dataLayer ??= [];
        if (/^GTM-[A-Z0-9]+$/.test(brand.gtm)) {
          window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
          script(
            "tk-gtm",
            "https://www.googletagmanager.com/gtm.js?id=" + brand.gtm,
          );
        } else if (analytics) {
          window.gtag = function () {
            window.dataLayer!.push(arguments);
          };
          window.gtag("js", new Date());
          window.gtag("config", brand.ga, {
            send_page_view: false,
            page_location: location.origin + location.pathname,
            page_referrer: "",
            allow_google_signals: false,
          });
          script(
            "tk-ga",
            "https://www.googletagmanager.com/gtag/js?id=" + brand.ga,
          );
        }
        if (advertising)
          script(
            "tk-ads",
            "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" +
              brand.publisher,
          );
      }
      try {
        setAsk(!localStorage.getItem(consentKey));
      } catch {
        setAsk(false);
      }
    }
    refresh();
    window.addEventListener("tk-preferences", refresh);
    return () => window.removeEventListener("tk-preferences", refresh);
  }, []);
  function choose(yes: boolean) {
    try {
      localStorage.setItem(consentKey, yes ? "yes" : "no");
    } catch {}
    setAsk(false);
    window.dispatchEvent(new Event("tk-preferences"));
  }
  return ask ? (
    <aside className="consent">
      <strong>Privacy preferences</strong>
      <p>
        Allow optional usage analytics
        {advertising ? " and advertising" : ""} on this device?
      </p>
      <div className="btn-row">
        <button className="btn" onClick={() => choose(false)}>
          Decline
        </button>
        <button className="btn primary" onClick={() => choose(true)}>
          Allow
        </button>
      </div>
    </aside>
  ) : null;
}
export function DataActions() {
  const [msg, setMsg] = useState("");
  return (
    <div className="btn-row">
      <button
        className="btn"
        onClick={() => {
          try {
            deleteDrafts();
            setMsg("All saved document drafts and pending transfers deleted.");
          } catch {
            setMsg("Browser storage unavailable.");
          }
        }}
      >
        Delete all browser drafts
      </button>
      {clarityEnabled && (
        <button
          className="btn"
          onClick={() => {
            try {
              localStorage.setItem(clarityOptOutKey, "yes");
              window.clarity?.("consentv2", {
                ad_Storage: "denied",
                analytics_Storage: "denied",
              });
              location.reload();
            } catch {
              setMsg("Browser storage unavailable.");
            }
          }}
        >
          Stop Clarity analytics on this device
        </button>
      )}
      {hasOptionalServices && (
        <button className="btn" onClick={() => {
          try {
            if (clarityEnabled && localStorage.getItem(consentKey) === "no") {
              localStorage.setItem(clarityOptOutKey, "yes");
            }
            localStorage.removeItem(consentKey);
            location.reload();
          } catch {
            setMsg("Browser storage unavailable.");
          }
        }}>
          Change privacy preferences
        </button>
      )}
      <span role="status">{msg}</span>
    </div>
  );
}
export function Ad({ place }: { place: keyof typeof brand.slots }) {
  const [enabled, setEnabled] = useState(false),
    sent = useRef(false);
  const slot = brand.slots[place];
  useEffect(() => {
    const update = () =>
      setEnabled(advertising && !!slot && /^\d+$/.test(slot) && consent());
    update();
    window.addEventListener("tk-preferences", update);
    return () => window.removeEventListener("tk-preferences", update);
  }, [slot]);
  useEffect(() => {
    if (enabled && !sent.current) {
      sent.current = true;
      (window.adsbygoogle ??= []).push({});
    }
  }, [enabled]);
  return enabled ? (
    <aside className={"ad ad-" + place} aria-label="Advertisement">
      <ins
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={brand.publisher}
        data-ad-slot={slot}
        data-ad-format="auto"
      />
    </aside>
  ) : null;
}
export function AffiliateLink({
  url,
  children,
}: {
  url: string;
  children: React.ReactNode;
}) {
  return (
    <span>
      <a href={url} rel="sponsored noopener">
        {children}
      </a>{" "}
      · <a href="/affiliate-disclosure/">Affiliate disclosure</a>
    </span>
  );
}
