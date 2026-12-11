import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { TilaraLogo } from "@/components/TilaraLogo";
import { HeroFloatingFrame } from "@/components/LandingInteractive";
import {
  Hero3DBackdropCanvas,
  Tilt3DContainer,
} from "@/components/Landing3DVisuals";
import { MacroBiDataBento } from "@/components/LandingDataVisuals";
import { RevealOnScroll } from "@/components/RevealOnScroll";

const BeforeAfterPipelineVisual = dynamic(
  () => import("@/components/LandingDataVisuals").then((m) => m.BeforeAfterPipelineVisual),
  { loading: () => <div className="h-72 rounded-xl bg-[#F4F4F2]" /> }
);
const Isometric3WayStack = dynamic(
  () => import("@/components/Landing3DVisuals").then((m) => m.Isometric3WayStack),
  { loading: () => <div className="h-64 rounded-xl bg-[#F4F4F2]" /> }
);
const LifecycleAccordion = dynamic(
  () => import("@/components/LandingInteractive").then((m) => m.LifecycleAccordion),
  { loading: () => <div className="h-80 rounded-xl bg-[#F4F4F2]" /> }
);
const MdrImpactSimulator = dynamic(
  () => import("@/components/LandingInteractive").then((m) => m.MdrImpactSimulator),
  { loading: () => <div className="h-80 rounded-xl bg-[#F4F4F2]" /> }
);
const Vault3DSculpture = dynamic(
  () => import("@/components/Landing3DVisuals").then((m) => m.Vault3DSculpture),
  { loading: () => <div className="h-72 rounded-xl bg-[#0F172A]" /> }
);
const FaqAccordion = dynamic(
  () => import("@/components/LandingInteractive").then((m) => m.FaqAccordion),
  { loading: () => <div className="h-64 rounded-xl bg-[#F4F4F2]" /> }
);

const CAPABILITY_MATRIX = [
  {
    col: "Lapis 1: Depan Kasir",
    items: [
      "Ekstraksi foto bukti bayar (Gemini Vision)",
      "Verifikasi kode RRN ke ledger PJP (< 2 dtk)",
      "Deteksi editan nominal vs settlement asli",
      "Monitor Quishing Spike (3x gagal / 20 mnt)",
    ],
  },
  {
    col: "Lapis 2: Audit 3 Arah",
    items: [
      "Impor CSV POS, Multi-PJP, & Mutasi Bank",
      "Pencocokan RRN lintas cut-off T+1 / T+2",
      "Audit tarif BI 0% <= Rp100rb (1 Okt 2026)",
      "Audit tarif UMi 0% <= Rp500rb (1 Des 2024)",
    ],
  },
  {
    col: "Deteksi Anomali",
    items: [
      "Dana nyangkut PJP belum cair ke rekening",
      "Struk lunas di POS tanpa jejak RRN",
      "Refund tunai laci tanpa izin supervisor",
      "Audit drawer 3 titik (POS -> PJP -> Bank)",
    ],
  },
  {
    col: "Output Ramah UMKM",
    items: [
      "Gerbang persetujuan pemilik (HITL Gate)",
      "PDF Laporan Tutup Shift Harian otomatis",
      "PDF Surat Komplain RRN siap unggah CS",
      "1-klik pesan WhatsApp & Email siap kirim",
    ],
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#FCFCFA] text-[#0B1120]">
      {/* ==================== 1. ATMOSPHERIC EDITORIAL HERO + INTERACTIVE 3D FRAME ==================== */}
      <section className="tilara-hero-atmosphere text-white relative overflow-hidden">
        <Hero3DBackdropCanvas />
        <header className="relative z-10 max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <TilaraLogo size={30} variant="light" />
            <span className="text-base font-semibold tracking-tight text-white">
              TILARA <span className="text-[#00D492] font-normal">QRIS</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm text-white/80">
            <a href="#perbandingan" className="hover:text-white transition-colors">
              Sebelum vs Sesudah
            </a>
            <a href="#alur-4-tahap" className="hover:text-white transition-colors">
              Cara Kerja
            </a>
            <a href="#simulasi-mdr" className="hover:text-white transition-colors">
              Simulasi MDR
            </a>
            <a href="#faq" className="hover:text-white transition-colors">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/login"
              className="hidden sm:inline-flex min-h-[44px] sm:h-10 px-4 rounded-md border border-white/15 hover:bg-white/10 text-white text-sm font-medium items-center transition"
            >
              Masuk
            </Link>
            <Link
              href="/dashboard"
              className="min-h-[44px] sm:h-10 px-5 rounded-md bg-white text-[#0B1120] hover:bg-white/90 text-sm font-semibold inline-flex items-center transition"
            >
              Masuk Demo
            </Link>
          </div>
        </header>

        <div className="relative z-10 max-w-5xl mx-auto px-6 pt-10 sm:pt-14 pb-10 sm:pb-12 text-center">
          <h1
            style={{ "--stagger": "0ms" } as React.CSSProperties}
            className="font-serif text-4xl sm:text-7xl leading-[1.05] tracking-[-0.02em] text-white tilara-enter"
          >
            Jaga setiap rupiah QRIS,{" "}
            <span className="italic text-white/85">
              dari depan kasir sampai cair di rekening.
            </span>
          </h1>
          <p
            style={{ "--stagger": "70ms" } as React.CSSProperties}
            className="mt-5 sm:mt-6 text-base sm:text-lg text-white/80 max-w-3xl mx-auto leading-relaxed tilara-enter"
          >
            QRIS Soundbox hanya membacakan suara uang masuk. TILARA QRIS memverifikasi
            kode RRN struk pembeli dalam 2 detik sebelum barang diserahkan, lalu mengaudit
            3 arah (POS &harr; Multi-PJP &harr; Mutasi Bank) sesuai tarif MDR Bank Indonesia 2026.
          </p>

          <div
            style={{ "--stagger": "140ms" } as React.CSSProperties}
            className="mt-7 sm:mt-8 flex flex-wrap items-center justify-center gap-3.5 tilara-enter"
          >
            <Link
              href="/audit"
              className="min-h-[44px] h-12 px-7 rounded-md bg-[#00D492] hover:bg-[#05C285] text-[#06211B] text-sm font-semibold inline-flex items-center gap-2 tilara-press tilara-hover-lift"
            >
              Coba Audit 3 Arah Sekarang <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/cashier-check"
              className="min-h-[44px] h-12 px-7 rounded-md border border-white/20 bg-white/5 hover:bg-white/10 text-white text-sm font-medium inline-flex items-center tilara-press"
            >
              Uji Lapis 1: Cek Struk Kasir
            </Link>
          </div>
        </div>

        {/* Interactive Tabbed Floating Window with 3D Mouse Tilt */}
        <div
          style={{ "--stagger": "210ms" } as React.CSSProperties}
          className="relative z-10 max-w-6xl mx-auto px-6 pb-20 tilara-enter"
        >
          <Tilt3DContainer>
            <HeroFloatingFrame />
          </Tilt3DContainer>
        </div>
      </section>

      {/* ==================== 3. VERIFIED 2026 BI MACRO IMPACT BENTO ==================== */}
      <MacroBiDataBento />

      {/* ==================== 4. INTERACTIVE BEFORE VS AFTER PIPELINE ==================== */}
      <section id="perbandingan" className="max-w-7xl mx-auto px-6 py-12 sm:py-20">
        <RevealOnScroll>
          <BeforeAfterPipelineVisual />
        </RevealOnScroll>
      </section>

      {/* ==================== 5. INTERACTIVE 3D ISOMETRIC STACK & 4-STAGE LIFECYCLE ==================== */}
      <section id="alur-4-tahap" className="border-y border-[#0B1120]/8 bg-white">
        <RevealOnScroll className="max-w-7xl mx-auto px-6 py-12 sm:py-20 space-y-10 sm:space-y-14">
          <Isometric3WayStack />

          <div className="max-w-3xl pt-2">
            <h2 className="font-serif text-3xl sm:text-5xl tracking-[-0.02em] text-[#0B1120]">
              Klik setiap tahap untuk melihat bagaimana agen menjaga kas toko Anda.
            </h2>
          </div>

          <LifecycleAccordion />
        </RevealOnScroll>
      </section>

      {/* ==================== 6. INTERACTIVE MID-PAGE BI MDR SIMULATOR ==================== */}
      <section id="simulasi-mdr" className="max-w-7xl mx-auto px-6 py-12 sm:py-20">
        <RevealOnScroll>
          <MdrImpactSimulator />
        </RevealOnScroll>
      </section>

      {/* ==================== 7. DARK ARCHITECTURE & 3D VAULT SHOWCASE ==================== */}
      <section className="bg-[#0B1120] text-white">
        <div className="max-w-7xl mx-auto px-6 py-12 sm:py-20 space-y-10 sm:space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <h2 className="font-serif text-3xl sm:text-5xl">
                AI bertugas membaca &amp; bernalar. Kode deterministik yang menghitung Rupiah.
              </h2>
              <p className="text-sm sm:text-base text-white/75 leading-relaxed max-w-2xl">
                Seluruh angka Rupiah, batas tarif MDR BI 1 Okt 2026, dan pencocokan RRN
                dijalankan oleh engine deterministik di atas PostgreSQL 17, bukan tebakan model bahasa.
              </p>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 pt-4 border-t border-white/10 text-sm">
                <div>
                  <dt className="font-semibold text-[#00D492]">Presisi BIGINT + RLS</dt>
                  <dd className="text-white/70 text-xs mt-1">Nominal Rupiah tersimpan utuh tanpa pembulatan float di Supabase PostgreSQL 17.</dd>
                </div>
                <div>
                  <dt className="font-semibold text-[#00D492]">Gerbang Persetujuan HITL</dt>
                  <dd className="text-white/70 text-xs mt-1">Pembukuan dan surat komplain hanya dieksekusi setelah pemilik klik Approve.</dd>
                </div>
                <div>
                  <dt className="font-semibold text-[#00D492]">Ekspor PDF Siap Pakai</dt>
                  <dd className="text-white/70 text-xs mt-1">Menghasilkan Laporan Tutup Shift dan Surat Sengketa RRN berformat PDF asli.</dd>
                </div>
                <div>
                  <dt className="font-semibold text-[#00D492]">Audit Trail Permanen</dt>
                  <dd className="text-white/70 text-xs mt-1">Setiap langkah agen dan siapa yang menyetujui tercatat rapi di audit log.</dd>
                </div>
              </dl>
            </div>
            <div className="lg:col-span-5">
              <Vault3DSculpture />
            </div>
          </div>
        </div>
      </section>

      {/* ==================== 8. SCANNABLE CAPABILITY SPEC SHEET ==================== */}
      <section className="max-w-7xl mx-auto px-6 py-12 sm:py-20 space-y-8">
        <div className="max-w-3xl">
          <h2 className="font-serif text-3xl sm:text-5xl text-[#0B1120]">
            Semua alat yang dibutuhkan pemilik UMKM dalam satu workspace.
          </h2>
        </div>

        <div className="bg-white border border-[#0B1120]/10 rounded-xl overflow-hidden grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#0B1120]/8">
          {CAPABILITY_MATRIX.map((col) => (
            <div key={col.col} className="p-6 space-y-3.5">
              <h3 className="text-sm font-bold text-[#0B1120] border-b border-[#0B1120]/8 pb-2.5">
                {col.col}
              </h3>
              <ul className="space-y-2.5 text-sm text-[#475569]">
                {col.items.map((it) => (
                  <li key={it} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
                    <span>{it}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* ==================== 9. FAQ ACCORDION + DUAL CONVERSION BAND ==================== */}
      <section id="faq" className="border-t border-[#0B1120]/8 bg-white">
        <RevealOnScroll className="max-w-4xl mx-auto px-6 py-12 sm:py-20 space-y-8">
          <div className="text-center space-y-2">
            <h2 className="font-serif text-3xl sm:text-5xl text-[#0B1120]">
              Pertanyaan yang paling sering diajukan pemilik usaha.
            </h2>
          </div>

          <FaqAccordion />
        </RevealOnScroll>
      </section>

      {/* ==================== ARCHITECTURAL SAAS MEGA-FOOTER ==================== */}
      <footer className="bg-[#070B14] text-white border-t border-white/10 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 pt-12 sm:pt-16 pb-10 space-y-10">
          {/* Unified Dark CTA Panel */}
          <div className="rounded-2xl bg-[#0F172A] border border-white/10 p-7 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2.5 max-w-2xl">
              <h3 className="font-serif text-3xl sm:text-4xl leading-tight">
                Jaga arus kas QRIS. Ambil keputusan dengan yakin.
              </h3>
              <p className="text-sm text-white/75 leading-relaxed">
                Pantau transaksi, temukan ketidaksesuaian, dan tutup shift dengan rekonsiliasi 3 arah serta unduhan PDF resmi dalam satu workspace.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/dashboard"
                className="min-h-[44px] h-12 px-6 rounded-md bg-[#00D492] hover:bg-[#05C285] text-[#06211B] text-sm font-semibold inline-flex items-center justify-center transition"
              >
                Buka Dashboard UMKM
              </Link>
              <Link
                href="/audit"
                className="min-h-[44px] h-12 px-6 rounded-md border border-white/15 bg-white/5 hover:bg-white/10 text-white text-sm font-medium inline-flex items-center justify-center transition"
              >
                Jalankan Audit Shift
              </Link>
            </div>
          </div>

          {/* Top Brand & Live Status Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-white/10">
            <div className="flex items-center gap-3">
              <TilaraLogo size={26} variant="light" />
              <div>
                <div className="text-sm font-bold tracking-tight">TILARA QRIS</div>
                <div className="text-[11px] text-white/55">
                  Penjaga Arus Kas QRIS 2 Lapis untuk UMKM Indonesia
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/dashboard"
                className="min-h-[44px] h-11 px-5 rounded-md bg-[#00D492] hover:bg-[#05C285] text-[#06211B] text-xs font-semibold inline-flex items-center justify-center transition"
              >
                Buka Workspace
              </Link>
            </div>
          </div>

          {/* 5-Column Mega Navigation */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-8 text-xs">
            <div className="space-y-3">
              <div className="font-mono text-[10px] uppercase tracking-wider text-white/45">
                Workspace
              </div>
              <ul className="space-y-2 text-white/75">
                <li><Link href="/dashboard" className="hover:text-[#00D492] transition-colors">Dashboard UMKM</Link></li>
                <li><Link href="/cashier-check" className="hover:text-[#00D492] transition-colors">Cek Cepat Kasir</Link></li>
                <li><Link href="/audit" className="hover:text-[#00D492] transition-colors">Audit Tutup Shift</Link></li>
                <li><Link href="/disputes" className="hover:text-[#00D492] transition-colors">Pusat Sengketa PDF</Link></li>
                <li><Link href="/history" className="hover:text-[#00D492] transition-colors">Riwayat &amp; Audit Log</Link></li>
              </ul>
            </div>

            <div className="space-y-3">
              <div className="font-mono text-[10px] uppercase tracking-wider text-white/45">
                Kemampuan Agen
              </div>
              <ul className="space-y-2 text-white/75">
                <li><a href="#perbandingan" className="hover:text-[#00D492] transition-colors">Ekstraksi RRN Vision</a></li>
                <li><a href="#alur-4-tahap" className="hover:text-[#00D492] transition-colors">Deteksi Quishing 3x</a></li>
                <li><a href="#alur-4-tahap" className="hover:text-[#00D492] transition-colors">Rekonsiliasi 3 Arah</a></li>
                <li><a href="#simulasi-mdr" className="hover:text-[#00D492] transition-colors">Simulasi MDR BI 2026</a></li>
              </ul>
            </div>

            <div className="space-y-3">
              <div className="font-mono text-[10px] uppercase tracking-wider text-white/45">
                Unduh Sampel CSV
              </div>
              <ul className="space-y-2 text-white/75">
                <li><a href="/api/templates/pos" className="hover:text-[#00D492] transition-colors">Sample POS.csv</a></li>
                <li><a href="/api/templates/pjp" className="hover:text-[#00D492] transition-colors">Sample Multi-PJP.csv</a></li>
                <li><a href="/api/templates/bank" className="hover:text-[#00D492] transition-colors">Sample Mutasi Bank.csv</a></li>
              </ul>
            </div>

            <div className="space-y-3">
              <div className="font-mono text-[10px] uppercase tracking-wider text-white/45">
                Regulasi Acuan
              </div>
              <ul className="space-y-2 text-white/75">
                <li>BI MDR 0% &le; Rp 100rb (1 Okt 2026)</li>
                <li>BI UMi 0% &le; Rp 500rb (Des 2024)</li>
                <li>RDG BI Nov 2026 (51,31 Jt Merchant)</li>
                <li>Akses Demo Tanpa Login</li>
              </ul>
            </div>

            <div className="space-y-3">
              <div className="font-mono text-[10px] uppercase tracking-wider text-white/45">
                Tim makan kripik asik
              </div>
              <ul className="space-y-2 text-white/75">
                <li>Ivano Wisnu Budi Laras (Kapten)</li>
                <li>Darell Rangga Putra Rachman</li>
                <li>Alfatih</li>
                <li>Ahmad Khoir Al-baasith</li>
              </ul>
            </div>
          </div>

          {/* Regulatory Footnotes Panel */}
          <div className="rounded-xl bg-[#0F172A] border border-white/10 p-5 space-y-2 text-[11px] text-white/60 leading-relaxed">
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#00D492]">
              Catatan Data &amp; Regulasi
            </div>
            <div>
              <strong className="text-white/80">[1]</strong> Data adopsi QRIS Bank Indonesia per Oktober 2026 (RDG BI 18 Nov 2026): 71,91 juta pengguna, 51,31 juta merchant, pertumbuhan volume +70,95% YoY; proporsi 96,68% merchant UMKM berdasarkan rilis data BI Juni 2026.
            </div>
            <div>
              <strong className="text-white/80">[2]</strong> Kebijakan tarif MDR QRIS 0% untuk transaksi s.d. Rp 100.000 bagi seluruh kategori merchant berlaku efektif 1 Oktober 2026 (di atas Rp 100.000 berlaku 0,7% reguler, 0,6% pendidikan, 0,4% SPBU).
            </div>
            <div>
              <strong className="text-white/80">[3]</strong> Kategori Usaha Mikro (UMi) tetap memperoleh tarif MDR 0% untuk transaksi s.d. Rp 500.000 (berlaku sejak 1 Desember 2024) dan 0,3% untuk transaksi di atas Rp 500.000.
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[11px] text-white/50">
            <div>
              &copy; 2026 TILARA QRIS · Tech League GDGoC IPB University 2026/2027 (Software Development)
            </div>
            <div>
              Penjaga arus kas QRIS 2 lapis untuk UMKM Indonesia.
            </div>
          </div>

          {/* Oversized Google-Style Pixel Wordmark */}
          <div
            aria-hidden="true"
            className="pt-6 select-none overflow-hidden text-center"
          >
            <div
              style={{ fontFamily: "var(--font-pixelify), monospace" }}
              className="font-bold uppercase tracking-[0.04em] leading-[0.84] text-[clamp(4.5rem,18vw,13rem)] bg-gradient-to-b from-white/25 via-white/10 to-transparent bg-clip-text text-transparent"
            >
              TILARA
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
