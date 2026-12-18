export type SheetOptions = {
  name: string;
  images: string[];
  values: string[];
  letter: boolean;
  heading: string;
  business: string;
  labels: boolean;
  qr: boolean;
};
export async function sheetPDF(o: SheetOptions) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({
    unit: "mm",
    format: o.letter ? "letter" : "a4",
    compress: true,
  });
  const page = doc.internal.pageSize,
    w = page.getWidth(),
    h = page.getHeight();
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;
  const aliases = new Map<string, number>();
  const cols = o.labels ? 2 : 1,
    rows = o.labels ? 6 : 1,
    cw = (w - 20) / cols,
    ch = (h - 20) / rows;
  for (let i = 0; i < o.images.length; i++) {
    if (i && i % (cols * rows) === 0) doc.addPage();
    const x = 10 + (i % cols) * cw,
      y = 10 + (Math.floor(i / cols) % rows) * ch;
    const cached = aliases.get(o.images[i]);
    if (cached === undefined) {
      canvas.width = o.labels ? 1200 : 1800;
      canvas.height = Math.round((canvas.width * ch) / cw);
      const width = canvas.width,
        height = canvas.height;
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, width, height);
      const text = (s: string, size: number, at: number, color = "#102940") => {
        ctx.textAlign = "center";
        ctx.fillStyle = color;
        ctx.font = "bold " + size + "px Arial, sans-serif";
        ctx.fillText(s, width / 2, at, width * 0.92);
      };
      const img = new Image();
      img.src = o.images[i];
      await img.decode();
      if (o.labels) {
        if (o.business) text(o.business, 34, 50);
        text(o.values[i], 38, height - 26);
      } else if (o.qr) {
        text(o.business || "Thank you for visiting", 70, height * 0.13);
        text(o.heading, 100, height * 0.23, "#164fbb");
        text("Scan to share your experience on Google", 58, height * 0.86);
        text("Thank you for your honest feedback", 46, height * 0.91);
      } else {
        text("PDF417", 65, height * 0.18);
        text(o.business, 52, height * 0.78);
      }
      const scale = Math.min(
        (width * (o.qr ? 0.74 : 0.93)) / img.width,
        (height * (o.labels ? 0.7 : 0.5)) / img.height,
      );
      const dw = Math.floor(img.width * scale),
        dh = Math.floor(img.height * scale);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(
        img,
        Math.round((width - dw) / 2),
        Math.round((height - dh) / 2) + (o.qr ? Math.round(height * 0.035) : 0),
        dw,
        dh,
      );
      aliases.set(o.images[i], i);
    }
    const alias = String(cached ?? i);
    doc.addImage(
      cached === undefined ? canvas.toDataURL("image/png") : o.images[i],
      "PNG",
      x,
      y,
      cw,
      ch,
      alias,
      "FAST",
    );
    if (o.labels) {
      doc.setDrawColor(190);
      doc.rect(x, y, cw, ch);
    }
  }
  doc.save(o.name + ".pdf");
}
