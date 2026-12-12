
"use client";

import { formatDate, getToday } from "@/lib/gym";

const money = new Intl.NumberFormat("en-IN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function formatAmount(paise) {
  return `INR ${money.format(paise / 100)}`;
}

function safeText(value) {
  return String(value ?? "-")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\x20-\x7E]/g, "?")
    .slice(0, 250);
}

function filename(value) {
  return safeText(value).replace(
    /[^a-zA-Z0-9_-]/g,
    "_"
  );
}

/* ==================== PDF TEMPLATE ==================== */

async function createDocument(title, reference) {
  const { jsPDF } = await import("jspdf");

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  doc.setProperties({
    title,
    author: "GYM OS",
    subject: "Gym membership financial record",
  });

  doc.setFillColor(245, 245, 247);
  doc.rect(0, 0, 210, 297, "F");

  doc.setFillColor(0, 104, 217);
  doc.rect(0, 0, 210, 45, "F");

  doc.setTextColor(255, 255, 255);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(24);
  doc.text("GYM OS", 18, 20);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text("Gym Management Suite", 18, 28);

  doc.setFontSize(9);
  doc.text("DEMO WORKSPACE", 192, 20, {
    align: "right",
  });

  doc.setFillColor(255, 255, 255);
  doc.roundedRect(12, 52, 186, 225, 5, 5, "F");

  doc.setTextColor(29, 29, 31);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text(title, 20, 67);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);

  const referenceLines = doc.splitTextToSize(
    safeText(reference),
    168
  );

  doc.text(referenceLines, 20, 76);

  let y = 84 + referenceLines.length * 4;

  function row(label, value, highlight = false) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 107);
    doc.text(label, 20, y);

    doc.setFont("helvetica", "bold");

    if (highlight) {
      doc.setTextColor(0, 104, 217);
    } else {
      doc.setTextColor(29, 29, 31);
    }

    const lines = doc.splitTextToSize(
      safeText(value),
      105
    );

    doc.text(lines, 190, y, {
      align: "right",
    });

    y += Math.max(1, lines.length) * 4 + 7;

    doc.setDrawColor(229, 229, 234);
    doc.line(20, y - 4, 190, y - 4);
  }

  function finish(name, note) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(100, 100, 107);

    doc.text(
      doc.splitTextToSize(note, 168),
      20,
      253
    );

    doc.setFontSize(8);
    doc.text(
      "Generated on: " + safeText(formatDate(getToday())),
      20,
      268
    );

    doc.text(
      "GYM OS | Demo document",
      190,
      268,
      { align: "right" }
    );

    doc.save(`${filename(name)}.pdf`);
  }

  return { row, finish };
}

/* ==================== PAYMENT RECEIPT ==================== */

export async function downloadReceipt(payment) {
  const reference =
    payment.receiptId || `RCT-${payment.id}`;

  const { row, finish } = await createDocument(
    "Payment Receipt",
    reference
  );

  row("Member name", payment.memberName);
  row("Member ID", payment.memberId);
  row("Membership", payment.planName);
  row("Payment date", formatDate(payment.date));
  row("Payment method", payment.method);
  row("Reference", payment.reference || "-");
  row("Amount received", formatAmount(payment.amount), true);

  finish(
    reference,
    "This receipt represents a manually recorded payment. Demo document; not a tax invoice or bank confirmation."
  );
}

/* ==================== MEMBERSHIP INVOICE ==================== */

export async function downloadInvoice(invoice) {
  const { row, finish } = await createDocument(
    "Membership Invoice",
    invoice.invoiceId
  );

  row("Member name", invoice.memberName);
  row("Member ID", invoice.memberId);
  row("Membership plan", invoice.planName);
  row("Start date", formatDate(invoice.startDate));
  row("Expiry date", formatDate(invoice.endDate));
  row("Membership fee", formatAmount(invoice.fee));
  row("Total received", formatAmount(invoice.paid));
  row("Outstanding", formatAmount(invoice.balance), true);
  row("Payment status", invoice.status.toUpperCase());

  finish(
    invoice.invoiceId,
    "Membership fee statement as of the generation date. Demo document; not a GST tax invoice."
  );
}
