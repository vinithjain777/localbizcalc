import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { reportSections, type ReportData } from "./report-export";
import { useDocumentFont } from "./pdf-font";
import { brand } from "./config";
export async function downloadCalculatorReport(d: ReportData) {
  const pdf = new jsPDF({ compress: true });
  await useDocumentFont(pdf);
  pdf.setFontSize(17);
  pdf.text(d.title, 14, 20);
  pdf.setFontSize(10);
  pdf.text(
    brand.name + "  ·  " + d.system + "  ·  " + new Date().toLocaleDateString(),
    14,
    28,
  );
  let y = 36;
  for (const section of reportSections(d)) {
    if (y > 255) {
      pdf.addPage();
      y = 18;
    }
    pdf.setFontSize(13);
    pdf.text(section.heading, 14, y);
    autoTable(pdf, {
      startY: y + 3,
      head: [section.headers],
      body: section.rows,
      margin: { top: 16, bottom: 18 },
      styles: {
        font: "Document",
        fontStyle: "normal",
        fontSize: 9,
        overflow: "linebreak",
      },
      headStyles: {
        font: "Document",
        fontStyle: "normal",
        fillColor: "#244d87",
      },
      rowPageBreak: "avoid",
    });
    y =
      (pdf as typeof pdf & { lastAutoTable: { finalY: number } }).lastAutoTable
        .finalY + 12;
  }
  for (let i = 1; i <= pdf.getNumberOfPages(); i++) {
    pdf.setPage(i);
    pdf.setFontSize(8);
    pdf.text(i + " / " + pdf.getNumberOfPages(), 195, 289, { align: "right" });
  }
  pdf.save(d.slug + "-report.pdf");
}
