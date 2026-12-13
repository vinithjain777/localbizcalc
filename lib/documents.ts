import { z } from "zod";
import type { DocPreset } from "./doc-presets";
const short = z.string().max(500),
  long = z.string().max(15000);
const num = z.number().finite().min(0).max(1e12);
export const currencies = ["USD", "EUR", "GBP", "CAD", "AUD", "INR"] as const;
export const quantityOnlyKinds = new Set([
  "delivery-note", "job-completion-certificate", "packing-slip",
  "progress-report", "project-schedule",
]);
export const docSchema = z.object({
  title: short,
  number: short,
  business: short,
  address: long,
  email: short,
  phone: short,
  customer: short,
  customerAddress: long,
  date: short,
  deadline: short,
  currency: z.enum(currencies),
  logo: z
    .string()
    .max(1800000)
    .regex(/^(?:|data:image\/(?:png|jpeg);base64,[A-Za-z0-9+/=]+)$/),
  accent: z.string().regex(/^#[0-9a-f]{6}$/i),
  size: z.enum(["a4", "letter"]),
  theme: z.enum(["Studio", "Classic"]),
  items: z
    .array(
      z.object({
        description: long,
        itemName: short.optional(),
        category: short.optional(),
        quantity: num,
        price: z.number().finite().min(-1e12).max(1e12),
      }),
    )
    .min(1)
    .max(250),
  fields: z.array(z.object({ label: short, value: long })).max(40),
  notes: long,
  terms: long,
  payment: long,
  tax: num.max(100),
  discount: num.max(100),
  paid: num,
  original: num,
  received: num,
});
export type Doc = z.infer<typeof docSchema>;
export function day() {
  const now = new Date();
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
}
export function newDoc(p: DocPreset): Doc {
  return {
    title: p.title,
    number: p.kind.slice(0, 3).toUpperCase() + "-001",
    business: "",
    address: "",
    email: "",
    phone: "",
    customer: "",
    customerAddress: "",
    date: "",
    deadline: "",
    currency: "USD",
    logo: "",
    accent: "#2563eb",
    size: "a4",
    theme: "Studio",
    items: p.items.map((x) =>
      p.kind === "price-list"
        ? {
            ...x,
            category: x.description.split(" · ")[0],
            itemName: x.description.split(" · ")[1] || x.description,
            description: "",
          }
        : { ...x },
    ),
    fields: p.fields.map((x) => ({ ...x })),
    notes: p.notes,
    terms: p.terms,
    payment: "",
    tax: 0,
    discount: 0,
    paid: 0,
    original: 0,
    received: round(p.items.reduce((s, i) => s + round(i.quantity * i.price), 0)),
  };
}
export function round(n: number) {
  const cents = Math.abs(n) * 100;
  const halfway = Math.floor(cents) + 0.5;
  // Recover a half cent displaced by floating-point arithmetic.
  const nearHalf = Math.abs(cents - halfway) <= Math.min(0.25, Number.EPSILON * cents);
  const magnitude = Math.round(nearHalf ? halfway : cents) / 100;
  return magnitude === 0 ? 0 : Math.sign(n) * magnitude;
}
export function totals(d: Doc, kind: string) {
  const subtotal = round(
      d.items.reduce((s, i) => s + round(i.quantity * i.price), 0),
    ),
    discount = round((subtotal * d.discount) / 100),
    tax = round(((subtotal - discount) * d.tax) / 100),
    total = round(subtotal - discount + tax);
  const lines: [string, number][] = [
    ["Subtotal", subtotal],
    ["Discount (" + d.discount + "%)", -discount],
    ["Tax (" + d.tax + "%)", tax],
    [kind === "change-order" ? "Change amount" : "Total", total],
  ];
  if (kind === "invoice")
    lines.push(["Amount paid", d.paid], ["Balance due", round(total - d.paid)]);
  if (kind === "receipt") lines.push(["Amount received", d.received]);
  if (kind === "change-order")
    lines.push(
      ["Original contract", d.original],
      ["Revised contract", round(d.original + total)],
    );
  return lines;
}
export function cash(n: number, currency: string, maximumFractionDigits = 2) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits }).format(n);
}
export const cashRate = (n: number, currency: string) => cash(n, currency, 20);
export function validateDoc(d: Doc, kind: string) {
  if (!docSchema.safeParse(d).success)
    return "Check the document fields and numeric limits.";
  if (!d.title.trim() || !d.number.trim())
    return "Enter a document title and number.";
  if (!d.date) return "Enter the issue date.";
  if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email))
    return "Enter a valid business email.";
  if (
    d.items.some(
      (i) =>
        !(kind === "price-list"
          ? i.itemName?.trim() || i.description.trim()
          : i.description.trim()) ||
        i.quantity <= 0 ||
        (kind !== "change-order" && i.price < 0),
    )
  )
    return "Each item needs a description, positive quantity and valid price.";
  return "";
}
