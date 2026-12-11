"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, CheckCircle2, Eye, EyeOff } from "lucide-react";
import { TilaraLogo } from "@/components/TilaraLogo";
import { saveDemoSession } from "@/lib/demo-session";

export default function RegisterPage() {
  const router = useRouter();
  const [ownerName, setOwnerName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [tier, setTier] = useState<"UKM_REGULER" | "UMI">("UKM_REGULER");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [regError, setRegError] = useState<string | null>(null);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setRegError(null);
    try {
      const bizName = businessName.trim() || "Usaha Baru";
      const res = await fetch("/api/merchants", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: bizName, tier }),
      });
      const json = await res.json();
      if (!res.ok || !json.merchant) {
        throw new Error(json.error || "Gagal mendaftarkan toko");
      }
      saveDemoSession({
        ownerName: ownerName.trim() || "Pemilik UMKM",
        businessName: json.merchant.name,
        email: email.trim() || "pemilik@umkm.id",
        merchantSlug: json.merchant.slug,
        tier,
        provider: "email",
        createdAt: new Date().toISOString(),
      });
      router.push("/integrations");
    } catch (err) {
      setRegError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setSubmitting(false);
    }
  }

  function handleGoogleSignup() {
    saveDemoSession({
      ownerName: "Akun Google Demo",
      businessName: "Kedai Kopi Dramaga",
      email: "owner.demo@gmail.com",
      merchantSlug: "kedai-kopi-dramaga",
      tier: "UKM_REGULER",
      provider: "google_demo",
      createdAt: new Date().toISOString(),
    });
    router.push("/integrations");
  }

  return (
    <div className="min-h-screen bg-[#FCFCFA] text-[#0B1120] flex flex-col justify-between p-6 sm:p-10">
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between">
        <Link href="/" className="inline-flex items-center gap-2.5">
          <TilaraLogo size={28} />
          <span className="text-base font-bold tracking-tight">
            TILARA <span className="text-[#059669] font-semibold">QRIS</span>
          </span>
        </Link>
        <Link
          href="/login"
          className="text-sm font-medium text-[#475569] hover:text-[#0B1120]"
        >
          Sudah punya akun? <span className="text-[#059669] font-semibold">Masuk</span>
        </Link>
      </div>

      {/* Stripe-inspired 2-column Registration Card */}
      <div className="max-w-5xl w-full mx-auto my-8 bg-white border border-[#0B1120]/10 rounded-2xl shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-7 p-7 sm:p-10 space-y-6">
          <div className="space-y-1.5">
            <h1 className="font-serif text-3xl text-[#0B1120]">
              Buat akun toko TILARA QRIS
            </h1>
            <p className="text-sm text-[#475569]">
              Pendaftaran merchant Mode Sandbox dalam 30 detik, tanpa dokumen KYB terlebih dahulu.
            </p>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="reg-owner" className="block text-sm font-medium">
                  Nama Pemilik
                </label>
                <input
                  id="reg-owner"
                  type="text"
                  required
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder="Raka Pratama"
                  className="w-full min-h-[44px] px-3.5 rounded-lg bg-white border border-[#0B1120]/15 text-sm focus:outline-none focus:border-[#059669]"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="reg-biz" className="block text-sm font-medium">
                  Nama Toko / UMKM
                </label>
                <input
                  id="reg-biz"
                  type="text"
                  required
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="Kedai Kopi Dramaga"
                  className="w-full min-h-[44px] px-3.5 rounded-lg bg-white border border-[#0B1120]/15 text-sm focus:outline-none focus:border-[#059669]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="reg-email" className="block text-sm font-medium">
                Email Usaha
              </label>
              <input
                id="reg-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="pemilik@tokoanda.id"
                className="w-full min-h-[44px] px-3.5 rounded-lg bg-white border border-[#0B1120]/15 text-sm focus:outline-none focus:border-[#059669]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="reg-password" className="block text-sm font-medium">
                Kata Sandi
              </label>
              <div className="relative">
                <input
                  id="reg-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full min-h-[44px] pl-3.5 pr-11 rounded-lg bg-white border border-[#0B1120]/15 text-sm focus:outline-none focus:border-[#059669]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-[#64748B] hover:text-[#0B1120] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <span className="block text-sm font-medium">Skala Usaha (Aturan MDR BI)</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setTier("UKM_REGULER")}
                  className={`min-h-[44px] p-3 rounded-lg border text-left transition cursor-pointer ${
                    tier === "UKM_REGULER"
                      ? "border-[#059669] bg-[#ECFDF5]/60"
                      : "border-[#0B1120]/12 hover:border-[#0B1120]/25"
                  }`}
                >
                  <div className="text-sm font-semibold text-[#0B1120]">UKM Reguler</div>
                  <div className="text-xs text-[#64748B]">0% s.d. Rp100rb (0,7% di atasnya)</div>
                </button>
                <button
                  type="button"
                  onClick={() => setTier("UMI")}
                  className={`min-h-[44px] p-3 rounded-lg border text-left transition cursor-pointer ${
                    tier === "UMI"
                      ? "border-[#059669] bg-[#ECFDF5]/60"
                      : "border-[#0B1120]/12 hover:border-[#0B1120]/25"
                  }`}
                >
                  <div className="text-sm font-semibold text-[#0B1120]">Usaha Mikro (UMi)</div>
                  <div className="text-xs text-[#64748B]">0% s.d. Rp500rb (0,3% di atasnya)</div>
                </button>
              </div>
            </div>

            {regError && (
              <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
                {regError}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[44px] h-11 rounded-lg bg-[#059669] hover:bg-[#047857] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition cursor-pointer"
            >
              {submitting ? "Menyimpan ke PostgreSQL..." : "Buat Akun & Sambungkan POS / QRIS"}{" "}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-[#0B1120]/10" />
            <span className="px-3 text-xs text-[#64748B]">atau</span>
            <div className="flex-grow border-t border-[#0B1120]/10" />
          </div>

          <button
            type="button"
            onClick={handleGoogleSignup}
            className="w-full min-h-[44px] h-11 rounded-lg bg-white border border-[#0B1120]/15 hover:bg-[#F4F4F2] text-sm font-medium text-[#0B1120] inline-flex items-center justify-center gap-2.5 transition cursor-pointer"
          >
            <span className="w-5 h-5 rounded-full bg-[#F4F4F2] border border-[#0B1120]/10 text-[11px] font-bold inline-flex items-center justify-center">
              G
            </span>
            Daftar dengan Google (Demo)
          </button>
        </div>

        {/* Right Column: Trust & Value Proof */}
        <div className="lg:col-span-5 bg-[#070B14] text-white p-7 sm:p-10 flex flex-col justify-between space-y-8">
          <div className="space-y-5">
            <h2 className="font-serif text-2xl sm:text-3xl leading-snug">
              Siap dipakai dalam hitungan menit, dari kasir hingga tutup shift.
            </h2>

            <div className="space-y-4 pt-2 text-sm text-white/80">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-[#00D492] shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-white">Transparansi MDR BI 2026</div>
                  <p className="text-xs text-white/65 mt-0.5">
                    Otomatis membedakan batas 0% Rp100rb (umum) dan Rp500rb (UMi) di setiap transaksi.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-[#00D492] shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-white">Uji Coba Aman di Mode Sandbox</div>
                  <p className="text-xs text-white/65 mt-0.5">
                    Simulasikan webhook POS/QRIS atau unggah CSV sampel sebelum menyambungkan rekening asli.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-[#00D492] shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-white">Output PDF Siap Komplain</div>
                  <p className="text-xs text-white/65 mt-0.5">
                    Hasilkan laporan tutup shift dan surat sengketa RRN siap kirim ke CS PJP atau OJK.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-5 border-t border-white/10">
            <Link
              href="/dashboard"
              className="text-xs font-medium text-[#00D492] hover:underline inline-flex items-center gap-1.5"
            >
              Lewati setup, langsung masuk ke Dashboard Demo <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-5xl w-full mx-auto text-xs text-[#64748B]">
        Tech League GDGoC IPB 2026/2027 · Tim makan kripik asik
      </div>
    </div>
  );
}
