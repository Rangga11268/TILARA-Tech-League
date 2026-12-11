"use client";

import { useCallback, useEffect, useState } from "react";
import { Download, FileSpreadsheet, FileText } from "lucide-react";
import type { DisputeRecord, ShiftSummary } from "../../../../../packages/shared/src";
import { WorkspaceShell } from "@/components/WorkspaceShell";

const formatRp = (n: number) => "Rp " + Math.round(n).toLocaleString("id-ID");

export default function ReportsPage() {
  const [merchantSlug, setMerchantSlug] = useState("kedai-kopi-dramaga");
  const [shifts, setShifts] = useState<ShiftSummary[]>([]);
  const [disputes, setDisputes] = useState<DisputeRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const loadReports = useCallback(async (slug: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/dashboard?merchant=${encodeURIComponent(slug)}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (res.ok) {
        setShifts(json.shifts ?? []);
        setDisputes(json.disputes ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReports(merchantSlug);
  }, [merchantSlug, loadReports]);

  const totalPos = shifts.reduce((acc, s) => acc + s.total_pos_idr, 0);
  const totalBank = shifts.reduce((acc, s) => acc + s.total_bank_settled_idr, 0);
  const totalShortfall = shifts.reduce((acc, s) => acc + s.total_shortfall_idr, 0);

  return (
    <WorkspaceShell
      title="Pusat Laporan & Ekspor Resmi"
      subtitle="Unduh laporan tutup shift PDF, berkas sengketa RRN, dan data CSV transaksi"
      merchantSlug={merchantSlug}
      onMerchantChange={setMerchantSlug}
    >
      <div className="space-y-6">
        {/* Summary Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-[#0B1120]/10 rounded-xl p-5">
            <div className="text-sm text-[#64748B]">Akumulasi POS Terlapor</div>
            <div className="text-2xl sm:text-[28px] font-semibold font-mono tabular-nums mt-2 text-[#0B1120]">
              {loading ? "..." : formatRp(totalPos)}
            </div>
            <div className="text-xs text-[#64748B] mt-2">{shifts.length} laporan shift</div>
          </div>
          <div className="bg-white border border-[#0B1120]/10 rounded-xl p-5">
            <div className="text-sm text-[#64748B]">Akumulasi Cair di Bank</div>
            <div className="text-2xl sm:text-[28px] font-semibold font-mono tabular-nums mt-2 text-[#0B1120]">
              {loading ? "..." : formatRp(totalBank)}
            </div>
            <div className="text-xs text-[#64748B] mt-2">Mutasi rekening terverifikasi</div>
          </div>
          <div className="bg-white border border-[#0B1120]/10 rounded-xl p-5">
            <div className="text-sm text-[#64748B]">Total Selisih Diklaim</div>
            <div className="text-2xl sm:text-[28px] font-semibold font-mono tabular-nums mt-2 text-[#B91C1C]">
              {loading ? "..." : formatRp(totalShortfall)}
            </div>
            <div className="text-xs text-[#64748B] mt-2">{disputes.length} berkas sengketa PDF</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Shift PDF Reports */}
          <section className="lg:col-span-7 bg-white border border-[#0B1120]/10 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#0B1120]/8">
              <h2 className="text-base font-semibold">Laporan Tutup Shift (PDF)</h2>
              <p className="text-sm text-[#64748B]">Siap cetak untuk pembukuan harian pemilik usaha</p>
            </div>
            {loading ? (
              <div className="p-8 text-center text-sm text-[#64748B]">Memuat daftar laporan...</div>
            ) : shifts.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#64748B]">
                Belum ada laporan shift untuk toko ini.
              </div>
            ) : (
              <div className="divide-y divide-[#0B1120]/8">
                {shifts.map((s) => (
                  <div
                    key={s.id}
                    className="px-6 py-4 flex items-center justify-between gap-4 hover:bg-[#FCFCFA]"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[#0B1120] truncate">
                        {s.shift_label}
                      </div>
                      <div className="text-xs font-mono text-[#64748B] mt-0.5">
                        {s.shift_date} · POS {formatRp(s.total_pos_idr)}
                      </div>
                    </div>
                    <a
                      href={`/api/shifts/${s.id}/report-pdf`}
                      className="min-h-[38px] px-3.5 rounded-md bg-[#0B1120] hover:bg-[#1E293B] text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0"
                    >
                      <FileText className="w-3.5 h-3.5" /> Unduh PDF
                    </a>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* CSV Templates & Dispute PDFs */}
          <section className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-[#0B1120]/10 rounded-xl p-6 space-y-4">
              <div>
                <h2 className="text-base font-semibold">Format &amp; Sampel CSV</h2>
                <p className="text-sm text-[#64748B]">Unduh struktur CSV standar untuk impor manual</p>
              </div>
              <div className="space-y-2.5">
                {[
                  { href: "/api/templates/pos", label: "Template Transaksi POS.csv" },
                  { href: "/api/templates/pjp", label: "Template Settlement Multi-PJP.csv" },
                  { href: "/api/templates/bank", label: "Template Mutasi Bank.csv" },
                ].map((tpl) => (
                  <a
                    key={tpl.href}
                    href={tpl.href}
                    className="min-h-[42px] px-4 rounded-lg border border-[#0B1120]/12 bg-[#FCFCFA] hover:bg-[#F4F4F2] text-sm font-medium text-[#0B1120] flex items-center justify-between"
                  >
                    <span className="inline-flex items-center gap-2">
                      <FileSpreadsheet className="w-4 h-4 text-[#059669]" />
                      {tpl.label}
                    </span>
                    <Download className="w-4 h-4 text-[#64748B]" />
                  </a>
                ))}
              </div>
            </div>

            <div className="bg-white border border-[#0B1120]/10 rounded-xl p-6 space-y-3">
              <h2 className="text-base font-semibold">Surat Komplain RRN ({disputes.length})</h2>
              {disputes.length === 0 ? (
                <p className="text-sm text-[#64748B]">Belum ada berkas sengketa.</p>
              ) : (
                <div className="space-y-2">
                  {disputes.slice(0, 4).map((d) => (
                    <a
                      key={d.id}
                      href={`/api/disputes/${d.id}/pdf`}
                      className="min-h-[40px] px-3.5 py-2 rounded-lg border border-[#0B1120]/10 hover:bg-[#FCFCFA] text-xs flex items-center justify-between gap-2"
                    >
                      <span className="font-mono font-semibold text-[#0B1120] truncate">
                        {d.order_code} · {d.pjp_provider}
                      </span>
                      <span className="font-mono text-[#B91C1C] shrink-0">
                        {formatRp(d.claim_amount_idr)}
                      </span>
                    </a>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </WorkspaceShell>
  );
}
