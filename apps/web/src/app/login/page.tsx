"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, CheckCircle2, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { TilaraLogo } from "@/components/TilaraLogo";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [forgotNotice, setForgotNotice] = useState(false);

  async function handleEmailLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Email atau kata sandi salah.");
      }
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal masuk");
    } finally {
      setLoading(false);
    }
  }

  async function handleInstantDemo() {
    setDemoLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/demo", { method: "POST" });
      if (!res.ok) throw new Error("Gagal mengaktifkan Mode Demo.");
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal masuk demo");
    } finally {
      setDemoLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#FCFCFA] text-[#0B1120]">
      {/* Left 60%: Auth Form Column */}
      <div className="lg:col-span-7 flex flex-col justify-between p-6 sm:p-10 lg:p-14">
        <div className="flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <TilaraLogo size={28} />
            <span className="text-base font-bold tracking-tight">
              TILARA <span className="text-[#059669] font-semibold">QRIS</span>
            </span>
          </Link>
          <Link
            href="/register"
            className="text-sm font-medium text-[#475569] hover:text-[#0B1120]"
          >
            Belum punya akun? <span className="text-[#059669] font-semibold">Daftar</span>
          </Link>
        </div>

        <div className="w-full max-w-[420px] mx-auto my-10 space-y-6">
          <div className="space-y-2">
            <h1 className="font-serif text-3xl sm:text-4xl text-[#0B1120] leading-tight">
              Masuk ke workspace toko Anda
            </h1>
            <p className="text-sm text-[#475569]">
              Autentikasi aman dengan Supabase Auth untuk mengakses data toko pribadi Anda.
            </p>
          </div>

          {error && (
            <div className="p-3.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
              {error}
            </div>
          )}

          <form onSubmit={handleEmailLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="login-email" className="block text-sm font-medium text-[#0B1120]">
                Email Pemilik / Kasir
              </label>
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@tokoanda.id"
                className="w-full min-h-[44px] px-3.5 rounded-lg bg-white border border-[#0B1120]/15 text-sm text-[#0B1120] focus:outline-none focus:border-[#059669]"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="login-password" className="block text-sm font-medium text-[#0B1120]">
                  Kata Sandi
                </label>
                <button
                  type="button"
                  onClick={() => setForgotNotice(true)}
                  className="text-xs font-medium text-[#059669] hover:underline cursor-pointer"
                >
                  Lupa kata sandi?
                </button>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  className="w-full min-h-[44px] pl-3.5 pr-11 rounded-lg bg-white border border-[#0B1120]/15 text-sm text-[#0B1120] focus:outline-none focus:border-[#059669]"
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
              {forgotNotice && (
                <p className="text-xs text-[#475569]">
                  Hubungi admin workspace atau gunakan akun baru melalui halaman Daftar.
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[44px] h-11 rounded-lg bg-[#0B1120] hover:bg-[#1E293B] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition cursor-pointer"
            >
              {loading ? "Memverifikasi..." : "Masuk ke Workspace"} <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-[#0B1120]/10" />
            <span className="px-3 text-xs text-[#64748B]">atau</span>
            <div className="flex-grow border-t border-[#0B1120]/10" />
          </div>

          <button
            type="button"
            disabled={demoLoading}
            onClick={handleInstantDemo}
            className="w-full min-h-[44px] h-11 rounded-lg bg-[#ECFDF5] hover:bg-[#D1FAE5] disabled:opacity-60 text-[#065F46] text-sm font-semibold inline-flex items-center justify-center gap-2 transition cursor-pointer"
          >
            {demoLoading ? "Membuka Sandbox..." : "Masuk Mode Demo Sandbox (Tanpa Daftar)"}
          </button>
        </div>

        <div className="text-xs text-[#64748B]">
          Tech League GDGoC IPB 2026/2027 · Tim makan kripik asik
        </div>
      </div>

      {/* Right 40%: Dark Editorial Value Panel */}
      <div className="hidden lg:flex lg:col-span-5 bg-[#070B14] text-white p-12 flex-col justify-between border-l border-white/10">
        <div className="inline-flex items-center gap-2 text-xs font-medium text-[#00D492]">
          <ShieldCheck className="w-4 h-4" /> Penjaga Arus Kas QRIS 2 Lapis
        </div>

        <div className="space-y-6 max-w-md">
          <h2 className="font-serif text-4xl leading-tight">
            Setiap rupiah QRIS tercatat sebelum barang keluar dan cair utuh saat tutup shift.
          </h2>
          <ul className="space-y-3.5 text-sm text-white/80">
            <li className="flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 text-[#00D492] shrink-0 mt-0.5" />
              <span>Cek RRN bukti bayar pembeli di depan kasir dalam hitungan detik.</span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 text-[#00D492] shrink-0 mt-0.5" />
              <span>Audit 3 arah POS, Multi-PJP, dan Mutasi Bank sesuai tarif MDR BI 2026.</span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 text-[#00D492] shrink-0 mt-0.5" />
              <span>Isolasi data multi-toko dengan kunci API Webhook unik per merchant.</span>
            </li>
          </ul>
        </div>

        <div className="p-5 rounded-xl bg-[#0F172A] border border-white/10 space-y-1.5">
          <div className="text-xs font-semibold text-[#00D492]">
            Keamanan Sesi Server
          </div>
          <p className="text-xs text-white/70 leading-relaxed">
            Sesi autentikasi disimpan di cookie httpOnly yang terverifikasi oleh server, dan data toko terisolasi per akun pemilik.
          </p>
        </div>
      </div>
    </div>
  );
}
