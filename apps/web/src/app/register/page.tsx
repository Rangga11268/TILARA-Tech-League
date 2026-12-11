"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, CheckCircle2, Eye, EyeOff } from "lucide-react";
import { TilaraLogo } from "@/components/TilaraLogo";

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
  const [confirmNotice, setConfirmNotice] = useState<string | null>(null);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setRegError(null);
    setConfirmNotice(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ownerName,
          businessName,
          email,
          password,
          tier,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Gagal mendaftarkan akun & toko");
      }

      if (json.requiresEmailConfirmation) {
        setConfirmNotice(
          "Akun & toko berhasil dibuat. Silakan cek kotak masuk email Anda untuk konfirmasi sebelum masuk di halaman Login."
        );
        return;
      }

      router.push("/integrations");
      router.refresh();
    } catch (err) {
      setRegError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setSubmitting(false);
    }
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

      {/* 2-column Registration Card */}
      <div className="max-w-5xl w-full mx-auto my-8 bg-white border border-[#0B1120]/10 rounded-2xl shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-7 p-7 sm:p-10 space-y-6">
          <div className="space-y-1.5">
            <h1 className="font-serif text-3xl text-[#0B1120]">
              Buat akun toko TILARA QRIS
            </h1>
            <p className="text-sm text-[#475569]">
              Akun &amp; toko Anda tersimpan terisolasi di Supabase Auth &amp; PostgreSQL 17.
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

            {confirmNotice && (
              <div className="p-3 rounded-lg bg-[#ECFDF5] border border-[#059669]/25 text-xs text-[#065F46]">
                {confirmNotice}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[44px] h-11 rounded-lg bg-[#059669] hover:bg-[#047857] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition cursor-pointer"
            >
              {submitting ? "Mendaftarkan Akun..." : "Buat Akun & Sambungkan POS / QRIS"}{" "}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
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
                  <div className="font-semibold text-white">Kunci API Webhook Unik</div>
                  <p className="text-xs text-white/65 mt-0.5">
                    Setiap toko otomatis mendapat webhook secret untuk menghubungkan POS web secara aman.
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
              href="/login"
              className="text-xs font-medium text-[#00D492] hover:underline inline-flex items-center gap-1.5"
            >
              Atau coba Mode Demo Sandbox di halaman Masuk <ArrowRight className="w-3.5 h-3.5" />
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
