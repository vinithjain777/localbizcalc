"use client";
import { useEffect, useState, useRef } from "react";
import {
  Download,
  Plus,
  Save,
  Trash2,
  ChevronUp,
  ChevronDown,
  FileText,
  Eye,
  RotateCcw,
} from "lucide-react";
import type { DocPreset } from "@/lib/doc-presets";
import {
  newDoc,
  day,
  currencies,
  quantityOnlyKinds,
  cash,
  cashRate,
  round,
  totals,
  docSchema,
  validateDoc,
  type Doc,
} from "@/lib/documents";
import { draftKey, goWith, readDraft, take } from "@/lib/storage";
import { track } from "@/lib/events";
type Props = { slug: string; preset: DocPreset };
export function DocumentEditor({ slug, preset: p }: Props) {
  const [d, set] = useState(() => newDoc(p)),
    [message, notice] = useState(""),
    [busy, setBusy] = useState(false),
    [tab, setTab] = useState("Edit"),
    [ready, setReady] = useState(false),
    fileRef = useRef<HTMLInputElement>(null),
    started = useRef(false);
  useEffect(() => {
    const saved = readDraft(slug),
      base = saved || { ...newDoc(p), date: day() },
      t = take(slug);
    let draft = base,
      msg = saved ? "Saved draft restored." : "";
    if (t?.type === "result") {
      const item = { description: t.label, quantity: 1, price: t.value };
      if (saved && saved.currency === "USD" && saved.items.length < 250)
        draft = { ...base, items: [...base.items, item] };
      else
        draft = {
          ...newDoc(p),
          date: day(),
          items: [item],
          fields: p.fields.map((f) => ({ ...f, value: "" })),
          notes: "",
          terms: "",
        };
      msg = "Transferred USD result. Review the new item and save when ready.";
    }
    if (t?.type === "document") {
      const source = t.doc;
      draft = {
        ...source,
        title: p.title,
        number: newDoc(p).number,
        date: day(),
        deadline: "",
        paid: 0,
        received: totals(source, "estimate").at(-1)![1],
        fields: [
          ...p.fields.map((f) => ({ ...f, value: "" })),
          { label: "Source document", value: source.number },
          ...source.fields.filter((f) => f.value),
        ].slice(0, 40),
      };
      msg =
        "Converted from " +
        source.number +
        ". Review dates, items and terms before saving.";
    }
    set(draft);
    notice(msg);
    setReady(true);
    track("tool_viewed", slug);
    if (slug.endsWith("-template")) track("template_selected", slug);
  }, [slug, p]);
  function edit<K extends keyof Doc>(k: K, v: Doc[K]) {
    if (!started.current) {
      track("document_started", slug);
      started.current = true;
    }
    set((prev) => ({ ...prev, [k]: v }));
    notice("Changes are ready to save.");
  }
  function save() {
    try {
      docSchema.parse(d);
      localStorage.setItem(draftKey(slug), JSON.stringify(d));
      notice("Draft saved on this device.");
    } catch {
      notice(
        "Draft could not be saved. Check field values and available browser storage.",
      );
    }
  }
  async function pdf() {
    const error = validateDoc(d, p.kind);
    if (error) {
      notice(error);
      return;
    }
    setBusy(true);
    try {
      track("document_created", slug);
      const { downloadDocument } = await import("@/lib/pdf");
      await downloadDocument(d, p);
      track("pdf_downloaded", slug);
      notice("PDF downloaded.");
    } catch {
      notice(
        "The PDF could not be generated. Check the logo and reload the page to retry.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function logo(file?: File) {
    if (!file) return;
    try {
      if (
        !["image/png", "image/jpeg"].includes(file.type) ||
        file.size > 1024 * 1024
      )
        throw Error();
      const image = await createImageBitmap(file);
      if (image.width * image.height > 16000000) {
        image.close();
        throw Error();
      }
      const canvas = document.createElement("canvas"),
        scale = Math.min(1, 800 / Math.max(image.width, image.height));
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) throw Error();
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      image.close();
      const data = canvas.toDataURL("image/png");
      if (data.length > 1800000) throw Error();
      edit("logo", data);
    } catch {
      notice("Choose a PNG or JPEG up to 1 MB and 16 megapixels.");
    }
    if (fileRef.current) fileRef.current.value = "";
  }
  function changeItem(i: number, patch: Partial<Doc["items"][number]>) {
    edit(
      "items",
      d.items.map((x, j) => (j === i ? { ...x, ...patch } : x)),
    );
  }
  function move(i: number, by: number) {
    const items = d.items.slice();
    [items[i], items[i + by]] = [items[i + by], items[i]];
    edit("items", items);
  }
  function convert(slug: string) {
    const err = validateDoc(d, p.kind);
    if (err) {
      notice(err);
      return;
    }
    try {
      track("result_transferred", slug);
      goWith(slug, {
        type: "document",
        doc:
          p.kind === "price-list"
            ? {
                ...d,
                items: d.items.map((i) => ({
                  ...i,
                  description: [i.itemName, i.description]
                    .filter(Boolean)
                    .join(" · "),
                })),
              }
            : d,
      });
    } catch {
      notice("Enable browser storage to transfer this document.");
    }
  }
  const str = (
    key:
      | "business"
      | "address"
      | "email"
      | "phone"
      | "customer"
      | "customerAddress"
      | "title"
      | "number"
      | "date"
      | "deadline"
      | "notes"
      | "terms"
      | "payment",
    label: string,
    multi = false,
    type = "text",
  ) => (
    <label>
      {label}
      {multi ? (
        <textarea
          maxLength={15000}
          value={d[key]}
          onChange={(e) => edit(key, e.target.value)}
        />
      ) : (
        <input
          type={type}
          maxLength={500}
          value={d[key]}
          onChange={(e) => edit(key, e.target.value)}
        />
      )}
    </label>
  );
  const num = (
    key: "tax" | "discount" | "paid" | "original" | "received",
    label: string,
  ) => (
    <label>
      {label}
      <input
        type="number"
        min="0"
        max={key === "tax" || key === "discount" ? 100 : 1e12}
        step="any"
        value={d[key]}
        onChange={(e) => edit(key, Number(e.target.value))}
      />
    </label>
  );
  return (
    <div className="builder" data-tab={tab}>
      <div className="builder-toolbar">
        <div className="mobile-tabs segmented">
          {["Edit", "Preview"].map((t) => (
            <button key={t} aria-pressed={t === tab} onClick={() => setTab(t)}>
              {t}
            </button>
          ))}
        </div>
        <span className="draft-label">
          <FileText size={16} /> Document workspace
        </span>
        <div className="btn-row">
          <button className="btn small" onClick={save} disabled={!ready}>
            <Save size={16} />
            Save draft
          </button>
          <button
            className="btn primary small"
            onClick={pdf}
            disabled={!ready || busy}
          >
            <Download size={16} />
            {busy ? "Preparing PDF…" : "Download PDF"}
          </button>
        </div>
      </div>
      <div className="editor-status" role="status">
        {message ||
          "Example prices and project details are illustrative and editable."}
      </div>
      <div className="builder-columns">
        <section className="edit-pane panel">
          <h2 className="panel-head">Edit document</h2>
          <details open>
            <summary>Business and {p.partyLabel.toLowerCase()} details</summary>
            <div className="section-fields">
              {str("business", "Business name")}
              {str("address", "Business address", true)}
              <div className="form-grid">
                {str("email", "Business email", false, "email")}
                {str("phone", "Phone", false, "tel")}
              </div>
              <label>
                Business logo · PNG or JPEG, up to 1 MB
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/png,image/jpeg"
                  onChange={(e) => logo(e.target.files?.[0])}
                />
              </label>
              {d.logo && (
                <button className="text-btn" onClick={() => edit("logo", "")}>
                  Remove logo
                </button>
              )}
              {str("customer", p.partyLabel + " name")}
              {str(
                "customerAddress",
                p.partyLabel + " address and contact",
                true,
              )}
            </div>
          </details>
          <details open>
            <summary>Document details</summary>
            <div className="section-fields">
              <div className="form-grid">
                {str("title", "Document title")}
                {str("number", "Document number")}
                {str("date", "Issue date", false, "date")}
                {str("deadline", p.deadlineLabel, false, "date")}
              </div>
              {d.fields.map((f, i) => (
                <label key={i}>
                  {f.label}
                  <textarea
                    value={f.value}
                    maxLength={15000}
                    onChange={(e) =>
                      edit(
                        "fields",
                        d.fields.map((x, j) =>
                          i === j ? { ...x, value: e.target.value } : x,
                        ),
                      )
                    }
                  />
                </label>
              ))}
            </div>
          </details>
          <details open>
            <summary>Line items and pricing</summary>
            <div className="section-fields">
              {d.items.map((item, i) => (
                <fieldset key={i}>
                  <legend>Item {i + 1}</legend>
                  {p.kind === "price-list" && (
                    <div className="form-grid">
                      <label>
                        Category
                        <input
                          value={item.category || ""}
                          maxLength={500}
                          onChange={(e) =>
                            changeItem(i, { category: e.target.value })
                          }
                        />
                      </label>
                      <label>
                        Item name
                        <input
                          value={item.itemName || ""}
                          maxLength={500}
                          onChange={(e) =>
                            changeItem(i, { itemName: e.target.value })
                          }
                        />
                      </label>
                    </div>
                  )}
                  <label>
                    Description
                    <textarea
                      aria-label="Description"
                      maxLength={15000}
                      value={item.description}
                      onChange={(e) =>
                        changeItem(i, { description: e.target.value })
                      }
                    />
                  </label>
                  <div className="form-grid">
                    {p.kind !== "price-list" && (
                      <label>
                        Quantity
                        <input
                          type="number"
                          min="0.000001"
                          step="any"
                          value={item.quantity}
                          onChange={(e) =>
                            changeItem(i, { quantity: +e.target.value })
                          }
                        />
                      </label>
                    )}
                    {!quantityOnlyKinds.has(p.kind) && (
                      <label>
                        Unit price
                        <input
                          type="number"
                          min={p.kind === "change-order" ? undefined : 0}
                          step="any"
                          value={item.price}
                          onChange={(e) =>
                            changeItem(i, { price: +e.target.value })
                          }
                        />
                      </label>
                    )}
                  </div>
                  <div className="item-actions">
                    <button
                      aria-label={"Move item " + (i + 1) + " up"}
                      disabled={i === 0}
                      onClick={() => move(i, -1)}
                    >
                      <ChevronUp size={16} />
                    </button>
                    <button
                      aria-label={"Move item " + (i + 1) + " down"}
                      disabled={i === d.items.length - 1}
                      onClick={() => move(i, 1)}
                    >
                      <ChevronDown size={16} />
                    </button>
                    <button
                      aria-label={"Remove item " + (i + 1)}
                      disabled={d.items.length === 1}
                      onClick={() =>
                        edit(
                          "items",
                          d.items.filter((_, j) => j !== i),
                        )
                      }
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </fieldset>
              ))}
              <button
                className="btn small"
                disabled={d.items.length >= 250}
                onClick={() =>
                  edit("items", [
                    ...d.items,
                    { description: "", quantity: 1, price: 0 },
                  ])
                }
              >
                <Plus size={16} />
                Add line item
              </button>
              {!quantityOnlyKinds.has(p.kind) && <div className="form-grid">
                <label>
                  Currency
                  <select
                    value={d.currency}
                    onChange={(e) =>
                      edit("currency", e.target.value as Doc["currency"])
                    }
                  >
                    {currencies.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </label>
                {p.kind !== "price-list" && (
                  <>
                    {num("discount", "Discount (%)")}
                    {num("tax", "Tax after discount (%)")}
                  </>
                )}
                {p.kind === "invoice" && num("paid", "Amount paid")}
                {p.kind === "receipt" && num("received", "Amount received")}
                {p.kind === "change-order" &&
                  num("original", "Original contract value")}
              </div>}
              {p.kind !== "price-list" && !quantityOnlyKinds.has(p.kind) && (
                <p className="hint">
                  Tax applies to the subtotal after the discount. Enter the rate
                  for this job. Amounts round to two decimal places.
                </p>
              )}
            </div>
          </details>
          <details>
            <summary>Notes, payment and terms</summary>
            <div className="section-fields">
              {str("notes", "Notes", true)}
              {!quantityOnlyKinds.has(p.kind) && str("payment", "Payment instructions", true)}
              {str("terms", "Terms and conditions", true)}
            </div>
          </details>
          <details>
            <summary>Layout and paper size</summary>
            <div className="section-fields form-grid">
              <label>
                Visual template
                <select
                  aria-label="Visual template"
                  value={d.theme}
                  onChange={(e) =>
                    edit("theme", e.target.value as Doc["theme"])
                  }
                >
                  <option>Studio</option>
                  <option>Classic</option>
                </select>
              </label>
              <label>
                Paper size
                <select
                  aria-label="Paper size"
                  value={d.size}
                  onChange={(e) => edit("size", e.target.value as Doc["size"])}
                >
                  <option value="a4">A4</option>
                  <option value="letter">US Letter</option>
                </select>
              </label>
              <label>
                Accent color
                <input
                  type="color"
                  value={d.accent}
                  onChange={(e) => edit("accent", e.target.value)}
                />
              </label>
            </div>
          </details>
          <div className="panel-body btn-row">
            <button
              className="text-btn"
              onClick={() => {
                if (
                  confirm(
                    "Reset the editor to the example? Your saved draft stays available until you save again.",
                  )
                ) {
                  set({ ...newDoc(p), date: day() });
                  notice("Editor reset.");
                }
              }}
            >
              <RotateCcw size={15} />
              Reset editor
            </button>
            <button
              className="text-btn"
              onClick={() => {
                try {
                  localStorage.removeItem(draftKey(slug));
                  notice("Saved draft deleted from this device.");
                } catch {
                  notice("Browser storage unavailable.");
                }
              }}
            >
              <Trash2 size={15} />
              Delete saved draft
            </button>
          </div>
        </section>
        <section className="preview-pane">
          <div className="preview-heading">
            <Eye size={17} />
            <h2>Live preview</h2>
            <span>{d.size === "a4" ? "A4" : "US Letter"}</span>
          </div>
          <DocumentPreview d={d} p={p} />
          <div className="btn-row transfer-row">
            {p.kind !== "invoice" && (
              <button
                className="btn"
                onClick={() => convert("invoice-generator")}
              >
                Convert to invoice
              </button>
            )}
            {p.kind === "estimate" && (
              <button
                className="btn"
                onClick={() => convert("quotation-generator")}
              >
                Create a quotation
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
export function DocumentPreview({ d, p }: { d: Doc; p: DocPreset }) {
  return (
    <article
      aria-label="Document preview"
      className={"paper " + d.theme.toLowerCase()}
      style={{ "--accent": d.accent } as React.CSSProperties}
    >
      {d.logo && <img src={d.logo} alt="Business logo" className="doc-logo" />}
      <h3>{d.title || p.title}</h3>
      <p className="doc-meta">
        {d.number} · {d.date || "Issue date"}
      </p>
      {d.deadline && (
        <p>
          {p.deadlineLabel} · {d.deadline}
        </p>
      )}
      <div className="doc-parties">
        <div>
          <b>{d.business || "Your business"}</b>
          <p>{[d.address, d.email, d.phone].filter(Boolean).join("\n")}</p>
        </div>
        <div>
          <small>{p.partyLabel}</small>
          <b>{d.customer || p.partyLabel + " name"}</b>
          <p>{d.customerAddress}</p>
        </div>
      </div>
      {d.fields
        .filter((f) => f.value)
        .map((f, i) => (
          <div className="doc-block" key={i}>
            <b>{f.label}</b>
            <p>{f.value}</p>
          </div>
        ))}
      <table>
        <thead>
          <tr>
            {(p.kind === "price-list"
              ? ["Category", "Item and description", "Unit price"]
              : quantityOnlyKinds.has(p.kind)
                ? ["Description", "Qty"]
              : ["Description", "Qty", "Price", "Amount"]
            ).map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {d.items.map((i, j) => (
            <tr key={j}>
              {p.kind === "price-list" ? (
                <>
                  <td>{i.category || "General"}</td>
                  <td>
                    <b>{i.itemName}</b>
                    <p>{i.description}</p>
                  </td>
                  <td>{cashRate(i.price, d.currency)}</td>
                </>
              ) : quantityOnlyKinds.has(p.kind) ? (
                <>
                  <td>{i.description}</td>
                  <td>{i.quantity}</td>
                </>
              ) : (
                <>
                  <td>{i.description}</td>
                  <td>{i.quantity}</td>
                  <td>{cashRate(i.price, d.currency)}</td>
                  <td>{cash(round(i.quantity * i.price), d.currency)}</td>
                </>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {p.kind !== "price-list" && !quantityOnlyKinds.has(p.kind) && (
        <div className="doc-totals">
          {totals(d, p.kind).map(([l, n]) => (
            <div key={l}>
              <span>{l}</span>
              <strong>{cash(n, d.currency)}</strong>
            </div>
          ))}
        </div>
      )}
      {[
        ["Notes", d.notes],
        ["Payment instructions", quantityOnlyKinds.has(p.kind) ? "" : d.payment],
        ["Terms and conditions", d.terms],
      ]
        .filter(([, v]) => v)
        .map(([label, v]) => (
          <div key={label} className="doc-block">
            <b>{label}</b>
            <p>{v}</p>
          </div>
        ))}
    </article>
  );
}
