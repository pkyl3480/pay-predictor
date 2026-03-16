import { jsPDF } from "jspdf";
import { type PayBand, type Proficiency, type Criticality, formatCurrency, countries } from "@/data/payBands";
import { type AssessmentAnswer } from "@/data/assessments";

const levelNames: Record<string, string> = {
  L1: "P1 (Entry)",
  L2: "P2 (Professional)",
  L3: "P3 (Senior)",
  L4: "P4 (Lead)",
  L5: "P5 (Principal)",
  L6: "P6 (Executive)",
};

const proficiencyLabels: Record<Proficiency, string> = {
  1: "1 (learning)",
  2: "2 (developing)",
  3: "3 (mastery)",
  4: "4 (advanced)",
  5: "5 (expert)",
};

interface ExportData {
  band: PayBand;
  level: string;
  proficiency: Proficiency;
  country: string;
  criticality: Criticality;
  proficiencyAnswers: AssessmentAnswer[];
  criticalityAnswers: AssessmentAnswer[];
}

export async function generatePdf(data: ExportData) {
  const { band, level, proficiency, country, criticality, proficiencyAnswers, criticalityAnswers } = data;
  const config = countries.find((c) => c.name === country);
  const sym = config?.currencySymbol ?? "";
  const fmt = (v: number) => formatCurrency(v, sym);

  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const navy = "#111464";
  const gray = "#6b7280";
  const green = "#16a34a";
  const lightGray = "#9ca3af";
  const lineGray = "#e5e7eb";
  const labelX = 20;
  const valueX = 80;
  const maxTextW = pageW - 20 - labelX;

  // --- Logo (top-right) ---
  try {
    const resp = await fetch("/nvo_logo.png");
    const blob = await resp.blob();
    const base64 = await blobToBase64(blob);
    doc.addImage(base64, "PNG", pageW - 50, 12, 35, 14);
  } catch {
    // skip logo if fetch fails
  }

  // --- Title ---
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.setTextColor(navy);
  doc.text("Equitable Pay Range", 20, 25);

  // --- Divider ---
  doc.setDrawColor(lineGray);
  doc.setLineWidth(0.4);
  doc.line(20, 32, pageW - 20, 32);

  // --- Summary section ---
  let y = 44;

  doc.setFontSize(13);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(navy);
  doc.text("Summary", labelX, y);
  y += 10;

  const summaryRows = [
    ["Country", country],
    ["Job level", levelNames[level] ?? level],
    ["Job proficiency", proficiencyLabels[proficiency]],
    ["Criticality", criticality],
  ];

  doc.setFontSize(10);
  for (const [label, value] of summaryRows) {
    doc.setFont("helvetica", "normal");
    doc.setTextColor(gray);
    doc.text(label, labelX, y);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(navy);
    doc.text(value, valueX, y);
    y += 7;
  }

  // --- Pay range section ---
  y += 6;
  doc.setDrawColor(lineGray);
  doc.line(20, y, pageW - 20, y);
  y += 10;

  doc.setFontSize(13);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(navy);
  doc.text("Pay Range", labelX, y);
  y += 10;

  const rangeRows = [
    ["Pay band", `${fmt(band.min)} - ${fmt(band.max)}`],
    ["Proficiency range", `${fmt(band.proficiency_min)} - ${fmt(band.proficiency_max)}`],
    ["Recommended range", `${fmt(band.recommended_min)} - ${fmt(band.recommended_max)}`],
  ];

  const rangeColors = [navy, green, green];

  doc.setFontSize(10);
  for (let i = 0; i < rangeRows.length; i++) {
    const [label, value] = rangeRows[i];
    doc.setFont("helvetica", "normal");
    doc.setTextColor(gray);
    doc.text(label, labelX, y);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(rangeColors[i]);
    doc.text(value, valueX, y);
    y += 7;
  }

  // --- Visual bar ---
  y += 8;
  const barX = 20;
  const barW = pageW - 40;
  const barH = 8;
  const range = band.max - band.min;
  const pct = (v: number) => ((v - band.min) / range) * barW;

  // Full band (light gray)
  doc.setFillColor("#dfe5ec");
  doc.roundedRect(barX, y, barW, barH, 2, 2, "F");

  // Proficiency range (green, light)
  doc.setFillColor(189, 224, 199);
  const profX = barX + pct(band.proficiency_min);
  const profW = pct(band.proficiency_max) - pct(band.proficiency_min);
  doc.roundedRect(profX, y, profW, barH, 2, 2, "F");

  // Recommended range (green, darker)
  doc.setFillColor(22, 163, 74);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const GState = (doc as any).GState;
  doc.setGState(new GState({ opacity: 0.6 }));
  const recX = barX + pct(band.recommended_min);
  const recW = pct(band.recommended_max) - pct(band.recommended_min);
  doc.roundedRect(recX, y, recW, barH, 2, 2, "F");
  doc.setGState(new GState({ opacity: 1 }));

  // Bar labels
  y += barH + 5;
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(gray);
  doc.text(fmt(band.min), barX, y, { align: "left" });
  doc.text(fmt(Math.round((band.min + band.max) / 2)), barX + barW / 2, y, { align: "center" });
  doc.text(fmt(band.max), barX + barW, y, { align: "right" });

  // --- Proficiency justification ---
  y += 14;
  doc.setDrawColor(lineGray);
  doc.line(20, y, pageW - 20, y);
  y += 10;

  doc.setFontSize(13);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(navy);
  doc.text("Proficiency Assessment", labelX, y);
  y += 9;

  y = renderAssessment(doc, proficiencyAnswers, y, labelX, maxTextW, navy, lightGray);

  // --- Criticality justification ---
  y += 6;
  doc.setDrawColor(lineGray);
  doc.line(20, y, pageW - 20, y);
  y += 10;

  doc.setFontSize(13);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(navy);
  doc.text("Criticality Assessment", labelX, y);
  y += 9;

  y = renderAssessment(doc, criticalityAnswers, y, labelX, maxTextW, navy, lightGray);

  // --- Footer ---
  const footerY = doc.internal.pageSize.getHeight() - 15;
  doc.setDrawColor(lineGray);
  doc.line(20, footerY - 5, pageW - 20, footerY - 5);
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(gray);
  const today = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  doc.text(`Generated by Pay Predictor  |  ${today}`, 20, footerY);

  doc.save("equitable-pay-range.pdf");
}

function renderAssessment(
  doc: jsPDF,
  answers: AssessmentAnswer[],
  startY: number,
  x: number,
  maxW: number,
  questionColor: string,
  answerColor: string,
): number {
  let y = startY;
  doc.setFontSize(9);

  for (const { question, answer } of answers) {
    doc.setFont("helvetica", "normal");
    doc.setTextColor(questionColor);
    const qLines = doc.splitTextToSize(question, maxW);
    doc.text(qLines, x, y);
    y += qLines.length * 4;

    doc.setFont("helvetica", "bold");
    doc.setTextColor(answerColor);
    const aLines = doc.splitTextToSize(answer, maxW);
    doc.text(aLines, x, y);
    y += aLines.length * 4 + 4;
  }

  return y;
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}
