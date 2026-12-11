"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Download,
  FileWarning,
  ScanLine,
  Scale,
  ShieldCheck,
} from "lucide-react";
import { TilaraLogo } from "./TilaraLogo";

/* ==================== 1. INTERACTIVE HERO PRODUCT FRAME (Linear / Opero Pattern) ==================== */
type HeroTab = "audit" | "kasir" | "pdf";

const HERO_PREVIEW_ROWS = [
  {
    order: "ORD-8821",
    pjp: "GoPay",
    rrn: "RRN261210882101",
    pos: "Rp 92.000",
    mdr: "Rp 644 / Rp 0",
    status: "Salah Potong MDR",
    tone: "amber",
  },
  {
    order: "ORD-8822",
    pjp: "BCA",
    rrn: "RRN261210882209",
    pos: "Rp 340.000",
    mdr: "Rp 2.380 / Rp 2.380",
    status: "Dana Nyangkut T+2",
    tone: "red",
  },
  {
    order: "ORD-8824",
    pjp: "DANA",
    rrn: "TIDAK ADA RRN",
    pos: "Rp 125.000",
    mdr: "-",
    status: "Struk Palsu (No RRN)",
    tone: "red",
    strike: true,
  },
  {
    order: "ORD-8825",
    pjp: "GoPay",
    rrn: "RRN261210882512",
    pos: "Rp 65.000",
    mdr: "Rp 0 / Rp 0",
    status: "Cocok 3 Arah",
    tone: "emerald",
  },
];

export function HeroFloatingFrame() {
  const [tab, setTab] = useState<HeroTab>("audit");

  return (
    <div className="rounded-xl bg-white text-[#0B1120] shadow-[0_32px_90px_-16px_rgba(0,0,0,0.55)] border border-white/20 overflow-hidden">
      {/* Top Chrome + Interactive Mode Switcher */}
      <div className="px-4 py-2.5 bg-[#F4F4F2] border-b border-[#0B1120]/8 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <TilaraLogo size={18} />
          <span className="text-xs font-semibold text-[#0B1120]">
            Kedai Kopi Dramaga
          </span>
          <span className="hidden md:inline font-mono text-[10px] text-[#64748B]">
            • UKM Reguler (0% &le; Rp 100rb)
          </span>
        </div>

        <div className="flex items-center gap-1 bg-white/80 p-0.5 rounded-md border border-[#0B1120]/8">
          {(
            [
              { id: "audit", label: "Lapis 2: Audit 3 Arah" },
              { id: "kasir", label: "Lapis 1: Cek Kasir" },
              { id: "pdf", label: "Output: PDF & WA" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`min-h-[44px] sm:min-h-0 px-3 py-1.5 rounded text-xs font-medium tilara-press cursor-pointer ${
                tab === t.id
                  ? "bg-[#0B1120] text-white"
                  : "text-[#475569] hover:text-[#0B1120]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div key={tab} className="tilara-panel-enter">
        {tab === "audit" && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#0B1120]/8 border-b border-[#0B1120]/8">
            <div className="p-4">
              <div className="text-[11px] text-[#64748B]">Total POS QRIS</div>
              <div className="text-lg font-semibold font-mono tabular-nums mt-0.5">
                Rp 1.335.000
              </div>
            </div>
            <div className="p-4">
              <div className="text-[11px] text-[#64748B]">Masuk Mutasi Bank</div>
              <div className="text-lg font-semibold font-mono tabular-nums text-[#059669] mt-0.5">
                Rp 864.911
              </div>
            </div>
            <div className="p-4">
              <div className="text-[11px] text-[#64748B]">Selisih / Dana Tertahan</div>
              <div className="text-lg font-semibold font-mono tabular-nums text-[#B91C1C] mt-0.5">
                -Rp 672.264
              </div>
            </div>
            <div className="p-4">
              <div className="text-[11px] text-[#64748B]">Anomali Tertangkap</div>
              <div className="text-lg font-semibold font-mono tabular-nums text-[#B45309] mt-0.5">
                4 Kasus
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FCFCFA] text-[#64748B] border-b border-[#0B1120]/8 text-xs">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Order POS</th>
                  <th className="px-4 py-2.5 font-medium">PJP &amp; RRN</th>
                  <th className="px-4 py-2.5 font-medium text-right">Nominal POS</th>
                  <th className="px-4 py-2.5 font-medium text-right">MDR (Akt / BI)</th>
                  <th className="px-4 py-2.5 font-medium">Status 3 Arah</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0B1120]/8">
                {HERO_PREVIEW_ROWS.map((r) => (
                  <tr key={r.order} className="hover:bg-[#FCFCFA]">
                    <td className="px-4 py-2.5 font-mono font-medium">{r.order}</td>
                    <td className="px-4 py-2.5">
                      <span className="font-medium">{r.pjp}</span>{" "}
                      <span className="font-mono text-[11px] text-[#64748B]">{r.rrn}</span>
                    </td>
                    <td
                      className={`px-4 py-2.5 text-right font-mono tabular-nums ${
                        r.strike ? "line-through text-[#94A3B8]" : ""
                      }`}
                    >
                      {r.pos}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums text-[#475569]">
                      {r.mdr}
                    </td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium ${
                          r.tone === "emerald"
                            ? "bg-[#ECFDF5] text-[#065F46]"
                            : r.tone === "amber"
                            ? "bg-[#FFFBEB] text-[#92400E]"
                            : "bg-[#FEF2F2] text-[#991B1B]"
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === "kasir" && (
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div className="rounded-lg border border-[#0B1120]/10 bg-[#FCFCFA] p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold">Ekstraksi Gemini 2.5 Vision</span>
              <span className="font-mono text-[11px] text-[#64748B]">1.4 detik</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded bg-white border border-[#0B1120]/8">
                <div className="text-[10px] text-[#64748B]">RRN Terbaca</div>
                <div className="font-mono font-semibold mt-0.5">RRN99999FAKE882</div>
              </div>
              <div className="p-2.5 rounded bg-white border border-[#0B1120]/8">
                <div className="text-[10px] text-[#64748B]">Nominal di Struk</div>
                <div className="font-mono font-semibold mt-0.5">Rp 125.000</div>
              </div>
            </div>
            <div className="text-[11px] text-[#B45309] bg-[#FFFBEB] border border-[#FDE68A] rounded p-2.5">
              Peringatan visual: font nominal tidak seragam dengan stempel waktu transaksi.
            </div>
          </div>

          <div className="rounded-lg border-2 border-[#B91C1C] bg-[#FEF2F2] p-5 space-y-2.5">
            <div className="flex items-center gap-2 text-[#991B1B] font-bold text-sm">
              <AlertTriangle className="w-5 h-5" /> TAHAN BARANG: STRUK PALSU
            </div>
            <p className="text-xs text-[#7F1D1D] leading-relaxed">
              Kode RRN tidak ditemukan di catatan PJP DANA milik Kedai Kopi Dramaga. Minta
              pembeli menunjukkan riwayat mutasi asli atau bayar ulang sebelum barang
              diserahkan.
            </p>
            <Link
              href="/cashier-check"
              className="inline-flex items-center min-h-[44px] sm:min-h-0 text-xs font-semibold text-[#991B1B] hover:underline"
            >
              Uji Lapis 1 Kasir Sekarang
            </Link>
          </div>
        </div>
      )}

      {tab === "pdf" && (
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#059669]">
              <ShieldCheck className="w-4 h-4" /> Disetujui Pemilik Usaha (HITL)
            </div>
            <h4 className="text-base font-semibold">
              Surat Komplain RRN &amp; Laporan Shift PDF Siap Kirim
            </h4>
            <p className="text-xs text-[#475569] leading-relaxed">
              Tanpa perlu paham istilah akuntansi atau IT. Pemilik langsung mendapat berkas
              PDF resmi berisi nomor RRN, selisih mutasi bank, rujukan aturan MDR BI 1 Okt
              2026, serta tombol kirim WhatsApp ke CS GoPay/BCA/OJK.
            </p>
          </div>
          <div className="rounded-lg border border-[#0B1120]/10 bg-[#FCFCFA] p-4 space-y-2.5 text-xs">
            <div className="font-mono text-[11px] font-bold text-[#0B1120]">
              TILARA-QRIS-Surat-Sengketa-ORD-8822.pdf
            </div>
            <div className="text-[11px] text-[#475569]">
              Kepada: Merchant Settlement BCA • Klaim: Rp 337.620 • RRN261210882209
            </div>
            <div className="flex gap-2 pt-1">
              <Link
                href="/disputes"
                className="min-h-[44px] sm:h-9 px-3.5 rounded bg-[#0B1120] text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" /> Buka Pusat Sengketa
              </Link>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}

/* ==================== 2. INTERACTIVE 4-STAGE LIFECYCLE ACCORDION (Stripe / Mercury Pattern) ==================== */
const STAGES = [
  {
    id: 1,
    title: "1. Verifikasi Foto Struk di Depan Kasir (2 Detik)",
    tag: "Lapis 1 • Real-Time",
    desc: "Saat jam sibuk atau notifikasi suara telat bunyi, kasir cukup foto layar bukti bayar pembeli. Gemini Vision mengekstrak RRN & nominal lalu mencocokkannya ke ledger PJP asli sebelum barang diserahkan.",
    metricLabel: "Keputusan Kasir",
    metricValue: "SERAHKAN vs TAHAN BARANG",
    detail: "Mencegah kerugian struk editan AI yang kini marak menimpa kasir UMKM.",
    href: "/cashier-check",
  },
  {
    id: 2,
    title: "2. Peringatan Dini Stiker QRIS Ditimpa (Quishing)",
    tag: "Proteksi Meja Kasir",
    desc: "Jika sistem mencatat 3 kali berturut-turut pembeli di meja kasir yang sama gagal masuk ledger PJP dalam 20 menit, alarm Quishing langsung menyala di dashboard pemilik dan layar kasir.",
    metricLabel: "Ambang Deteksi",
    metricValue: ">= 3 Gagal / 20 Menit",
    detail: "Menangkap stiker QRIS palsu yang ditempel diam-diam oleh penipu di meja ramai.",
    href: "/cashier-check",
  },
  {
    id: 3,
    title: "3. Rekonsiliasi 3 Arah & Audit MDR BI 1 Okt 2026",
    tag: "Lapis 2 • Deterministik",
    desc: "Saat tutup shift, agen mencocokkan log POS, laporan GoPay/BCA/DANA/ShopeePay, dan mutasi bank T+1/T+2. Tarif MDR diaudit otomatis oleh kode deterministik (0% halusinasi angka).",
    metricLabel: "Aturan Resmi BI",
    metricValue: "0% <= Rp100rb (UKM) | <= Rp500rb (UMi)",
    detail: "Menangkap dana nyangkut T+2, salah potong MDR 0,7%, & fake cash refund kasir.",
    href: "/audit",
  },
  {
    id: 4,
    title: "4. Persetujuan Pemilik (HITL) & Surat Sengketa PDF",
    tag: "Kendali Manusia",
    desc: "Agen berhenti di gerbang HITL. Pemilik mencentang temuan yang disetujui, mengunci pembukuan shift di PostgreSQL, lalu mengunduh PDF Surat Komplain RRN & pesan WA siap kirim.",
    metricLabel: "Output Siap Pakai",
    metricValue: "PDF Laporan + Surat RRN + WA",
    detail: "Bukti kronologis lengkap agar dana tertahan cepat cair kembali ke rekening.",
    href: "/disputes",
  },
];

export function LifecycleAccordion() {
  const [activeId, setActiveId] = useState(1);
  const current = STAGES.find((s) => s.id === activeId) ?? STAGES[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-6 divide-y divide-[#0B1120]/10 border-y border-[#0B1120]/10">
        {STAGES.map((stage) => {
          const isOpen = stage.id === activeId;
          return (
            <div key={stage.id} className="py-4">
              <button
                type="button"
                onClick={() => setActiveId(stage.id)}
                className="w-full min-h-[44px] flex items-center justify-between gap-4 text-left cursor-pointer"
              >
                <span
                  className={`text-base font-semibold transition-colors ${
                    isOpen ? "text-[#059669]" : "text-[#0B1120] hover:text-[#059669]"
                  }`}
                >
                  {stage.title}
                </span>
                <span className="text-xs font-mono px-2.5 py-0.5 rounded bg-[#F4F4F2] text-[#475569] shrink-0">
                  {stage.tag}
                </span>
              </button>
              <div
                className={`grid transition-[grid-template-rows,opacity] duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                  isOpen ? "grid-rows-[1fr] opacity-100 mt-3" : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden">
                  <div className="space-y-2.5 text-sm text-[#475569] leading-relaxed pr-4">
                    <p>{stage.desc}</p>
                    <Link
                      href={stage.href}
                      className="inline-flex items-center min-h-[44px] sm:min-h-0 font-semibold text-[#059669] hover:underline"
                    >
                      Buka Modul Ini
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Synchronized Visual Stage Card */}
      <div
        key={current.id}
        className="lg:col-span-6 bg-white border border-[#0B1120]/10 rounded-xl p-6 shadow-sm space-y-5 tilara-panel-enter"
      >
        <div className="flex items-center justify-between border-b border-[#0B1120]/8 pb-4">
          <div className="flex items-center gap-2.5">
            {current.id === 1 && <ScanLine className="w-5 h-5 text-[#059669]" />}
            {current.id === 2 && <AlertTriangle className="w-5 h-5 text-[#B91C1C]" />}
            {current.id === 3 && <Scale className="w-5 h-5 text-[#059669]" />}
            {current.id === 4 && <FileWarning className="w-5 h-5 text-[#B45309]" />}
            <span className="text-xs font-mono uppercase tracking-wider text-[#64748B]">
              {current.tag}
            </span>
          </div>
          <span className="text-xs font-mono text-[#059669]">Tahap {current.id}/4</span>
        </div>

        <h3 className="font-serif text-2xl text-[#0B1120]">{current.title}</h3>

        <div className="p-4 rounded-lg bg-[#FCFCFA] border border-[#0B1120]/8 space-y-1">
          <div className="text-[11px] text-[#64748B]">{current.metricLabel}</div>
          <div className="font-mono text-base font-semibold text-[#0B1120]">
            {current.metricValue}
          </div>
        </div>

        <p className="text-xs text-[#475569] leading-relaxed">{current.detail}</p>

        <div className="pt-2 flex items-center justify-between border-t border-[#0B1120]/8 text-xs">
          <span className="text-[#64748B]">Tersimpan persisten di PostgreSQL</span>
          <Link
            href={current.href}
            className="font-semibold text-[#0B1120] hover:text-[#059669] inline-flex items-center min-h-[44px] sm:min-h-0"
          >
            Coba Langsung
          </Link>
        </div>
      </div>
    </div>
  );
}

/* ==================== 3. INTERACTIVE BI MDR & LEAKAGE SIMULATOR (Ramp Pattern) ==================== */
export function MdrImpactSimulator() {
  const [tier, setTier] = useState<"UKM_REGULER" | "UMI">("UKM_REGULER");
  const [dailyTx, setDailyTx] = useState(85);
  const [avgTicket, setAvgTicket] = useState(55000);

  const monthlyTx = dailyTx * 30;
  const monthlyGmv = monthlyTx * avgTicket;
  const isZeroMdr =
    tier === "UMI" ? avgTicket <= 500_000 : avgTicket <= 100_000;
  const standardRate = tier === "UMI" ? 0.003 : 0.007;

  const expectedMonthlyMdr = isZeroMdr ? 0 : Math.round(monthlyGmv * standardRate);
  // If PJP/POS wrongly applies old flat 0.7% on micro tickets <= 100k:
  const wrongFlatMdrRisk = isZeroMdr ? Math.round(monthlyGmv * 0.007 * 0.35) : 0;
  const hoursSavedPerMonth = Math.round((monthlyTx * 0.4) / 60);

  const formatRp = (n: number) => "Rp " + Math.round(n).toLocaleString("id-ID");

  return (
    <div className="bg-white border border-[#0B1120]/10 rounded-xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
      <div className="lg:col-span-6 space-y-5">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-[#059669]">
            Simulasi Tarif BI Oktober 2026
          </span>
          <h3 className="font-serif text-2xl sm:text-3xl text-[#0B1120] mt-1">
            Hitung potensi salah potong MDR &amp; jam kerja terselamatkan.
          </h3>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <button
            type="button"
            onClick={() => setTier("UKM_REGULER")}
            className={`flex-1 min-h-[44px] px-3 rounded-md text-xs font-semibold border transition cursor-pointer ${
              tier === "UKM_REGULER"
                ? "bg-[#0B1120] text-white border-[#0B1120]"
                : "bg-white text-[#475569] border-[#0B1120]/15"
            }`}
          >
            UKM Reguler (0% &le; Rp 100rb)
          </button>
          <button
            type="button"
            onClick={() => setTier("UMI")}
            className={`flex-1 min-h-[44px] px-3 rounded-md text-xs font-semibold border transition cursor-pointer ${
              tier === "UMI"
                ? "bg-[#0B1120] text-white border-[#0B1120]"
                : "bg-white text-[#475569] border-[#0B1120]/15"
            }`}
          >
            Usaha Mikro / UMi (0% &le; Rp 500rb)
          </button>
        </div>

        <div className="space-y-4 text-xs">
          <label className="block space-y-1.5">
            <div className="flex justify-between">
              <span className="font-medium text-[#334155]">Transaksi QRIS per Hari</span>
              <span className="font-mono font-semibold tabular-nums">{dailyTx} trx/hari</span>
            </div>
            <input
              type="range"
              min={20}
              max={300}
              step={5}
              value={dailyTx}
              onChange={(e) => setDailyTx(Number(e.target.value))}
              className="w-full accent-[#059669]"
            />
          </label>

          <label className="block space-y-1.5">
            <div className="flex justify-between">
              <span className="font-medium text-[#334155]">Rata-rata Nominal per Transaksi</span>
              <span className="font-mono font-semibold tabular-nums">{formatRp(avgTicket)}</span>
            </div>
            <input
              type="range"
              min={15000}
              max={600000}
              step={5000}
              value={avgTicket}
              onChange={(e) => setAvgTicket(Number(e.target.value))}
              className="w-full accent-[#059669]"
            />
          </label>
        </div>
      </div>

      <div className="lg:col-span-6 bg-[#FCFCFA] border border-[#0B1120]/8 rounded-xl p-6 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 rounded-lg bg-white border border-[#0B1120]/8">
            <div className="text-[11px] text-[#64748B]">Omzet QRIS / Bulan</div>
            <div className="text-lg font-semibold font-mono tabular-nums mt-1">
              {formatRp(monthlyGmv)}
            </div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-[#0B1120]/8">
            <div className="text-[11px] text-[#64748B]">MDR Resmi BI Seharusnya</div>
            <div className="text-lg font-semibold font-mono tabular-nums text-[#059669] mt-1">
              {isZeroMdr ? "Rp 0 (0%)" : formatRp(expectedMonthlyMdr)}
            </div>
          </div>
        </div>

        <div className="p-4 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#92400E] space-y-1">
          <div className="font-semibold">
            {isZeroMdr
              ? `Risiko Salah Potong Tarif Lama: ~${formatRp(wrongFlatMdrRisk)}/bln`
              : `Tarif ${tier === "UMI" ? "0,3%" : "0,7%"} Berlaku di Atas Batas Bebas MDR`}
          </div>
          <p className="text-[11px] leading-relaxed">
            Dengan TILARA QRIS, Anda juga menghemat sekitar{" "}
            <strong className="font-mono">{hoursSavedPerMonth} jam/bulan</strong> dari cek
            mutasi manual lintas GoPay, BCA, DANA, dan ShopeePay.
          </p>
        </div>

        <Link
          href="/audit"
          className="w-full min-h-[44px] rounded-md bg-[#059669] hover:bg-[#047857] text-white text-sm font-semibold inline-flex items-center justify-center transition"
        >
          Audit Data Shift Sekarang
        </Link>
      </div>
    </div>
  );
}

/* ==================== 4. FAQ ACCORDION (Stripe Billing Pattern) ==================== */
const FAQS = [
  {
    q: "Apakah toko harus ganti mesin kasir atau ganti stiker QRIS yang sudah ada?",
    a: "Tidak perlu. Pembeli tetap scan stiker QRIS GoPay, BCA, DANA, atau ShopeePay yang sudah Anda pasang. TILARA QRIS bekerja sebagai auditor pendamping di depan kasir (cek foto bukti bayar) dan saat tutup shift (rekonsiliasi 3 file CSV).",
  },
  {
    q: "Apa bedanya TILARA QRIS dengan QRIS Soundbox biasa?",
    a: "Soundbox hanya membacakan suara 'uang masuk', tetapi tidak mengikat ke Order-ID saat dua pembeli membayar nominal sama, buta jika Anda memakai beberapa aplikasi PJP, dan tidak bisa mengaudit apakah potongan MDR 1 Okt 2026 atau mutasi bank T+2 sudah sesuai.",
  },
  {
    q: "Bagaimana jika kasir atau pembeli mengunggah foto struk yang buram?",
    a: "Sistem membaca kode RRN dan nominal lalu menampilkan skor keyakinan beserta peringatan visual. Jika RRN tidak terbaca jelas, statusnya otomatis ditandai agar kasir meminta pembeli membuka riwayat transaksi asli di aplikasi bank atau e-wallet sebelum barang diserahkan.",
  },
  {
    q: "Apakah aman bagi pemilik usaha yang tidak mengerti istilah teknis?",
    a: "Sangat aman. Hasil akhir yang keluar bukanlah log kode, melainkan PDF Laporan Tutup Shift Harian, PDF Surat Komplain RRN siap unggah, dan tombol pesan WhatsApp/Email siap kirim ke CS PJP terkait.",
  },
];

export function FaqAccordion() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="divide-y divide-[#0B1120]/10 border-y border-[#0B1120]/10">
      {FAQS.map((item, idx) => {
        const open = openIdx === idx;
        return (
          <div key={item.q} className="py-4">
            <button
              type="button"
              onClick={() => setOpenIdx(open ? null : idx)}
              className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
            >
              <span className="text-base font-semibold text-[#0B1120]">{item.q}</span>
              <ChevronDown
                className={`w-4 h-4 text-[#64748B] shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                  open ? "rotate-180" : ""
                }`}
              />
            </button>
            <div
              className={`grid transition-[grid-template-rows,opacity] duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                open ? "grid-rows-[1fr] opacity-100 mt-3" : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <p className="text-sm text-[#475569] leading-relaxed pr-6">
                  {item.a}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
