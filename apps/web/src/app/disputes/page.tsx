"use client";

import { useCallback, useEffect, useState } from "react";
import { Download, Mail, MessageCircle } from "lucide-react";
import type { DisputeRecord, MerchantProfile } from "../../../../../packages/shared/src";
import { WorkspaceShell } from "@/components/WorkspaceShell";

const formatRp = (n: number) => "Rp " + Math.round(n).toLocaleString("id-ID");

const DISPUTE_TYPE_LABEL: Record<string, string> = {
  MDR_OVERCHARGE: "Kelebihan Potong MDR",
  UNSETTLED_T2: "Dana Belum Cair (T+2)",
  FAKE_RECEIPT_INCIDENT: "Indikasi Struk Palsu / Quishing",
  CASH_REFUND_HOLD: "Refund Tunai Tanpa Izin",
  AMOUNT_MISMATCH: "Selisih Nominal",
};

export default function DisputesPage() {
  const [merchantSlug, setMerchantSlug] = useState("kedai-kopi-dramaga");
  const [merchant, setMerchant] = useState<MerchantProfile | null>(null);
  const [disputes, setDisputes] = useState<DisputeRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const loadDisputes = useCallback(async (slug: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/disputes?merchant=${encodeURIComponent(slug)}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (res.ok) {
        setMerchant(json.merchant ?? null);
        setDisputes(json.disputes ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDisputes(merchantSlug);
  }, [merchantSlug, loadDisputes]);

  function getTypeLabel(type: string): string {
    return DISPUTE_TYPE_LABEL[type] ?? type;
  }

  function buildWhatsAppLink(d: DisputeRecord): string {
    const msg = [
      `Halo Tim CS ${d.pjp_provider},`,
      `Saya pemilik usaha ${merchant?.name ?? "UMKM"} (NMID: ${merchant?.nmid ?? "-"}).`,
      `Mohon bantuan tindak lanjut ${getTypeLabel(d.dispute_type)} untuk pesanan ${d.order_code} (RRN: ${d.rrn ?? "Tanpa RRN"}) senilai ${formatRp(d.claim_amount_idr)}.`,
      `Dasar aturan: ${d.bi_reference}.`,
      `Rincian: ${d.summary}`,
    ].join("\n");
    return `https://wa.me/?text=${encodeURIComponent(msg)}`;
  }

  function buildMailtoLink(d: DisputeRecord): string {
    const subject = `[Komplain QRIS] ${getTypeLabel(d.dispute_type)} - ${d.order_code} (${d.rrn ?? "Tanpa RRN"})`;
    const body = [
      `Yth. Tim Merchant Settlement ${d.pjp_provider},`,
      "",
      `Merchant: ${merchant?.name ?? "UMKM"} (NMID: ${merchant?.nmid ?? "-"})`,
      `Order POS: ${d.order_code}`,
      `RRN: ${d.rrn ?? "Tidak ditemukan"}`,
      `Nilai Klaim: ${formatRp(d.claim_amount_idr)}`,
      `Dasar Regulasi: ${d.bi_reference}`,
      "",
      `Kronologi: ${d.summary}`,
      "",
      "Terlampir PDF Surat Komplain resmi dari TILARA QRIS.",
    ].join("\n");
    return `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  return (
    <WorkspaceShell
      title="Pusat Sengketa & Surat Komplain PDF"
      subtitle="Unduh berkas PDF bukti RRN siap unggah atau kirim langsung via WhatsApp / Email ke CS PJP"
      merchantSlug={merchantSlug}
      onMerchantChange={setMerchantSlug}
    >
      <div className="space-y-4">
        {loading ? (
          <div className="bg-white border border-[#0B1120]/10 rounded-xl p-8 text-center text-sm text-[#64748B]">
            Memuat berkas sengketa dari PostgreSQL...
          </div>
        ) : disputes.length === 0 ? (
          <div className="bg-white border border-[#0B1120]/10 rounded-xl p-8 text-center text-sm text-[#64748B]">
            Belum ada berkas sengketa. Jalankan <strong>Audit Tutup Shift</strong> lalu klik{" "}
            <strong>Approve</strong> untuk menghasilkan PDF Surat Komplain RRN secara otomatis.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {disputes.map((d) => (
              <article
                key={d.id}
                className="bg-white border border-[#0B1120]/10 rounded-xl p-6 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-[#0B1120]/8 pb-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-sm font-bold text-[#0B1120]">
                        {d.order_code}
                      </span>
                      <span className="px-2.5 py-0.5 rounded bg-[#FEF2F2] text-[#991B1B] text-xs font-semibold">
                        {getTypeLabel(d.dispute_type)}
                      </span>
                    </div>
                    <div className="text-xs text-[#64748B]">
                      Penyedia: <strong className="text-[#0B1120]">{d.pjp_provider}</strong> · RRN:{" "}
                      <span className="font-mono text-[#0B1120]">{d.rrn ?? "Tanpa RRN"}</span>
                    </div>
                  </div>

                  <div className="sm:text-right shrink-0">
                    <div className="text-xs text-[#64748B]">Nilai Klaim</div>
                    <div className="text-lg font-mono font-semibold tabular-nums text-[#B91C1C]">
                      {formatRp(d.claim_amount_idr)}
                    </div>
                  </div>
                </div>

                <p className="text-sm text-[#334155] leading-relaxed">{d.summary}</p>

                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-1">
                  <div className="text-xs text-[#64748B]">
                    Dasar Aturan BI: <span className="text-[#0B1120] font-medium">{d.bi_reference}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <a
                      href={`/api/disputes/${d.id}/pdf`}
                      className="min-h-[40px] h-10 px-4 rounded-md bg-[#0B1120] hover:bg-[#1E293B] text-white text-sm font-semibold inline-flex items-center gap-2"
                    >
                      <Download className="w-4 h-4" /> Unduh Surat PDF
                    </a>
                    <a
                      href={buildWhatsAppLink(d)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[40px] h-10 px-4 rounded-md bg-[#059669] hover:bg-[#047857] text-white text-sm font-semibold inline-flex items-center gap-2"
                    >
                      <MessageCircle className="w-4 h-4" /> Kirim WA
                    </a>
                    <a
                      href={buildMailtoLink(d)}
                      className="min-h-[40px] h-10 px-4 rounded-md border border-[#0B1120]/15 bg-white hover:bg-[#F4F4F2] text-sm font-medium inline-flex items-center gap-2"
                    >
                      <Mail className="w-4 h-4" /> Email
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </WorkspaceShell>
  );
}
