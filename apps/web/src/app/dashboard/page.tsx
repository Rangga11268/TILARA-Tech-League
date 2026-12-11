"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  EyeOff,
  FileWarning,
  RefreshCw,
  ScanLine,
  Scale,
  X,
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

type MetricTab = "pos" | "bank" | "shortfall" | "disputes";
type ShiftFilter = "ALL" | "PENDING_APPROVAL" | "SHORTFALL" | "APPROVED";

const PJP_BADGE: Record<string, string> = {
  GOPAY: "GP",
  BCA: "BC",
  DANA: "DN",
  SHOPEEPAY: "SP",
  OVO: "OV",
};

export default function DashboardPage() {
  const [merchantSlug, setMerchantSlug] = useState("kedai-kopi-dramaga");
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeMetric, setActiveMetric] = useState<MetricTab>("pos");
  const [shiftFilter, setShiftFilter] = useState<ShiftFilter>("ALL");
  const [privateMode, setPrivateMode] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    try {
      setShowGuide(window.localStorage.getItem("tilara_hide_guide") !== "1");
    } catch {
      setShowGuide(true);
    }
  }, []);

  function dismissGuide() {
    setShowGuide(false);
    try {
      window.localStorage.setItem("tilara_hide_guide", "1");
    } catch {
      // ignore
    }
  }

  const maskRp = (n: number) => (privateMode ? "Rp ••••••" : formatRp(n));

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
  const shiftsChrono = [...(data?.shifts ?? [])].slice(0, 8).reverse();
  const filteredShifts = (data?.shifts ?? []).filter((s) => {
    if (shiftFilter === "PENDING_APPROVAL") return s.status !== "APPROVED";
    if (shiftFilter === "SHORTFALL") return s.total_shortfall_idr > 0;
    if (shiftFilter === "APPROVED") return s.status === "APPROVED";
    return true;
  });

  const pendingShifts = (data?.shifts ?? []).filter((s) => s.status !== "APPROVED");
  const chartValues = shiftsChrono.map((s) => {
    if (activeMetric === "bank") return s.total_bank_settled_idr;
    if (activeMetric === "shortfall") return s.total_shortfall_idr;
    if (activeMetric === "disputes") return s.anomaly_count;
    return s.total_pos_idr;
  });
  const maxChartVal = Math.max(1, ...chartValues);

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
            onClick={() => setPrivateMode((v) => !v)}
            aria-label={privateMode ? "Tampilkan Nominal" : "Sembunyikan Nominal"}
            className="min-h-[40px] h-10 px-3.5 rounded-md border border-[#0B1120]/12 bg-white hover:bg-[#F4F4F2] text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
          >
            {privateMode ? <EyeOff className="w-4 h-4 text-[#059669]" /> : <Eye className="w-4 h-4 text-[#64748B]" />}
            <span className="hidden sm:inline">{privateMode ? "Mode Privat" : "Privasi"}</span>
          </button>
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
        {/* Dismissible 4-Step Quickstart Guide */}
        {showGuide && (
          <section className="bg-white border border-[#0B1120]/10 rounded-xl p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-sm sm:text-base font-semibold text-[#0B1120]">
                  Panduan Penggunaan 4 Langkah
                </h2>
                <p className="text-xs sm:text-sm text-[#64748B]">
                  Ikuti urutan berikut untuk menjaga arus kas QRIS toko dari kasir sampai tutup shift
                </p>
              </div>
              <button
                type="button"
                onClick={dismissGuide}
                aria-label="Tutup panduan"
                className="text-xs font-medium text-[#64748B] hover:text-[#0B1120] inline-flex items-center gap-1 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" /> Tutup
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                {
                  step: "1. Siapkan Data",
                  desc: "Kirim webhook POS/PJP atau siapkan CSV transaksi toko.",
                  href: "/integrations",
                  cta: "Buka Integrasi",
                },
                {
                  step: "2. Cek Depan Kasir",
                  desc: "Unggah foto bukti bayar pembeli sebelum barang diserahkan.",
                  href: "/cashier-check",
                  cta: "Cek Struk",
                },
                {
                  step: "3. Audit Tutup Shift",
                  desc: "Cocokkan POS, PJP, & Mutasi Bank lalu klik Setujui.",
                  href: "/audit",
                  cta: "Mulai Audit",
                },
                {
                  step: "4. Laporan & Klaim",
                  desc: "Unduh PDF Laporan Shift atau Surat Komplain RRN.",
                  href: "/disputes",
                  cta: "Lihat Sengketa",
                },
              ].map((item) => (
                <Link
                  key={item.step}
                  href={item.href}
                  className="p-3.5 rounded-lg border border-[#0B1120]/10 bg-[#FCFCFA] hover:bg-[#F4F4F2] transition flex flex-col justify-between gap-2"
                >
                  <div>
                    <div className="text-xs font-semibold text-[#0B1120]">{item.step}</div>
                    <p className="text-xs text-[#64748B] mt-1 leading-relaxed">{item.desc}</p>
                  </div>
                  <span className="text-xs font-semibold text-[#059669]">{item.cta} &rarr;</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Merchant Context Strip */}
        <div className="bg-white border border-[#0B1120]/10 rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm text-[#475569]">
            <span className="font-semibold text-[#0B1120]">{data?.merchant.name ?? "Memuat..."}</span>
            <span className="mx-2 text-[#CBD5E1]">·</span>
            <span className="font-mono text-xs text-[#059669] font-medium">
              {data?.merchant.tier === "UMI" ? "UMi 0% <= Rp500rb" : "UKM 0% <= Rp100rb"}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/cashier-check"
              className="min-h-[38px] px-3.5 py-1.5 rounded-md border border-[#0B1120]/12 bg-white hover:bg-[#F4F4F2] text-xs sm:text-sm font-medium text-[#0B1120] inline-flex items-center gap-1.5 transition"
            >
              <ScanLine className="w-3.5 h-3.5 text-[#059669]" /> Cek Struk Kasir
            </Link>
            <Link
              href="/disputes"
              className="min-h-[38px] px-3.5 py-1.5 rounded-md border border-[#0B1120]/12 bg-white hover:bg-[#F4F4F2] text-xs sm:text-sm font-medium text-[#0B1120] inline-flex items-center gap-1.5 transition"
            >
              <FileWarning className="w-3.5 h-3.5 text-[#B45309]" /> Pusat Sengketa ({data?.disputes.length ?? 0})
            </Link>
          </div>
        </div>
        {error && (
          <div className="p-4 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]">
            {error}
          </div>
        )}

        {/* Quishing Early Warning Banner */}
        {data?.activeQuishingAlert && (
          <div className="p-5 rounded-xl bg-[#FEF2F2] border border-[#FCA5A5] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-[#B91C1C] shrink-0 mt-0.5" />
              <div className="text-sm">
                <div className="font-semibold text-[#991B1B]">
                  Peringatan Dini Quishing ({data.activeQuishingAlert.cashier_name})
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

        {/* Interactive Metric-Tab KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={() => setActiveMetric("pos")}
            className={`text-left rounded-xl p-5 border transition cursor-pointer ${
              activeMetric === "pos"
                ? "bg-white border-[#059669] ring-1 ring-[#059669]/20 shadow-sm"
                : "bg-white border-[#0B1120]/10 hover:border-[#0B1120]/25"
            }`}
          >
            <div className="text-sm text-[#64748B]">Total POS Shift Terakhir</div>
            <div className="text-2xl sm:text-[28px] font-semibold font-mono tabular-nums mt-2 text-[#0B1120]">
              {loading && !data ? "..." : latest ? maskRp(latest.total_pos_idr) : maskRp(0)}
            </div>
            <div className="text-xs text-[#64748B] mt-2">
              {latest ? `Shift ${latest.shift_date}` : "Belum ada audit shift"}
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveMetric("bank")}
            className={`text-left rounded-xl p-5 border transition cursor-pointer ${
              activeMetric === "bank"
                ? "bg-white border-[#059669] ring-1 ring-[#059669]/20 shadow-sm"
                : "bg-white border-[#0B1120]/10 hover:border-[#0B1120]/25"
            }`}
          >
            <div className="text-sm text-[#64748B]">Dana Cair di Bank</div>
            <div className="text-2xl sm:text-[28px] font-semibold font-mono tabular-nums text-[#0B1120] mt-2">
              {loading && !data ? "..." : latest ? maskRp(latest.total_bank_settled_idr) : maskRp(0)}
            </div>
            <div className="text-xs text-[#64748B] mt-2">
              {data?.merchant.bank_name ?? "BCA"} {data?.merchant.bank_account_masked ?? ""}
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveMetric("shortfall")}
            className={`text-left rounded-xl p-5 border transition cursor-pointer ${
              activeMetric === "shortfall"
                ? "bg-white border-[#059669] ring-1 ring-[#059669]/20 shadow-sm"
                : "bg-white border-[#0B1120]/10 hover:border-[#0B1120]/25"
            }`}
          >
            <div className="text-sm text-[#64748B]">Selisih / Dana Tertahan</div>
            <div
              className={`text-2xl sm:text-[28px] font-semibold font-mono tabular-nums mt-2 ${
                (latest?.total_shortfall_idr ?? 0) > 0 ? "text-[#B91C1C]" : "text-[#0B1120]"
              }`}
            >
              {loading && !data ? "..." : latest ? maskRp(latest.total_shortfall_idr) : maskRp(0)}
            </div>
            <div className="text-xs text-[#64748B] mt-2">
              {latest ? `${latest.anomaly_count} anomali terdeteksi` : "0 anomali"}
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveMetric("disputes")}
            className={`text-left rounded-xl p-5 border transition cursor-pointer ${
              activeMetric === "disputes"
                ? "bg-white border-[#059669] ring-1 ring-[#059669]/20 shadow-sm"
                : "bg-white border-[#0B1120]/10 hover:border-[#0B1120]/25"
            }`}
          >
            <div className="text-sm text-[#64748B]">Berkas Sengketa Siap Kirim</div>
            <div className="text-2xl sm:text-[28px] font-semibold font-mono tabular-nums text-[#0B1120] mt-2">
              {data?.disputes.length ?? 0} Berkas
            </div>
            <div className="text-xs text-[#64748B] mt-2">
              PDF RRN + Rujukan BI 2026
            </div>
          </button>
        </div>

        {/* 60/40 Bento Row: Settlement Trend Chart + Needs Attention Queue */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7 bg-white border border-[#0B1120]/10 rounded-xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-[#0B1120]">
                  {activeMetric === "pos" && "Tren Omzet POS per Shift"}
                  {activeMetric === "bank" && "Tren Dana Cair di Bank per Shift"}
                  {activeMetric === "shortfall" && "Tren Selisih & Dana Tertahan per Shift"}
                  {activeMetric === "disputes" && "Tren Jumlah Anomali per Shift"}
                </h2>
                <p className="text-sm text-[#64748B]">
                  Klik kartu KPI di atas untuk mengganti metrik grafik
                </p>
              </div>
              <span className="text-xs font-mono text-[#64748B]">
                {shiftsChrono.length} shift terakhir
              </span>
            </div>

            {shiftsChrono.length > 0 ? (
              <div className="pt-2 space-y-2">
                <div className="relative h-44 flex items-end gap-3 border-b border-[#0B1120]/10 pb-2">
                  {/* Subtle horizontal reference lines */}
                  <div className="pointer-events-none absolute inset-x-0 top-4 border-t border-dashed border-[#0B1120]/8" />
                  <div className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-[#0B1120]/8" />

                  {shiftsChrono.map((s, idx) => {
                    const val = chartValues[idx] ?? 0;
                    const heightPct = Math.max(10, Math.round((val / maxChartVal) * 100));
                    const barColor =
                      activeMetric === "shortfall" || activeMetric === "disputes"
                        ? val > 0
                          ? "bg-[#DC2626]"
                          : "bg-[#CBD5E1]"
                        : activeMetric === "bank"
                        ? "bg-[#059669]"
                        : "bg-[#0B1120]";
                    return (
                      <div
                        key={s.id}
                        className={`relative z-10 flex flex-col items-center gap-2 min-w-0 ${
                          shiftsChrono.length <= 2 ? "w-24" : "flex-1"
                        }`}
                      >
                        <div className="text-xs font-mono tabular-nums text-[#475569] whitespace-nowrap">
                          {activeMetric === "disputes"
                            ? `${val}`
                            : privateMode
                            ? "•••"
                            : `${Math.round(val / 1000)}rb`}
                        </div>
                        <div className="w-full h-32 flex items-end justify-center">
                          <div
                            className={`w-11 rounded-t-md transition-all ${barColor}`}
                            style={{ height: `${heightPct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="flex items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-3">
                    {shiftsChrono.map((s) => (
                      <div
                        key={s.id}
                        className={`text-center text-xs font-mono text-[#64748B] truncate ${
                          shiftsChrono.length <= 2 ? "w-24" : "flex-1"
                        }`}
                      >
                        {s.shift_date.slice(5)}
                      </div>
                    ))}
                  </div>
                  {shiftsChrono.length === 1 && (
                    <span className="text-xs text-[#64748B] hidden sm:inline">
                      Jalankan audit berikutnya untuk melihat tren antar-hari
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <div className="h-44 flex items-center justify-center text-sm text-[#64748B]">
                Grafik tren akan muncul setelah audit shift pertama dijalankan.
              </div>
            )}
          </section>

          <section className="lg:col-span-5 bg-white border border-[#0B1120]/10 rounded-xl p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold text-[#0B1120]">Perlu Tindakan</h2>
                  <p className="text-sm text-[#64748B]">Antrean persetujuan &amp; sengketa</p>
                </div>
                <span className="text-xs font-mono text-[#64748B]">
                  {pendingShifts.length + (data?.disputes.length ?? 0)} item
                </span>
              </div>

              <div className="space-y-2.5">
                {pendingShifts.slice(0, 2).map((s) => (
                  <Link
                    key={s.id}
                    href="/audit"
                    className="flex items-center justify-between p-3.5 rounded-lg border border-[#0B1120]/8 hover:bg-[#FCFCFA] transition"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Clock className="w-4 h-4 text-[#D97706] shrink-0" />
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-[#0B1120] truncate">
                          {s.shift_label}
                        </div>
                        <div className="text-xs text-[#64748B]">
                          Menunggu persetujuan · Selisih {maskRp(s.total_shortfall_idr)}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#64748B] shrink-0" />
                  </Link>
                ))}

                {(data?.disputes.length ?? 0) > 0 && (
                  <Link
                    href="/disputes"
                    className="flex items-center justify-between p-3.5 rounded-lg border border-[#0B1120]/8 hover:bg-[#FCFCFA] transition"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <FileWarning className="w-4 h-4 text-[#B45309] shrink-0" />
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-[#0B1120]">
                          {data?.disputes.length} Berkas Sengketa Siap Unduh
                        </div>
                        <div className="text-xs text-[#64748B]">
                          Surat PDF RRN &amp; pesan komplain CS PJP
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#64748B] shrink-0" />
                  </Link>
                )}

                {pendingShifts.length === 0 && (data?.disputes.length ?? 0) === 0 && (
                  <div className="flex items-center gap-3 p-4 rounded-lg bg-[#ECFDF5]/60 border border-[#059669]/20 text-sm text-[#065F46]">
                    <CheckCircle2 className="w-5 h-5 shrink-0 text-[#059669]" />
                    <span>Semua shift sudah direkonsiliasi dan disetujui.</span>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-3 border-t border-[#0B1120]/8 flex items-center justify-between text-xs text-[#64748B]">
              <span>Cek Cepat Kasir (Lapis 1)</span>
              <Link href="/cashier-check" className="font-medium text-[#059669] hover:underline">
                Buka Scanner Struk
              </Link>
            </div>
          </section>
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
          <section className="lg:col-span-5 bg-white border border-[#0B1120]/10 rounded-xl p-6 space-y-5">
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
                  const code = PJP_BADGE[row.provider.toUpperCase()] ?? row.provider.slice(0, 2).toUpperCase();
                  return (
                    <div key={row.provider} className="space-y-2">
                      <div className="flex items-center justify-between text-sm gap-2">
                        <span className="inline-flex items-center gap-2.5 font-semibold text-[#0B1120]">
                          <span className="w-8 h-8 rounded-md bg-[#F4F4F2] border border-[#0B1120]/10 text-[11px] font-mono font-bold inline-flex items-center justify-center text-[#0B1120] shrink-0">
                            {code}
                          </span>
                          <span>{row.provider}</span>
                          {row.anomalies > 0 && (
                            <span className="text-xs font-medium text-[#B91C1C]">
                              · {row.anomalies} anomali
                            </span>
                          )}
                        </span>
                        <span className="font-mono tabular-nums text-[#475569] text-xs sm:text-sm">
                          {maskRp(row.bank_idr)} / {maskRp(row.pos_idr)}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-[#F1F5F9] overflow-hidden">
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
          <section className="lg:col-span-7 bg-white border border-[#0B1120]/10 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#0B1120]/8 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold">Riwayat Audit Shift</h2>
                <p className="text-sm text-[#64748B]">Tersimpan permanen di PostgreSQL</p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    ["ALL", "Semua"],
                    ["PENDING_APPROVAL", "Menunggu"],
                    ["SHORTFALL", "Ada Selisih"],
                    ["APPROVED", "Disetujui"],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setShiftFilter(key)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition cursor-pointer ${
                      shiftFilter === key
                        ? "bg-[#0B1120] text-white"
                        : "bg-[#F4F4F2] text-[#475569] hover:text-[#0B1120]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {filteredShifts.length > 0 ? (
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
                    {filteredShifts.slice(0, 6).map((s) => (
                      <tr key={s.id} className="hover:bg-[#FCFCFA]">
                        <td className="px-5 py-3.5">
                          <div className="font-medium text-[#0B1120]">{s.shift_label}</div>
                          <div className="text-xs font-mono text-[#64748B]">{s.shift_date}</div>
                        </td>
                        <td className="px-5 py-3.5 text-right font-mono tabular-nums whitespace-nowrap">
                          {maskRp(s.total_pos_idr)}
                        </td>
                        <td className="px-5 py-3.5 text-right font-mono tabular-nums whitespace-nowrap text-[#B91C1C]">
                          {s.total_shortfall_idr > 0 ? `-${maskRp(s.total_shortfall_idr)}` : maskRp(0)}
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <span className="inline-flex items-center gap-2 text-xs font-medium text-[#0B1120]">
                            <span
                              className={`w-2 h-2 rounded-full shrink-0 ${
                                s.status === "APPROVED" ? "bg-[#059669]" : "bg-[#D97706]"
                              }`}
                            />
                            {s.status === "APPROVED" ? "Disetujui" : "Menunggu Persetujuan"}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right whitespace-nowrap">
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
                Belum ada riwayat shift yang cocok dengan filter ini.
              </div>
            )}
          </section>
        </div>
      </div>
    </WorkspaceShell>
  );
}
