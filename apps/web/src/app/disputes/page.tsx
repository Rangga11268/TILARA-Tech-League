"use client";

import { useCallback, useEffect, useState } from "react";
import { Download, Mail, MessageCircle, Search } from "lucide-react";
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

type DisputeFilter =
  | "ALL"
  | "MDR_OVERCHARGE"
  | "UNSETTLED_T2"
  | "FAKE_RECEIPT_INCIDENT"
  | "CASH_REFUND_HOLD";

export default function DisputesPage() {
  const [merchantSlug, setMerchantSlug] = useState("kedai-kopi-dramaga");
  const [merchant, setMerchant] = useState<MerchantProfile | null>(null);
  const [disputes, setDisputes] = useState<DisputeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<DisputeFilter>("ALL");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const loadDisputes = useCallback(async (slug: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/disputes?merchant=${encodeURIComponent(slug)}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (res.ok) {
        const list = (json.disputes ?? []) as DisputeRecord[];
        setMerchant(json.merchant ?? null);
        setDisputes(list);
        setSelectedId(list[0]?.id ?? null);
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

  const filtered = disputes.filter((d) => {
    if (filter !== "ALL" && d.dispute_type !== filter) return false;
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      return (
        d.order_code.toLowerCase().includes(q) ||
        (d.rrn ?? "").toLowerCase().includes(q) ||
        d.pjp_provider.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const activeDispute = filtered.find((d) => d.id === selectedId) ?? filtered[0] ?? null;
  const totalClaim = disputes.reduce((acc, d) => acc + d.claim_amount_idr, 0);
  const fakeCount = disputes.filter((d) => d.dispute_type === "FAKE_RECEIPT_INCIDENT").length;
  const settlementCount = disputes.filter(
    (d) => d.dispute_type === "MDR_OVERCHARGE" || d.dispute_type === "UNSETTLED_T2"
  ).length;

  return (
    <WorkspaceShell
      title="Pusat Sengketa & Surat Komplain PDF"
      subtitle="Antrean klaim selisih QRIS, unduh berkas PDF bukti RRN, atau kirim ke CS PJP"
      merchantSlug={merchantSlug}
      onMerchantChange={setMerchantSlug}
    >
      <div className="space-y-6">
        {/* 4-Card KPI Strip (Stripe Disputes Pattern) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-[#0B1120]/10 rounded-xl p-5">
            <div className="text-sm text-[#64748B]">Total Berkas Sengketa</div>
            <div className="text-2xl sm:text-[28px] font-semibold font-mono tabular-nums mt-2 text-[#0B1120]">
              {loading ? "..." : `${disputes.length} Berkas`}
            </div>
            <div className="text-xs text-[#64748B] mt-2">Siap unduh PDF &amp; kirim WA</div>
          </div>
          <div className="bg-white border border-[#0B1120]/10 rounded-xl p-5">
            <div className="text-sm text-[#64748B]">Total Nilai Klaim</div>
            <div className="text-2xl sm:text-[28px] font-semibold font-mono tabular-nums mt-2 text-[#0B1120]">
              {loading ? "..." : formatRp(totalClaim)}
            </div>
            <div className="text-xs text-[#64748B] mt-2">Akumulasi selisih terdeteksi</div>
          </div>
          <div className="bg-white border border-[#0B1120]/10 rounded-xl p-5">
            <div className="text-sm text-[#64748B]">Kelebihan MDR / T+2</div>
            <div className="text-2xl sm:text-[28px] font-semibold font-mono tabular-nums mt-2 text-[#0B1120]">
              {loading ? "..." : `${settlementCount} Kasus`}
            </div>
            <div className="text-xs text-[#64748B] mt-2">Rujukan aturan BI 2026</div>
          </div>
          <div className="bg-white border border-[#0B1120]/10 rounded-xl p-5">
            <div className="text-sm text-[#64748B]">Indikasi Struk Palsu</div>
            <div className="text-2xl sm:text-[28px] font-semibold font-mono tabular-nums mt-2 text-[#0B1120]">
              {loading ? "..." : `${fakeCount} Kasus`}
            </div>
            <div className="text-xs text-[#64748B] mt-2">Tanpa jejak RRN di PJP</div>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-white border border-[#0B1120]/10 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ["ALL", "Semua"],
                ["MDR_OVERCHARGE", "Kelebihan MDR"],
                ["UNSETTLED_T2", "Dana T+2"],
                ["FAKE_RECEIPT_INCIDENT", "Struk Palsu"],
                ["CASH_REFUND_HOLD", "Refund Tunai"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium transition cursor-pointer ${
                  filter === key
                    ? "bg-[#0B1120] text-white"
                    : "bg-[#F4F4F2] text-[#475569] hover:text-[#0B1120]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari Order, RRN, atau PJP..."
              className="w-full min-h-[38px] pl-9 pr-3 rounded-md border border-[#0B1120]/12 bg-[#FCFCFA] text-sm focus:outline-none focus:border-[#059669]"
            />
          </div>
        </div>

        {/* 60/40 Split: Queue Table + Active Dispute Inspector */}
        {loading ? (
          <div className="bg-white border border-[#0B1120]/10 rounded-xl p-8 text-center text-sm text-[#64748B]">
            Memuat berkas sengketa dari PostgreSQL...
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white border border-[#0B1120]/10 rounded-xl p-8 text-center text-sm text-[#64748B]">
            Belum ada berkas sengketa yang cocok. Jalankan <strong>Audit Tutup Shift</strong> lalu klik{" "}
            <strong>Approve</strong> untuk menghasilkan PDF Surat Komplain RRN secara otomatis.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left 7 cols: Scannable Queue Table */}
            <section className="lg:col-span-7 bg-white border border-[#0B1120]/10 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#FCFCFA] text-[#64748B] border-b border-[#0B1120]/8 text-xs uppercase tracking-wider">
                    <tr>
                      <th className="px-5 py-3 font-medium">Order &amp; PJP</th>
                      <th className="px-5 py-3 font-medium">Jenis Sengketa</th>
                      <th className="px-5 py-3 font-medium text-right">Nilai Klaim</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#0B1120]/8">
                    {filtered.map((d) => {
                      const active = activeDispute?.id === d.id;
                      return (
                        <tr
                          key={d.id}
                          onClick={() => setSelectedId(d.id)}
                          className={`cursor-pointer transition-colors ${
                            active ? "bg-[#ECFDF5]/60" : "hover:bg-[#FCFCFA]"
                          }`}
                        >
                          <td className="px-5 py-3.5">
                            <div className="font-mono font-semibold text-[#0B1120]">
                              {d.order_code}
                            </div>
                            <div className="text-xs text-[#64748B]">
                              {d.pjp_provider} · {d.rrn ?? "Tanpa RRN"}
                            </div>
                          </td>
                          <td className="px-5 py-3.5">
                            <span className="inline-flex items-center gap-2 text-xs font-medium text-[#0B1120]">
                              <span className="w-2 h-2 rounded-full bg-[#DC2626] shrink-0" />
                              {getTypeLabel(d.dispute_type)}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-right font-mono font-semibold tabular-nums text-[#B91C1C]">
                            {formatRp(d.claim_amount_idr)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Right 5 cols: Active Dispute Inspector */}
            {activeDispute && (
              <aside className="lg:col-span-5 bg-white border border-[#0B1120]/10 rounded-xl p-6 space-y-5 sticky top-20">
                <div className="flex items-start justify-between gap-3 border-b border-[#0B1120]/8 pb-4">
                  <div>
                    <div className="font-mono text-sm font-bold text-[#0B1120]">
                      {activeDispute.order_code}
                    </div>
                    <div className="text-xs text-[#64748B] mt-0.5">
                      {activeDispute.pjp_provider} · RRN:{" "}
                      <span className="font-mono text-[#0B1120]">
                        {activeDispute.rrn ?? "Tanpa RRN"}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-[#64748B]">Nilai Klaim</div>
                    <div className="text-xl font-mono font-semibold tabular-nums text-[#B91C1C]">
                      {formatRp(activeDispute.claim_amount_idr)}
                    </div>
                  </div>
                </div>

                {/* 4-Step Dispute Stepper */}
                <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
                  <div className="p-2 rounded-md bg-[#ECFDF5] text-[#065F46] font-semibold">
                    1. Terdeteksi
                  </div>
                  <div className="p-2 rounded-md bg-[#ECFDF5] text-[#065F46] font-semibold">
                    2. Surat PDF Siap
                  </div>
                  <div className="p-2 rounded-md bg-[#F4F4F2] text-[#475569] font-medium">
                    3. Kirim ke CS
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#0B1120]">Kronologi &amp; Temuan</div>
                  <p className="text-sm text-[#334155] leading-relaxed">
                    {activeDispute.summary}
                  </p>
                </div>

                <div className="p-3.5 rounded-lg bg-[#FCFCFA] border border-[#0B1120]/8 text-xs space-y-1">
                  <div className="text-[#64748B]">Dasar Regulasi Bank Indonesia</div>
                  <div className="font-medium text-[#0B1120]">{activeDispute.bi_reference}</div>
                </div>

                <div className="space-y-2.5 pt-1">
                  <a
                    href={`/api/disputes/${activeDispute.id}/pdf`}
                    className="w-full min-h-[44px] px-4 rounded-md bg-[#0B1120] hover:bg-[#1E293B] text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4" /> Unduh Surat Komplain PDF
                  </a>
                  <div className="grid grid-cols-2 gap-2.5">
                    <a
                      href={buildWhatsAppLink(activeDispute)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[42px] px-4 rounded-md bg-[#059669] hover:bg-[#047857] text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
                    >
                      <MessageCircle className="w-4 h-4" /> Kirim WA
                    </a>
                    <a
                      href={buildMailtoLink(activeDispute)}
                      className="min-h-[42px] px-4 rounded-md border border-[#0B1120]/15 bg-white hover:bg-[#F4F4F2] text-sm font-medium inline-flex items-center justify-center gap-2"
                    >
                      <Mail className="w-4 h-4" /> Email CS
                    </a>
                  </div>
                </div>
              </aside>
            )}
          </div>
        )}
      </div>
    </WorkspaceShell>
  );
}
