"use client";
import { useEffect, useState } from "react";
import { Download, Printer, Copy } from "lucide-react";
import {
  schema,
  reviewURL,
  labels,
  payload,
  days,
  types,
  type Values,
} from "@/lib/generator-data";
import type { SymbolFormat } from "@/lib/render-codes";
import "./business-generator.css";

const initial: Values = {
  name: "",
  country: "US",
  type: "LocalBusiness",
  open: "09:00",
  close: "17:00",
  ...Object.fromEntries(days.slice(0, 5).map((day) => [day, "yes"])),
  hours: "no",
  paper: "A4",
  heading: "Review us on Google",
  level: "2",
  format: "code128",
  copies: "1",
  batch: "ITEM-001\nITEM-002\nITEM-003",
  text: "ORDER-1042\nBIN-A3",
  url: "",
};
function save(href: string, name: string) {
  const a = document.createElement("a");
  a.download = name;
  a.href = href;
  a.click();
}
export function BusinessGenerator({ slug }: { slug: string }) {
  const [v, set] = useState(initial),
    [status, say] = useState(""),
    [busy, setBusy] = useState(false);
  const isSchema = slug === "local-business-schema-generator",
    qr = slug === "google-review-qr-code-generator",
    batch = slug === "barcode-label-generator";
  const format: SymbolFormat = qr
    ? "qrcode"
    : batch
      ? (v.format as SymbolFormat)
      : "pdf417";
  let data = "",
    error = "",
    values: string[] = [];
  try {
    if (isSchema) data = schema(v);
    else
      values = qr
        ? [reviewURL(v.url)]
        : batch
          ? labels(v.batch, format, Number(v.copies))
          : [payload(v.text)];
  } catch (e) {
    error = (e as Error).message;
  }
  const script = data
    ? '<script type="application/ld+json">\n' + data + "\n</script>"
    : "";
  const key = values.length ? JSON.stringify([format, values, v.level]) : "";
  const [render, setRender] = useState({
    key: "",
    images: [] as string[],
    error: "",
  });
  useEffect(() => {
    if (!key) return;
    let active = true;
    const timer = setTimeout(async () => {
      try {
        const { renderCodes } = await import("@/lib/render-codes");
        if (!active) return;
        const [sym, items, level] = JSON.parse(key);
        setRender({ key, images: renderCodes(sym, items, level), error: "" });
      } catch {
        if (active)
          setRender({
            key,
            images: [],
            error:
              "Could not encode this data. Shorten the text or try a lower correction level. If needed, reload the page.",
          });
      }
    }, 180);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [key]);
  const images = render.key === key ? render.images : [];
  if (render.key === key && render.error) error = render.error;
  function update(k: string, val: string) {
    say("");
    set((prev) => ({ ...prev, [k]: val }));
  }
  const field = (
    k: string,
    title: string,
    placeholder = "",
    max = 140,
    type = "text",
  ) => (
    <label>
      {title}
      <input
        type={type}
        value={v[k] || ""}
        onChange={(e) => update(k, e.target.value)}
        placeholder={placeholder}
        maxLength={max}
        min={type === "number" ? 1 : undefined}
        max={type === "number" ? 100 : undefined}
      />
    </label>
  );
  const select = (k: string, title: string, opts: Record<string, string>) => (
    <label>
      {title}
      <select value={v[k]} onChange={(e) => update(k, e.target.value)}>
        {Object.entries(opts).map(([id, label]) => (
          <option value={id} key={id}>
            {label}
          </option>
        ))}
      </select>
    </label>
  );
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(script);
      say("Script copied.");
    } catch {
      say("Select the script in the preview and copy it manually.");
    }
  };
  const pdf = async () => {
    setBusy(true);
    say("");
    try {
      const { sheetPDF } = await import("@/lib/code-sheets");
      await sheetPDF({
        name: slug,
        images,
        values,
        letter: v.paper === "US Letter",
        business: v.name,
        heading: v.heading,
        qr,
        labels: batch,
      });
      say("PDF prepared. Test a printed copy before distribution.");
    } catch {
      say("PDF unavailable. Use Print and select Save as PDF.");
    } finally {
      setBusy(false);
    }
  };
  const ready = isSchema ? !!data : !!images.length;
  const changed = Object.keys(v).some((k) => v[k] !== initial[k]);
  return (
    <section
      className="code-work"
      aria-label="Generator workspace"
      data-clarity-mask="true"
    >
      <div className="panel code-inputs">
        <div className="panel-head">
          <h2>
            {isSchema
              ? "Business details"
              : qr
                ? "Review sign"
                : batch
                  ? "Label setup"
                  : "Barcode data"}
          </h2>
          <button
            className="btn small"
            onClick={() => {
              set(initial);
              say("");
            }}
          >
            Reset
          </button>
        </div>
        <div className="section-fields">
          {isSchema ? (
            <>
              {select(
                "type",
                "Business type",
                Object.fromEntries(types.map((t) => [t, t])),
              )}
              {field("name", "Public business name", "Business name")}
              {field("street", "Street address", "Public location only")}
              <div className="code-pair">
                {field("city", "City")}
                {field("region", "State or region (optional)")}
                {field("zip", "Postal code (optional)")}
                {field("country", "Country code", "US", 2)}
              </div>
              {field(
                "website",
                "Location URL (optional)",
                "https://example.com/",
                512,
                "url",
              )}
              {field("phone", "Phone (optional)", "+1 555 010 1234", 40, "tel")}
              {field(
                "image",
                "Image URL (optional)",
                "https://example.com/shop.jpg",
                512,
                "url",
              )}
              {field("price", "Price range (optional)", "$$", 40)}
              {select("hours", "Opening hours", {
                no: "Omit hours",
                yes: "One interval on selected days",
              })}
              {v.hours === "yes" && (
                <>
                  <fieldset>
                    <legend>Open days</legend>
                    <div className="code-days">
                      {days.map((day) => (
                        <label key={day}>
                          <input
                            type="checkbox"
                            checked={v[day] === "yes"}
                            onChange={(e) =>
                              update(day, e.target.checked ? "yes" : "no")
                            }
                          />
                          {day}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  <div className="code-pair">
                    {field("open", "Opens", "", 5, "time")}
                    {field("close", "Closes", "", 5, "time")}
                  </div>
                </>
              )}
            </>
          ) : (
            <>
              {qr ? (
                <>
                  {field(
                    "url",
                    "Google review link or Place ID",
                    "https://g.page/r/…/review",
                    1000,
                  )}
                  <p>
                    In your Business Profile, choose Read reviews → Get more
                    reviews and copy the link.
                  </p>
                  {field(
                    "name",
                    "Business name (optional)",
                    "Your shop or location",
                    55,
                  )}
                  {select("heading", "Sign headline", {
                    "Review us on Google": "Review us on Google",
                    "How was your visit?": "How was your visit?",
                    "Share your feedback": "Share your feedback",
                  })}
                </>
              ) : batch ? (
                <>
                  {select("format", "Barcode type", {
                    code128: "Code 128",
                    code39: "Code 39",
                  })}
                  {v.format === "code39" && (
                    <p>
                      Set your scanner to standard Code 39. Automatic detection
                      can read six-character IDs as Code 32. Test one label
                      before printing a batch.
                    </p>
                  )}
                  <label>
                    Item codes, one per line
                    <textarea
                      rows={6}
                      value={v.batch}
                      onChange={(e) => update("batch", e.target.value)}
                      spellCheck={false}
                    />
                  </label>
                  <p>
                    Up to 32 characters per code and 100 labels per batch.
                    Replace the sample codes before printing.
                  </p>
                  {field(
                    "name",
                    "Shared label heading (optional)",
                    "Warehouse or brand",
                    45,
                  )}
                  {field("copies", "Copies per item", "", 3, "number")}
                </>
              ) : (
                <>
                  <label>
                    Text to encode
                    <textarea
                      rows={5}
                      value={v.text}
                      onChange={(e) => update("text", e.target.value)}
                      spellCheck={false}
                    />
                  </label>
                  <p>
                    Use printable ASCII and line breaks. Replace the example
                    with your own record.
                  </p>
                  {select(
                    "level",
                    "Error correction level",
                    Object.fromEntries(
                      Array.from({ length: 9 }, (_, i) => [i, "Level " + i]),
                    ),
                  )}
                  {field(
                    "name",
                    "Print caption (optional)",
                    "Job reference",
                    55,
                  )}
                </>
              )}
              {select("paper", "PDF paper size", {
                A4: "A4",
                "US Letter": "US Letter",
              })}
            </>
          )}
          <p>Created in this browser. Your entries are cleared on reload.</p>
          {error && (
            <p className={changed ? "error" : ""} role="status">
              {error}
            </p>
          )}
        </div>
      </div>
      <div className="panel code-preview">
        <div className="panel-head">
          <h2>
            {isSchema
              ? "JSON-LD script"
              : qr
                ? "Sign preview"
                : batch
                  ? "Label preview"
                  : "PDF417 preview"}
          </h2>
          <span aria-live="polite">
            {ready
              ? batch
                ? images.length + " labels"
                : "Ready"
              : !error
                ? "Preparing…"
                : ""}
          </span>
        </div>
        <div className="panel-body">
          {isSchema ? (
            <pre tabIndex={0}>
              {script ||
                "Complete your business details to preview the script."}
            </pre>
          ) : ready ? (
            <div className={batch ? "code-grid" : "code-single"}>
              {images.map((src, i) => (
                <div className="code-tile" key={i}>
                  {qr ? (
                    <>
                      <strong>{v.name || "Thank you for visiting"}</strong>
                      <h3>{v.heading}</h3>
                    </>
                  ) : batch && v.name ? (
                    <strong>{v.name}</strong>
                  ) : null}
                  <img
                    src={src}
                    alt={
                      qr
                        ? "Google review QR code"
                        : batch
                          ? "Barcode for " + values[i]
                          : "PDF417 barcode"
                    }
                  />
                  {qr ? (
                    <>
                      <strong>Scan to share your experience on Google</strong>
                      <p>Thank you for your honest feedback</p>
                    </>
                  ) : (
                    <span>{batch ? values[i] : v.name}</span>
                  )}
                  {batch && (
                    <button
                      className="code-save"
                      onClick={() => save(src, "label-" + (i + 1) + ".png")}
                    >
                      Save PNG
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="code-empty">{error || "Generating preview…"}</div>
          )}
          {qr && ready && (
            <p className="code-note">
              Check the destination before printing.{" "}
              <a href={values[0]} target="_blank" rel="noreferrer">
                Open review link ↗
              </a>
            </p>
          )}
          {batch && ready && (
            <p className="code-note">
              PDF fits 12 cut-apart labels per page. Check the first print at
              actual size.
            </p>
          )}
          <div className="btn-row">
            {isSchema ? (
              <>
                <button
                  className="btn primary"
                  disabled={!ready}
                  onClick={copy}
                >
                  <Copy size={16} />
                  Copy script
                </button>
                <button
                  className="btn"
                  disabled={!ready}
                  onClick={() =>
                    save(
                      "data:application/json;charset=utf-8," +
                        encodeURIComponent(data),
                      "local-business.json",
                    )
                  }
                >
                  Download JSON
                </button>
              </>
            ) : (
              <>
                <button
                  className="btn primary"
                  disabled={!ready || busy}
                  onClick={pdf}
                >
                  <Download size={16} />
                  {busy ? "Preparing…" : "Download PDF"}
                </button>
                {!batch && (
                  <button
                    className="btn"
                    disabled={!ready}
                    onClick={() => save(images[0], slug + ".png")}
                  >
                    Download PNG
                  </button>
                )}
                <button
                  className="btn"
                  disabled={!ready}
                  onClick={() => window.print()}
                >
                  <Printer size={16} />
                  Print
                </button>
              </>
            )}
          </div>
          <p role="status">{status}</p>
        </div>
      </div>
    </section>
  );
}
