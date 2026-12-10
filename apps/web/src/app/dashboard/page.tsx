"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Download,
  RefreshCw,
  ScanLine,
  Scale,
} from "lucide-react";
import type {
  AuditLogRecord,
  CashierCheckRecord,
  DisputeRecord,
  MerchantProfile,
  ShiftSummary,
} from "../../../../../packages/shared/src";
import { WorkspaceShell } from "@/components/WorkspaceShell";

interface DashboardPayload {
  merchant: MerchantProfile;
  latestShift: ShiftSummary | null;
  shifts: ShiftSummary[];
  disputes: DisputeRecord[];
  logs: AuditLogRecord[];
  cashierChecks: CashierCheckRecord[];
  pjpBreakdown: Array<{
    provider: string;
    pos_idr: number;
    bank_idr: number;
    anomalies: number;
  }>;
  activeQuishingAlert: CashierCheckRecord | null;
}

const formatRp = (n: number) => "Rp " + Math.round(n).toLocaleString("id-ID");

export default function DashboardPage() {
  const [merchantSlug, setMerchantSlug] = useState("kedai-kopi-dramaga");
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async (slug: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/dashboard?merchant=${encodeURIComponent(slug)}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Gagal memuat dashboard");
      setData(json);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard(merchantSlug);
  }, [merchantSlug, loadDashboard]);

  const latest = data?.latestShift ?? null;

  return (
    <WorkspaceShell
      title="Dashboard Pemilik UMKM"
      subtitle="Ringkasan arus kas QRIS lintas PJP, status audit shift, dan peringatan dini kasir"
      merchantSlug={merchantSlug}
      onMerchantChange={setMerchantSlug}
      topAction={
        <>
          <button
            type="button"
            onClick={() => loadDashboard(merchantSlug)}
            className="min-h-[40px] h-10 px-4 rounded-md border border-[#0B1120]/12 bg-white hover:bg-[#F4F4F2] text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            Muat Ulang
          </button>
          <Link
            href="/audit"
            className="min-h-[40px] h-10 px-4 rounded-md bg-[#0B1120] hover:bg-[#1E293B] text-white text-sm font-medium inline-flex items-center gap-2"
          >
            <Scale className="w-4 h-4" /> Mulai Audit Shift
          </Link>
        </>
      }
    >
      <div className="space-y-6">
        {error && (
          <div className="p-4 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]">
            {error}
          </div>
        )}

        {/* Quishing Early Warning Banner */}
        {data?.activeQuishingAlert && (
          <div className="p-5 rounded-lg bg-[#FEF2F2] border border-[#FCA5A5] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-[#B91C1C] shrink-0 mt-0.5" />
              <div className="text-sm">
                <div className="font-semibold text-[#991B1B]">
                  Peringatan Dini Quishing — {data.activeQuishingAlert.cashier_name}
                </div>
                <p className="text-[#7F1D1D] mt-1">
                  {data.activeQuishingAlert.consecutive_unmatched} bukti bayar beruntun tidak
                  ditemukan di ledger PJP dalam 20 menit terakhir. Segera periksa fisik stiker
                  QRIS di meja kasir.
                </p>
              </div>
            </div>
            <Link
              href="/cashier-check"
              className="shrink-0 min-h-[40px] h-10 px-4 rounded-md bg-[#B91C1C] text-white text-sm font-medium inline-flex items-center gap-1.5"
            >
              Periksa Kasir <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        {/* KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-[#0B1120]/8 rounded-lg p-5">
            <div className="text-sm text-[#64748B]">Total POS Shift Terakhir</div>
            <div className="text-2xl sm:text-[26px] font-semibold font-mono tabular-nums mt-1.5">
              {latest ? formatRp(latest.total_pos_idr) : "Rp 0"}
            </div>
            <div className="text-xs text-[#64748B] mt-1.5">
              {latest ? latest.shift_date : "Belum ada audit shift"}
            </div>
          </div>

          <div className="bg-white border border-[#0B1120]/8 rounded-lg p-5">
            <div className="text-sm text-[#64748B]">Dana Cair di Bank</div>
            <div className="text-2xl sm:text-[26px] font-semibold font-mono tabular-nums text-[#059669] mt-1.5">
              {latest ? formatRp(latest.total_bank_settled_idr) : "Rp 0"}
            </div>
            <div className="text-xs text-[#64748B] mt-1.5">
              Rekening {data?.merchant.bank_name ?? "BCA"} {data?.merchant.bank_account_masked ?? ""}
            </div>
          </div>

          <div className="bg-white border border-[#0B1120]/8 rounded-lg p-5">
            <div className="text-sm text-[#64748B]">Selisih / Dana Tertahan</div>
            <div
              className={`text-2xl sm:text-[26px] font-semibold font-mono tabular-nums mt-1.5 ${
                (latest?.total_shortfall_idr ?? 0) > 0 ? "text-[#B91C1C]" : "text-[#0B1120]"
              }`}
            >
              {latest ? formatRp(latest.total_shortfall_idr) : "Rp 0"}
            </div>
            <div className="text-xs text-[#64748B] mt-1.5">
              {latest ? `${latest.anomaly_count} anomali terdeteksi` : "0 anomali"}
            </div>
          </div>

          <div className="bg-white border border-[#0B1120]/8 rounded-lg p-5">
            <div className="text-sm text-[#64748B]">Berkas Sengketa Siap Kirim</div>
            <div className="text-2xl sm:text-[26px] font-semibold font-mono tabular-nums text-[#B45309] mt-1.5">
              {data?.disputes.length ?? 0} Berkas
            </div>
            <div className="text-xs text-[#64748B] mt-1.5">
              PDF RRN + Rujukan BI 2026
            </div>
          </div>
        </div>

        {/* Empty State CTA if no shift audited yet */}
        {!loading && !latest && (
          <div className="bg-white border border-[#0B1120]/10 rounded-xl p-8 text-center space-y-3">
            <h2 className="font-serif text-2xl sm:text-3xl text-[#0B1120]">
              Belum ada audit tutup shift untuk {data?.merchant.name}
            </h2>
            <p className="text-sm text-[#475569] max-w-xl mx-auto leading-relaxed">
              Mulai dengan menjalankan Lapis 1 (Cek Cepat Foto Struk di Depan Kasir) atau Lapis
              2 (Audit 3 Arah CSV POS, Multi-PJP, &amp; Mutasi Bank). Seluruh hasil tersimpan
              nyata di database PostgreSQL.
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-3">
              <Link
                href="/audit"
                className="min-h-[44px] h-11 px-5 rounded-md bg-[#059669] hover:bg-[#047857] text-white text-sm font-semibold inline-flex items-center gap-2"
              >
                <Scale className="w-4 h-4" /> Jalankan Audit 3 Arah Pertama
              </Link>
              <Link
                href="/cashier-check"
                className="min-h-[44px] h-11 px-5 rounded-md border border-[#0B1120]/15 bg-white hover:bg-[#F4F4F2] text-sm font-medium inline-flex items-center gap-2"
              >
                <ScanLine className="w-4 h-4" /> Uji Cek Struk Kasir
              </Link>
            </div>
          </div>
        )}

        {/* Main 2-Column Grid: PJP Breakdown + Recent Shifts */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* PJP Breakdown */}
          <section className="lg:col-span-5 bg-white border border-[#0B1120]/8 rounded-lg p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold">Perbandingan POS vs Cair Bank per PJP</h2>
                <p className="text-sm text-[#64748B]">Berdasarkan shift audit terakhir</p>
              </div>
            </div>

            {data && data.pjpBreakdown.length > 0 ? (
              <div className="space-y-4">
                {data.pjpBreakdown.map((row) => {
                  const pct =
                    row.pos_idr > 0 ? Math.min(100, Math.round((row.bank_idr / row.pos_idr) * 100)) : 0;
                  return (
                    <div key={row.provider} className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-semibold text-[#0B1120]">
                          {row.provider}{" "}
                          {row.anomalies > 0 && (
                            <span className="ml-1.5 px-2 py-0.5 rounded bg-[#FEF2F2] text-[#991B1B] text-xs font-medium">
                              {row.anomalies} anomali
                            </span>
                          )}
                        </span>
                        <span className="font-mono tabular-nums text-[#475569]">
                          {formatRp(row.bank_idr)} / {formatRp(row.pos_idr)}
                        </span>
                      </div>
                      <div className="h-2.5 rounded-full bg-[#F1F5F9] overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            pct >= 98 ? "bg-[#059669]" : pct >= 60 ? "bg-[#D97706]" : "bg-[#DC2626]"
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-[#64748B] py-6 text-center">
                Grafik per PJP (GoPay, BCA, DANA, ShopeePay) akan muncul setelah audit shift pertama dijalankan.
              </p>
            )}
          </section>

          {/* Recent Shifts Table */}
          <section className="lg:col-span-7 bg-white border border-[#0B1120]/8 rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-[#0B1120]/8 flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold">Riwayat Audit Shift</h2>
                <p className="text-sm text-[#64748B]">Tersimpan permanen di PostgreSQL</p>
              </div>
              <Link href="/history" className="text-sm font-medium text-[#059669] hover:underline">
                Lihat Semua
              </Link>
            </div>

            {data && data.shifts.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#FCFCFA] text-[#64748B] border-b border-[#0B1120]/8 text-xs uppercase tracking-wider">
                    <tr>
                      <th className="px-5 py-3 font-medium">Shift</th>
                      <th className="px-5 py-3 font-medium text-right">POS</th>
                      <th className="px-5 py-3 font-medium text-right">Selisih</th>
                      <th className="px-5 py-3 font-medium">Status</th>
                      <th className="px-5 py-3 font-medium text-right">PDF</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#0B1120]/8">
                    {data.shifts.slice(0, 6).map((s) => (
                      <tr key={s.id} className="hover:bg-[#FCFCFA]">
                        <td className="px-5 py-3.5">
                          <div className="font-medium text-[#0B1120]">{s.shift_label}</div>
                          <div className="text-xs font-mono text-[#64748B]">{s.shift_date}</div>
                        </td>
                        <td className="px-5 py-3.5 text-right font-mono tabular-nums">
                          {formatRp(s.total_pos_idr)}
                        </td>
                        <td className="px-5 py-3.5 text-right font-mono tabular-nums text-[#B91C1C]">
                          {s.total_shortfall_idr > 0 ? `-${formatRp(s.total_shortfall_idr)}` : "Rp 0"}
                        </td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`px-2.5 py-1 rounded text-xs font-semibold ${
                              s.status === "APPROVED"
                                ? "bg-[#ECFDF5] text-[#065F46]"
                                : "bg-[#FFFBEB] text-[#92400E]"
                            }`}
                          >
                            {s.status}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <a
                            href={`/api/shifts/${s.id}/report-pdf`}
                            className="inline-flex items-center gap-1.5 text-[#059669] hover:underline font-medium"
                          >
                            <Download className="w-4 h-4" /> PDF
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-8 text-center text-sm text-[#64748B]">
                Belum ada riwayat shift tersimpan.
              </div>
            )}
          </section>
        </div>
      </div>
    </WorkspaceShell>
  );
}
