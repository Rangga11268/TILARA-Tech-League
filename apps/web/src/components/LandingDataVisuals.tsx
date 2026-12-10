"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, FileText, ScanLine, ShieldAlert } from "lucide-react";

/* ==================== 1. EDITORIAL BI DATA BENTO (Sparkline + Progress + Tariff Scale) ==================== */
export function MacroBiDataBento() {
  return (
    <section className="border-b border-[#0B1120]/8 bg-white">
      <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#0B1120]/8">
        {/* Cell 1: 51,31 Jt Merchant + 96.68% UMKM bar */}
        <div className="p-7 sm:p-8 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center justify-between text-xs font-mono text-[#64748B]">
              <span>EKOSISTEM QRIS RI</span>
              <span>OKT 2026 [1]</span>
            </div>
            <div className="font-serif text-4xl sm:text-5xl text-[#0B1120] mt-2.5 tracking-tight">
              51,31 Juta
            </div>
            <div className="text-sm text-[#475569] mt-1.5">
              Merchant aktif di seluruh Indonesia
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-[11px] font-mono">
              <span className="text-[#059669] font-semibold">96,68% UMKM</span>
              <span className="text-[#64748B]">Data BI Jun 2026</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[#F1F5F9] overflow-hidden">
              <div className="h-full bg-[#059669] rounded-full" style={{ width: "96.68%" }} />
            </div>
          </div>
        </div>

        {/* Cell 2: +70,95% YoY + Ascending SVG Sparkline */}
        <div className="p-7 sm:p-8 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center justify-between text-xs font-mono text-[#64748B]">
              <span>PERTUMBUHAN VOLUME</span>
              <span>YOY [1]</span>
            </div>
            <div className="font-serif text-4xl sm:text-5xl text-[#0B1120] mt-2.5 tracking-tight">
              +70,95%
            </div>
            <div className="text-sm text-[#475569] mt-1.5">
              71,91 juta pengguna aktif (RDG BI Nov 2026)
            </div>
          </div>

          <svg viewBox="0 0 200 36" className="w-full h-9 overflow-visible" aria-hidden="true">
            <defs>
              <linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#059669" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#059669" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M0,32 L35,28 L70,25 L105,19 L140,14 L175,6 L200,2 L200,36 L0,36 Z"
              fill="url(#sparkFill)"
            />
            <path
              d="M0,32 L35,28 L70,25 L105,19 L140,14 L175,6 L200,2"
              fill="none"
              stroke="#059669"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx="200" cy="2" r="3" fill="#059669" />
          </svg>
        </div>

        {/* Cell 3: 0% <= 100rb (1 Okt 2026) Scale Bar */}
        <div className="p-7 sm:p-8 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center justify-between text-xs font-mono text-[#059669]">
              <span>TARIF BARU SEMUA MERCHANT</span>
              <span>1 OKT 2026 [2]</span>
            </div>
            <div className="font-serif text-4xl sm:text-5xl text-[#059669] mt-2.5 tracking-tight">
              0% &le; 100rb
            </div>
            <div className="text-sm text-[#475569] mt-1.5">
              Belanja s.d. Rp 100.000 bebas potongan MDR
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs font-mono">
            <div className="px-2 py-1.5 rounded bg-[#ECFDF5] text-[#065F46] border border-[#059669]/20 text-center">
              &le; 100rb: <strong>0%</strong>
            </div>
            <div className="px-2 py-1.5 rounded bg-[#F8FAFC] text-[#475569] border border-[#0B1120]/8 text-center">
              &gt; 100rb: <strong>0,7%</strong>
            </div>
          </div>
        </div>

        {/* Cell 4: 0% <= 500rb UMi Scale Bar */}
        <div className="p-7 sm:p-8 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center justify-between text-xs font-mono text-[#059669]">
              <span>KHUSUS USAHA MIKRO (UMI)</span>
              <span>DES 2024 [3]</span>
            </div>
            <div className="font-serif text-4xl sm:text-5xl text-[#059669] mt-2.5 tracking-tight">
              0% &le; 500rb
            </div>
            <div className="text-sm text-[#475569] mt-1.5">
              Batas bebas MDR lebih tinggi untuk usaha mikro
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs font-mono">
            <div className="px-2 py-1.5 rounded bg-[#ECFDF5] text-[#065F46] border border-[#059669]/20 text-center">
              &le; 500rb: <strong>0%</strong>
            </div>
            <div className="px-2 py-1.5 rounded bg-[#F8FAFC] text-[#475569] border border-[#0B1120]/8 text-center">
              &gt; 500rb: <strong>0,3%</strong>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ==================== 2. INTERACTIVE BEFORE-VS-AFTER PIPELINE DIAGRAM (Ramp Style) ==================== */
export function BeforeAfterPipelineVisual() {
  const [mode, setMode] = useState<"after" | "before">("after");

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="max-w-3xl">
          <h2 className="font-serif text-3xl sm:text-5xl tracking-[-0.02em] text-[#0B1120]">
            Dari catatan terpisah yang rawan bocor, menjadi satu aliran audit otomatis.
          </h2>
        </div>

        {/* Mode Toggle */}
        <div className="inline-flex p-1 rounded-lg bg-[#F4F4F2] border border-[#0B1120]/8 self-start">
          <button
            type="button"
            onClick={() => setMode("before")}
            className={`min-h-[44px] sm:min-h-0 px-4 py-2 rounded-md text-sm font-semibold transition cursor-pointer ${
              mode === "before"
                ? "bg-[#991B1B] text-white"
                : "text-[#475569] hover:text-[#0B1120]"
            }`}
          >
            Cara Lama (Terputus)
          </button>
          <button
            type="button"
            onClick={() => setMode("after")}
            className={`min-h-[44px] sm:min-h-0 px-4 py-2 rounded-md text-sm font-semibold transition cursor-pointer ${
              mode === "after"
                ? "bg-[#0B1120] text-white"
                : "text-[#475569] hover:text-[#0B1120]"
            }`}
          >
            Dengan TILARA QRIS
          </button>
        </div>
      </div>

      {mode === "before" ? (
        <div className="rounded-2xl bg-[#F4F4F2] border border-[#0B1120]/10 p-6 sm:p-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs font-semibold text-[#991B1B]">
              ALUR LAMA: 4 CATATAN TERPISAH DI TOKO
            </span>
            <span className="font-mono text-[11px] px-2.5 py-1 rounded bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA]">
              3 Celah Kebocoran Uang Aktif
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
            <div className="bg-white border border-[#0B1120]/10 rounded-xl p-4 space-y-1.5">
              <div className="text-[10px] font-mono text-[#64748B]">TITIK 1</div>
              <div className="text-sm font-bold">HP Pembeli</div>
              <p className="text-xs text-[#475569] leading-relaxed">
                Tunjukkan screenshot editan AI. Kasir tak sempat cek nomor RRN.
              </p>
              <div className="text-[10px] font-mono text-[#B91C1C] flex items-center gap-1 pt-1">
                <AlertCircle className="w-3 h-3" /> Lolos saat jam ramai
              </div>
            </div>

            <div className="bg-white border border-[#0B1120]/10 rounded-xl p-4 space-y-1.5">
              <div className="text-[10px] font-mono text-[#64748B]">TITIK 2</div>
              <div className="text-sm font-bold">QRIS Soundbox</div>
              <p className="text-xs text-[#475569] leading-relaxed">
                Hanya bunyi nominal; tidak tahu Order-ID mana &amp; buta aplikasi PJP lain.
              </p>
              <div className="text-[10px] font-mono text-[#B91C1C] flex items-center gap-1 pt-1">
                <AlertCircle className="w-3 h-3" /> Stiker ditimpa tak sadar
              </div>
            </div>

            <div className="bg-white border border-[#0B1120]/10 rounded-xl p-4 space-y-1.5">
              <div className="text-[10px] font-mono text-[#64748B]">TITIK 3</div>
              <div className="text-sm font-bold">Laporan Multi-PJP</div>
              <p className="text-xs text-[#475569] leading-relaxed">
                GoPay, BCA, DANA terpisah; potongan 0% vs 0,7% (1 Okt 2026) membingungkan.
              </p>
              <div className="text-[10px] font-mono text-[#B91C1C] flex items-center gap-1 pt-1">
                <AlertCircle className="w-3 h-3" /> Salah potong MDR
              </div>
            </div>

            <div className="bg-white border border-[#0B1120]/10 rounded-xl p-4 space-y-1.5">
              <div className="text-[10px] font-mono text-[#64748B]">TITIK 4</div>
              <div className="text-sm font-bold">Mutasi Bank T+2</div>
              <p className="text-xs text-[#475569] leading-relaxed">
                Uang nyangkut baru ketahuan berminggu kemudian tanpa bukti RRN tersusun.
              </p>
              <div className="text-[10px] font-mono text-[#B91C1C] flex items-center gap-1 pt-1">
                <AlertCircle className="w-3 h-3" /> Sulit komplain CS
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl bg-[#0B1120] text-white p-6 sm:p-10 space-y-6 border border-white/10">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs font-semibold text-[#00D492]">
              ALUR TILARA QRIS: 1 PIPA PENJAGA 2 LAPIS
            </span>
            <span className="font-mono text-[11px] px-2.5 py-1 rounded bg-[#059669]/20 text-[#00D492] border border-[#00D492]/30">
              Terhubung Langsung ke PostgreSQL 17
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-stretch">
            <div className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-2 flex flex-col justify-between">
              <div className="space-y-1.5">
                <ScanLine className="w-4 h-4 text-[#00D492]" />
                <div className="text-sm font-bold">1. Cek Struk (2 Detik)</div>
                <p className="text-xs text-white/75 leading-relaxed">
                  Gemini Vision baca RRN foto bukti bayar &rarr; cocokkan ke ledger PJP sebelum barang diserahkan.
                </p>
              </div>
              <div className="text-[10px] font-mono text-[#00D492]">Blokir Struk Editan AI</div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-2 flex flex-col justify-between">
              <div className="space-y-1.5">
                <ShieldAlert className="w-4 h-4 text-[#00D492]" />
                <div className="text-sm font-bold">2. Monitor Quishing</div>
                <p className="text-xs text-white/75 leading-relaxed">
                  Jika 3 bukti bayar beruntun di 1 kasir gagal masuk PJP dalam 20 menit, alarm meja langsung aktif.
                </p>
              </div>
              <div className="text-[10px] font-mono text-[#00D492]">Cegah Stiker Ditimpa</div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-2 flex flex-col justify-between">
              <div className="space-y-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#00D492]" />
                <div className="text-sm font-bold">3. Audit 3 Arah + BI MDR</div>
                <p className="text-xs text-white/75 leading-relaxed">
                  Cocokkan POS &harr; Multi-PJP &harr; Bank T+2 + cek tarif BI 1 Okt 2026 &amp; refund laci kasir.
                </p>
              </div>
              <div className="text-[10px] font-mono text-[#00D492]">0% Halusinasi Angka</div>
            </div>

            <div className="bg-[#064E3B]/50 border border-[#00D492]/30 rounded-xl p-4 space-y-2 flex flex-col justify-between">
              <div className="space-y-1.5">
                <FileText className="w-4 h-4 text-[#00D492]" />
                <div className="text-sm font-bold">4. HITL &amp; Surat PDF</div>
                <p className="text-xs text-white/85 leading-relaxed">
                  Pemilik klik Approve &rarr; PDF Laporan Shift, PDF Surat Komplain RRN, &amp; pesan WA siap kirim.
                </p>
              </div>
              <div className="text-[10px] font-mono text-[#00D492]">Siap Kirim ke CS/OJK</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
