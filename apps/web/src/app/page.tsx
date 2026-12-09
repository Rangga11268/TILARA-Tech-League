"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";

export default function HomePage() {
  const router = useRouter();
  const [targetUrl, setTargetUrl] = useState("");
  const [repoUrl, setRepoUrl] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleRunAudit(e: React.FormEvent) {
    e.preventDefault();
    const url = targetUrl.trim() || `${window.location.origin}/demo-store`;
    setLoading(true);
    try {
      const resp = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetUrl: url, repoUrl }),
      });
      if (resp.ok) {
        const data = await resp.json();
        sessionStorage.setItem("tilara-live-audit", JSON.stringify(data));
      }
    } catch {
      // Fallback to demo audit if worker is offline
    } finally {
      setLoading(false);
      router.push("/audit/batiknusa-demo");
    }
  }

  function handleQuickDemo() {
    setTargetUrl("https://batiknusa-demo.vercel.app/demo-store");
    setRepoUrl("https://github.com/Rangga11268/TILARA-Tech-League");
    router.push("/audit/batiknusa-demo");
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar active="home" />
      <main className="flex-1 max-w-6xl mx-auto w-full px-5 py-14 flex flex-col gap-16">
        {/* HERO SECTION */}
        <section className="text-center max-w-3xl mx-auto space-y-5 pt-2">
          <h1 className="text-4xl sm:text-6xl font-semibold tracking-[-0.02em] leading-[1.08] text-[var(--fg-hero)]">
            Inspeksi, perbaiki, dan buktikan aksesibilitas web.
          </h1>
          <p className="text-base sm:text-lg text-[var(--fg-muted)] leading-relaxed max-w-xl mx-auto">
            Agen AI otonom yang menguji navigasi keyboard dan semantik visual, memverifikasi patch di sandbox, lalu membuka Pull Request GitHub.
          </p>

          <div
            style={{ boxShadow: "var(--shadow-tray)" }}
            className="rounded-[24px] bg-[var(--layer-tray)] p-3 border border-[var(--border-rim)] text-left"
          >
            <form
              onSubmit={handleRunAudit}
              style={{ boxShadow: "var(--shadow-card)" }}
              className="rounded-[16px] bg-[var(--layer-01)] p-5 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="target-url" className="block text-xs font-medium text-[var(--fg-default)] mb-1.5">
                    Target URL Website
                  </label>
                  <input
                    id="target-url"
                    type="text"
                    value={targetUrl}
                    onChange={(e) => setTargetUrl(e.target.value)}
                    placeholder="https://toko-anda.vercel.app/checkout"
                    className="w-full h-10 bg-[var(--layer-02)] border border-[var(--border-hairline)] rounded-lg px-3.5 text-xs font-mono text-[var(--fg-default)] placeholder:text-[var(--fg-muted)]/60"
                  />
                </div>
                <div>
                  <label htmlFor="repo-url" className="block text-xs font-medium text-[var(--fg-default)] mb-1.5">
                    GitHub Repository (opsional)
                  </label>
                  <input
                    id="repo-url"
                    type="text"
                    value={repoUrl}
                    onChange={(e) => setRepoUrl(e.target.value)}
                    placeholder="https://github.com/org/repo"
                    className="w-full h-10 bg-[var(--layer-02)] border border-[var(--border-hairline)] rounded-lg px-3.5 text-xs font-mono text-[var(--fg-default)] placeholder:text-[var(--fg-muted)]/60"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="submit"
                    disabled={loading}
                    style={{ boxShadow: "var(--shadow-btn)" }}
                    className="h-10 bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-xs font-semibold px-5 rounded-lg transition cursor-pointer disabled:opacity-60"
                  >
                    {loading ? "Running Playwright..." : "Run Autonomous Audit"}
                  </button>
                  <button
                    type="button"
                    onClick={handleQuickDemo}
                    style={{ boxShadow: "var(--shadow-card)" }}
                    className="h-10 bg-[var(--layer-01)] hover:bg-[var(--layer-02)] text-[var(--fg-default)] border border-[var(--border-hairline)] text-xs font-medium px-4 rounded-lg transition cursor-pointer"
                  >
                    Load BatikNusa Demo
                  </button>
                </div>
                <span className="text-xs font-mono text-[var(--fg-muted)]">54% → 96% Verified</span>
              </div>
            </form>
          </div>
        </section>

        {/* DATA & URGENSI INDONESIA */}
        <section aria-label="Fakta & Data Aksesibilitas" className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div style={{ boxShadow: "var(--shadow-card)" }} className="rounded-[16px] bg-[var(--layer-01)] p-6 space-y-1.5">
            <div className="text-3xl font-semibold tracking-tight text-[var(--fg-hero)]">22,5 Juta+</div>
            <div className="text-xs font-semibold text-[var(--fg-default)]">Penyandang Disabilitas di Indonesia</div>
            <p className="text-xs text-[var(--fg-muted)] leading-relaxed">
              Sekitar 17 juta berada di usia produktif (Susenas BPS), namun sering terblokir dari transaksi e-commerce akibat tombol &amp; modal tak aksesibel.
            </p>
          </div>
          <div style={{ boxShadow: "var(--shadow-card)" }} className="rounded-[16px] bg-[var(--layer-01)] p-6 space-y-1.5">
            <div className="text-3xl font-semibold tracking-tight text-[var(--fg-hero)]">100%</div>
            <div className="text-xs font-semibold text-[var(--fg-default)]">Portal Lokal Gagal WCAG 2.0 AA</div>
            <p className="text-xs text-[var(--fg-muted)] leading-relaxed">
              Studi terhadap 41 portal siber Indonesia menemukan rata-rata 635 error per situs pada konten non-teks dan navigasi keyboard.
            </p>
          </div>
          <div style={{ boxShadow: "var(--shadow-card)" }} className="rounded-[16px] bg-[var(--layer-01)] p-6 space-y-1.5">
            <div className="text-3xl font-semibold tracking-tight text-[var(--fg-hero)]">~57%</div>
            <div className="text-xs font-semibold text-[var(--fg-default)]">Batas Maksimal Scanner Statis</div>
            <p className="text-xs text-[var(--fg-muted)] leading-relaxed">
              Tool otomatis biasa gagal menangkap <em>keyboard trap</em> dan atribut <code className="font-mono">alt=&quot;DSC001.jpg&quot;</code> yang tidak bermakna.
            </p>
          </div>
        </section>

        {/* 3 PILAR WORKFLOW */}
        <section
          aria-label="Arsitektur Kerja"
          style={{ boxShadow: "var(--shadow-tray)" }}
          className="rounded-[24px] bg-[var(--layer-tray)] p-3 border border-[var(--border-rim)]"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div style={{ boxShadow: "var(--shadow-card)" }} className="rounded-[16px] bg-[var(--layer-01)] p-6 space-y-2">
              <div className="text-xs font-mono text-[var(--accent-primary)] font-semibold">01 / Deteksi</div>
              <h2 className="text-base font-semibold text-[var(--fg-default)]">Rule + Keyboard + Vision</h2>
              <p className="text-xs text-[var(--fg-muted)] leading-relaxed">
                Menggabungkan <code className="font-mono">axe-core</code>, simulasi tombol <code className="font-mono">Tab/Esc</code> Playwright, dan Gemini Vision.
              </p>
            </div>
            <div style={{ boxShadow: "var(--shadow-card)" }} className="rounded-[16px] bg-[var(--layer-01)] p-6 space-y-2">
              <div className="text-xs font-mono text-[var(--accent-primary)] font-semibold">02 / Verifikasi</div>
              <h2 className="text-base font-semibold text-[var(--fg-default)]">Sandbox Proof-Gate</h2>
              <p className="text-xs text-[var(--fg-muted)] leading-relaxed">
                Setiap patch diterapkan dan diuji ulang di sandbox terisolasi untuk memastikan 0 regresi sebelum disetujui.
              </p>
            </div>
            <div style={{ boxShadow: "var(--shadow-card)" }} className="rounded-[16px] bg-[var(--layer-01)] p-6 space-y-2">
              <div className="text-xs font-mono text-[var(--accent-primary)] font-semibold">03 / Kendali</div>
              <h2 className="text-base font-semibold text-[var(--fg-default)]">Audio &amp; GitHub PR</h2>
              <p className="text-xs text-[var(--fg-muted)] leading-relaxed">
                Dengarkan simulasi suara Screen Reader Before vs After, sunting diff bila perlu, lalu kirim Pull Request.
              </p>
            </div>
          </div>
        </section>

        {/* PERBANDINGAN DENGAN SCANNER BIASA */}
        <section className="space-y-4">
          <div className="text-center space-y-1">
            <h2 className="text-2xl font-semibold text-[var(--fg-hero)]">Mengapa TILARA Berbeda?</h2>
            <p className="text-xs text-[var(--fg-muted)]">Perbandingan langsung dengan scanner aksesibilitas statis dan overlay widget.</p>
          </div>
          <div
            style={{ boxShadow: "var(--shadow-card)" }}
            className="rounded-[16px] bg-[var(--layer-01)] border border-[var(--border-hairline)] overflow-x-auto"
          >
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--layer-02)] text-[var(--fg-muted)] border-b border-[var(--border-hairline)]">
                <tr>
                  <th className="px-5 py-3 font-medium">Kemampuan</th>
                  <th className="px-5 py-3 font-medium">Scanner Statis (Lighthouse / WAVE)</th>
                  <th className="px-5 py-3 font-semibold text-[var(--accent-primary)]">TILARA Agent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                <tr>
                  <td className="px-5 py-3 font-medium text-[var(--fg-default)]">Deteksi Keyboard Trap (Tab / Esc)</td>
                  <td className="px-5 py-3 text-[var(--fg-muted)]">Tidak terdeteksi</td>
                  <td className="px-5 py-3 font-semibold text-[var(--accent-primary)]">Ya (Playwright Headless Probe)</td>
                </tr>
                <tr>
                  <td className="px-5 py-3 font-medium text-[var(--fg-default)]">Audit Semantik Alt Text</td>
                  <td className="px-5 py-3 text-[var(--fg-muted)]">Hanya cek kosong/tidak</td>
                  <td className="px-5 py-3 font-semibold text-[var(--accent-primary)]">Ya (Gemini Vision Kontekstual)</td>
                </tr>
                <tr>
                  <td className="px-5 py-3 font-medium text-[var(--fg-default)]">Perbaikan Kode &amp; Bukti 0-Regresi</td>
                  <td className="px-5 py-3 text-[var(--fg-muted)]">Hanya laporan teks</td>
                  <td className="px-5 py-3 font-semibold text-[var(--accent-primary)]">Patch + Re-Verify Sandbox + GitHub PR</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* FAQ SINGKAT */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div style={{ boxShadow: "var(--shadow-card)" }} className="rounded-[16px] bg-[var(--layer-01)] p-5 space-y-1.5">
            <h3 className="text-sm font-semibold text-[var(--fg-default)]">Apakah agen langsung mengubah kode produksi?</h3>
            <p className="text-xs text-[var(--fg-muted)] leading-relaxed">
              Tidak. TILARA menerapkan gerbang <em>Human-in-the-Loop</em>: developer meninjau diff, mendengar audio Before/After, lalu klik Approve sebelum PR dibuat.
            </p>
          </div>
          <div style={{ boxShadow: "var(--shadow-card)" }} className="rounded-[16px] bg-[var(--layer-01)] p-5 space-y-1.5">
            <h3 className="text-sm font-semibold text-[var(--fg-default)]">Bagaimana cara mencoba tanpa repositori GitHub?</h3>
            <p className="text-xs text-[var(--fg-muted)] leading-relaxed">
              Cukup masukkan URL publik apa saja atau klik <strong>Load BatikNusa Demo</strong> untuk menguji alur lengkap di sandbox terisolasi.
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--border-hairline)] py-6 text-center text-xs text-[var(--fg-muted)]">
        TILARA • Tim RiksaKarsa • Tech League GDGoC IPB University 2026
      </footer>
    </div>
  );
}
