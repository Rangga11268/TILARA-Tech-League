import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import type {
  DisputeRecord,
  MerchantProfile,
  ReconciliationItem,
  ShiftSummary,
} from "../../../../../packages/shared/src";

function formatRp(n: number): string {
  return "Rp " + Math.round(n).toLocaleString("id-ID");
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.replace(/\s+/g, " ").trim().split(" ");
  const lines: string[] = [];
  let current = "";
  for (const w of words) {
    if ((current + " " + w).trim().length <= maxChars) {
      current = (current + " " + w).trim();
    } else {
      if (current) lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export async function generateShiftReportPdf(params: {
  merchant: MerchantProfile;
  shift: ShiftSummary;
  items: ReconciliationItem[];
}): Promise<Uint8Array> {
  const { merchant, shift, items } = params;
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595.28, 841.89]); // A4
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const mono = await pdfDoc.embedFont(StandardFonts.Courier);

  let y = 795;
  const left = 44;

  page.drawText("TILARA QRIS - LAPORAN TUTUP SHIFT & AUDIT 3 ARAH", {
    x: left,
    y,
    size: 13,
    font: bold,
    color: rgb(0.04, 0.07, 0.13),
  });
  y -= 18;
  page.drawText(
    `Merchant: ${merchant.name} (${merchant.tier}) | NMID: ${merchant.nmid} | Rekening: ${merchant.bank_name} ${merchant.bank_account_masked}`,
    { x: left, y, size: 8.5, font, color: rgb(0.28, 0.33, 0.39) }
  );
  y -= 14;
  page.drawText(
    `Shift: ${shift.shift_label} (${shift.shift_date}) | Status: ${shift.status} | Disetujui oleh: ${shift.approved_by ?? "-"}`,
    { x: left, y, size: 8.5, font, color: rgb(0.28, 0.33, 0.39) }
  );
  y -= 12;
  page.drawLine({
    start: { x: left, y },
    end: { x: 551, y },
    thickness: 1.2,
    color: rgb(0.06, 0.46, 0.43),
  });
  y -= 22;

  // KPI Summary
  const kpis = [
    ["Total POS QRIS", formatRp(shift.total_pos_idr)],
    ["Ekspektasi Net BI", formatRp(shift.total_expected_net_idr)],
    ["Masuk Mutasi Bank", formatRp(shift.total_bank_settled_idr)],
    ["Selisih / Tertahan", formatRp(shift.total_shortfall_idr)],
  ];
  kpis.forEach(([label, val], i) => {
    const x = left + i * 128;
    page.drawText(label, { x, y, size: 8, font, color: rgb(0.4, 0.45, 0.5) });
    page.drawText(val, {
      x,
      y: y - 14,
      size: 10.5,
      font: bold,
      color: i === 3 && shift.total_shortfall_idr > 0 ? rgb(0.72, 0.11, 0.11) : rgb(0.06, 0.09, 0.15),
    });
  });
  y -= 38;

  if (shift.ai_executive_summary) {
    page.drawText("Ringkasan Eksekutif:", { x: left, y, size: 9.5, font: bold });
    y -= 14;
    for (const line of wrapText(shift.ai_executive_summary, 94)) {
      page.drawText(line, { x: left, y, size: 8.5, font, color: rgb(0.22, 0.25, 0.3) });
      y -= 12;
    }
    y -= 10;
  }

  page.drawText("Rincian Transaksi 3 Arah (POS <-> PJP <-> Mutasi Bank):", {
    x: left,
    y,
    size: 9.5,
    font: bold,
  });
  y -= 16;

  // Table header
  page.drawText("ORDER", { x: left, y, size: 7.5, font: bold });
  page.drawText("PJP / RRN", { x: left + 65, y, size: 7.5, font: bold });
  page.drawText("POS", { x: left + 205, y, size: 7.5, font: bold });
  page.drawText("MDR (Akt/BI)", { x: left + 275, y, size: 7.5, font: bold });
  page.drawText("BANK", { x: left + 365, y, size: 7.5, font: bold });
  page.drawText("STATUS", { x: left + 432, y, size: 7.5, font: bold });
  y -= 8;
  page.drawLine({
    start: { x: left, y },
    end: { x: 551, y },
    thickness: 0.6,
    color: rgb(0.82, 0.84, 0.86),
  });
  y -= 13;

  for (const item of items.slice(0, 22)) {
    if (y < 70) break;
    page.drawText(item.order_code, { x: left, y, size: 7.5, font: mono });
    page.drawText(`${item.pjp_provider} / ${item.rrn ?? "NO-RRN"}`, {
      x: left + 65,
      y,
      size: 7.2,
      font: mono,
    });
    page.drawText(formatRp(item.pos_amount_idr), { x: left + 205, y, size: 7.5, font });
    page.drawText(`${formatRp(item.actual_mdr_idr)} / ${formatRp(item.expected_mdr_idr)}`, {
      x: left + 275,
      y,
      size: 7.2,
      font,
    });
    page.drawText(formatRp(item.bank_settled_idr), { x: left + 365, y, size: 7.5, font });
    page.drawText(item.status, {
      x: left + 432,
      y,
      size: 7,
      font: bold,
      color: item.status === "MATCHED" ? rgb(0.06, 0.46, 0.43) : rgb(0.72, 0.11, 0.11),
    });
    y -= 14;
  }

  page.drawText(
    "Dokumen dihasilkan otomatis oleh TILARA QRIS (Tim makan kripik asik - Tech League GDGoC IPB 2026/2027).",
    { x: left, y: 34, size: 7.5, font, color: rgb(0.45, 0.5, 0.55) }
  );

  return pdfDoc.save();
}

export async function generateDisputePacketPdf(params: {
  merchant: MerchantProfile;
  dispute: DisputeRecord;
}): Promise<Uint8Array> {
  const { merchant, dispute } = params;
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595.28, 841.89]);
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const mono = await pdfDoc.embedFont(StandardFonts.Courier);

  let y = 792;
  const left = 48;

  page.drawText("SURAT KOMPLAIN & BUKTI SENGKETA TRANSAKSI QRIS", {
    x: left,
    y,
    size: 13.5,
    font: bold,
    color: rgb(0.04, 0.07, 0.13),
  });
  y -= 18;
  page.drawText(`ID Berkas: ${dispute.id} | Status: ${dispute.status}`, {
    x: left,
    y,
    size: 8.5,
    font: mono,
    color: rgb(0.3, 0.35, 0.4),
  });
  y -= 12;
  page.drawLine({
    start: { x: left, y },
    end: { x: 547, y },
    thickness: 1.4,
    color: rgb(0.06, 0.46, 0.43),
  });
  y -= 26;

  const rows: Array<[string, string]> = [
    ["Kepada Yth.", `Tim Customer Support / Merchant Settlement ${dispute.pjp_provider}`],
    ["Nama Merchant", `${merchant.name} (${merchant.city})`],
    ["NMID / Kategori", `${merchant.nmid} / ${merchant.tier}`],
    ["Rekening Settlement", `${merchant.bank_name} ${merchant.bank_account_masked}`],
    ["Nomor Pesanan POS", dispute.order_code],
    ["Kode RRN / Referensi", dispute.rrn ?? "TIDAK DITEMUKAN DI LEDGER PJP"],
    ["Jenis Pengaduan", dispute.dispute_type],
    ["Nilai Klaim / Selisih", formatRp(dispute.claim_amount_idr)],
    ["Dasar Regulasi BI", dispute.bi_reference],
  ];

  for (const [k, v] of rows) {
    page.drawText(k, { x: left, y, size: 9, font: bold, color: rgb(0.15, 0.18, 0.22) });
    page.drawText(": " + v, { x: left + 135, y, size: 9, font, color: rgb(0.1, 0.13, 0.18) });
    y -= 18;
  }

  y -= 10;
  page.drawText("Kronologi & Bukti Audit 3 Arah:", { x: left, y, size: 10, font: bold });
  y -= 16;
  for (const line of wrapText(dispute.summary, 88)) {
    page.drawText(line, { x: left, y, size: 9.2, font, color: rgb(0.2, 0.24, 0.28) });
    y -= 14;
  }

  y -= 16;
  const closing =
    "Mohon bantuan verifikasi dan tindak lanjut pencairan dana / koreksi potongan MDR sesuai ketentuan Bank Indonesia yang berlaku. Lampiran ini disusun secara deterministik berdasarkan catatan POS, laporan PJP, dan mutasi rekening bank merchant.";
  for (const line of wrapText(closing, 88)) {
    page.drawText(line, { x: left, y, size: 9, font, color: rgb(0.2, 0.24, 0.28) });
    y -= 14;
  }

  y -= 28;
  page.drawText(`Hormat kami,`, { x: left, y, size: 9.5, font });
  y -= 16;
  page.drawText(`Pemilik Usaha — ${merchant.name}`, { x: left, y, size: 9.5, font: bold });

  page.drawText(
    "Siap dilampirkan ke tiket CS PJP terkait atau kanal pengaduan konsumen Bank Indonesia / OJK.",
    { x: left, y: 38, size: 7.8, font, color: rgb(0.45, 0.5, 0.55) }
  );

  return pdfDoc.save();
}
