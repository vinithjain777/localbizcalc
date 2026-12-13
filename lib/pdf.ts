import { useDocumentFont } from "./pdf-font";
import type { Doc } from "./documents";
import { totals, round, quantityOnlyKinds } from "./documents";
import type { DocPreset } from "./doc-presets";
export async function downloadDocument(d: Doc, p: DocPreset) {
  const [{ jsPDF }, { default: table }] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ]);
  const pdf = new jsPDF({ unit: "mm", format: d.size, compress: true });
  const w = pdf.internal.pageSize.getWidth(),
    h = pdf.internal.pageSize.getHeight(),
    m = 17,
    usable = w - 2 * m;
  await useDocumentFont(pdf);
  let y = m;
  const page = () => {
    pdf.addPage();
    y = m;
  };
  const write = (value: string, size = 10, color = "#27364b") => {
    if (!value.trim()) return;
    pdf.setFontSize(size);
    pdf.setTextColor(color);
    const lines: string[] = pdf.splitTextToSize(value, usable);
    const step = size * 0.48;
    for (const line of lines) {
      if (y + step > h - m - 4) page();
      pdf.text(line, m, y + step);
      y += step;
    }
    y += 2;
  };
  if (d.theme === "Studio") {
    pdf.setFillColor(d.accent);
    pdf.rect(0, 0, w, 4, "F");
  }
  if (d.logo) {
    const img = pdf.getImageProperties(d.logo);
    const scale = Math.min(30 / img.width, 17 / img.height);
    pdf.addImage(
      d.logo,
      img.fileType,
      m,
      y,
      img.width * scale,
      img.height * scale,
    );
    y += img.height * scale + 3;
  }
  write(d.title, 22, d.accent);
  write(
    d.number +
      "    |    " +
      d.date +
      (d.deadline ? "    |    " + p.deadlineLabel + " " + d.deadline : ""),
    10,
  );
  y += 3;
  write(d.business || "Business", 13, d.accent);
  write([d.address, d.email, d.phone].filter(Boolean).join("\n"));
  write(p.partyLabel, 11, d.accent);
  write([d.customer, d.customerAddress].filter(Boolean).join("\n"));
  const money = (n: number, maximumFractionDigits = 2) =>
    d.currency +
    " " +
    n.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits,
    });
  for (const f of d.fields)
    if (f.value.trim()) {
      if (y + 18 > h - m) page();
      write(f.label, 11, d.accent);
      write(f.value);
    }
  table(pdf, {
    startY: y + 4,
    head: [
      p.kind === "price-list"
        ? ["Category", "Item and description", "Unit price"]
        : quantityOnlyKinds.has(p.kind)
          ? ["Description", "Qty"]
        : ["Description", "Qty", "Unit price", "Amount"],
    ],
    body: d.items.map((i) =>
      p.kind === "price-list"
        ? [
            i.category || "General",
            [i.itemName, i.description].filter(Boolean).join("\n"),
            money(i.price, 20),
          ]
        : quantityOnlyKinds.has(p.kind)
          ? [i.description, String(i.quantity)]
        : [
            i.description,
            String(i.quantity),
            money(i.price, 20),
            money(round(i.quantity * i.price)),
          ],
    ),
    margin: { left: m, right: m, top: m, bottom: m + 6 },
    theme: d.theme === "Studio" ? "striped" : "grid",
    styles: {
      font: "Document",
      fontStyle: "normal",
      fontSize: 9,
      cellPadding: 2.5,
      overflow: "linebreak",
    },
    headStyles: {
      fillColor: d.accent,
      fontStyle: "normal",
      textColor: "#ffffff",
    },
    columnStyles: {
      0: { cellWidth: usable * 0.43 },
      1: { halign: "right" },
      2: { halign: "right" },
      3: { halign: "right" },
    },
    rowPageBreak: "avoid",
  });
  y =
    (pdf as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable
      .finalY + 5;
  if (p.kind !== "price-list" && !quantityOnlyKinds.has(p.kind))
    for (const [label, amount] of totals(d, p.kind))
      write(label + "    " + money(amount), 11);
  for (const [label, value] of [
    ["Notes", d.notes],
    ["Payment instructions", quantityOnlyKinds.has(p.kind) ? "" : d.payment],
    ["Terms and conditions", d.terms],
  ])
    if (value) {
      if (y + 18 > h - m) page();
      write(label, 11, d.accent);
      write(value);
    }
  const pages = pdf.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    pdf.setPage(i);
    pdf.setFontSize(8);
    pdf.setTextColor("#475569");
    pdf.text(i + " / " + pages, w - m, h - 8, { align: "right" });
  }
  pdf.save(
    (d.number + "-" + d.title)
      .normalize("NFKC")
      .replace(/[^\p{L}\p{N}_.-]+/gu, "-")
      .slice(0, 110) + ".pdf",
  );
}
