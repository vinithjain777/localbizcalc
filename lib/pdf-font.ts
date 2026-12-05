import type { jsPDF } from "jspdf";
export async function useDocumentFont(pdf: jsPDF) {
  const font = await fetch("/fonts/document.ttf");
  if (!font.ok) throw Error("Document font unavailable.");
  const bytes = new Uint8Array(await font.arrayBuffer());
  let binary = "";
  for (let i = 0; i < bytes.length; i += 16384)
    binary += String.fromCharCode(...bytes.subarray(i, i + 16384));
  pdf.addFileToVFS("document.ttf", btoa(binary));
  pdf.addFont("document.ttf", "Document", "normal");
  pdf.setFont("Document", "normal");
}
