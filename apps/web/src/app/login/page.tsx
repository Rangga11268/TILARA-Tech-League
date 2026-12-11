"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, CheckCircle2, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { TilaraLogo } from "@/components/TilaraLogo";
import { saveDemoSession } from "@/lib/demo-session";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("pemilik@kedaikopidramaga.id");
  const [password, setPassword] = useState("demo-tilara-2026");
  const [showPassword, setShowPassword] = useState(false);
  const [showGooglePicker, setShowGooglePicker] = useState(false);
  const [forgotNotice, setForgotNotice] = useState(false);

  function handleEmailLogin(e: React.FormEvent) {
    e.preventDefault();
    saveDemoSession({
      ownerName: "Raka Pratama",
      businessName: "Kedai Kopi Dramaga",
      email: email.trim() || "pemilik@kedaikopidramaga.id",
      merchantSlug: "kedai-kopi-dramaga",
      tier: "UKM_REGULER",
      provider: "email",
      createdAt: new Date().toISOString(),
    });
    router.push("/dashboard");
  }

  function handleGoogleDemoSelect(slug: "kedai-kopi-dramaga" | "warung-berkah-umi") {
    const isUmi = slug === "warung-berkah-umi";
    saveDemoSession({
      ownerName: isUmi ? "Ibu Sari" : "Raka Pratama",
      businessName: isUmi ? "Warung Makan Berkah IPB" : "Kedai Kopi Dramaga",
      email: isUmi ? "sari.berkah@gmail.com" : "raka.dramaga@gmail.com",
      merchantSlug: slug,
      tier: isUmi ? "UMI" : "UKM_REGULER",
      provider: "google_demo",
      createdAt: new Date().toISOString(),
    });
    router.push("/dashboard");
  }

  function handleInstantDemo() {
    saveDemoSession({
      ownerName: "Penguji Demo",
      businessName: "Kedai Kopi Dramaga",
      email: "demo@tilara.id",
      merchantSlug: "kedai-kopi-dramaga",
      tier: "UKM_REGULER",
      provider: "instant_demo",
      createdAt: new Date().toISOString(),
    });
    router.push("/dashboard");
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
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#ECFDF5] text-[#065F46] text-xs font-mono font-medium">
              MODE DEMO AKTIF · TANPA KREDENSIAL BANK ASLI
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#0B1120] leading-tight">
              Masuk ke workspace toko Anda
            </h1>
            <p className="text-sm text-[#475569]">
              Pantau cek struk kasir, audit 3 arah POS-PJP-Bank, dan berkas sengketa QRIS.
            </p>
          </div>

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
                <p className="text-xs text-[#059669]">
                  Pada Mode Demo, Anda bisa langsung masuk dengan kata sandi apa saja atau klik Masuk Instan Mode Demo.
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full min-h-[44px] h-11 rounded-lg bg-[#0B1120] hover:bg-[#1E293B] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition cursor-pointer"
            >
              Masuk ke Workspace <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-[#0B1120]/10" />
            <span className="px-3 text-xs text-[#64748B]">atau</span>
            <div className="flex-grow border-t border-[#0B1120]/10" />
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => setShowGooglePicker((v) => !v)}
              className="w-full min-h-[44px] h-11 rounded-lg bg-white border border-[#0B1120]/15 hover:bg-[#F4F4F2] text-sm font-medium text-[#0B1120] inline-flex items-center justify-center gap-2.5 transition cursor-pointer"
            >
              <span className="w-5 h-5 rounded-full bg-[#F4F4F2] border border-[#0B1120]/10 text-[11px] font-bold inline-flex items-center justify-center">
                G
              </span>
              Lanjutkan dengan Google (Demo)
            </button>

            {showGooglePicker && (
              <div className="p-3.5 rounded-lg bg-white border border-[#059669]/30 space-y-2">
                <div className="text-xs font-medium text-[#475569]">
                  Pilih akun Google simulasi (OAuth produksi belum terhubung):
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleGoogleDemoSelect("kedai-kopi-dramaga")}
                    className="min-h-[44px] px-3 py-2 rounded-md border border-[#0B1120]/12 hover:border-[#059669] text-left cursor-pointer"
                  >
                    <div className="text-xs font-semibold text-[#0B1120]">Kedai Kopi Dramaga</div>
                    <div className="text-[11px] text-[#64748B]">UKM · 0% &le; Rp100rb</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleGoogleDemoSelect("warung-berkah-umi")}
                    className="min-h-[44px] px-3 py-2 rounded-md border border-[#0B1120]/12 hover:border-[#059669] text-left cursor-pointer"
                  >
                    <div className="text-xs font-semibold text-[#0B1120]">Warung Berkah IPB</div>
                    <div className="text-[11px] text-[#64748B]">UMi · 0% &le; Rp500rb</div>
                  </button>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={handleInstantDemo}
              className="w-full min-h-[44px] h-11 rounded-lg bg-[#ECFDF5] hover:bg-[#D1FAE5] text-[#065F46] text-sm font-semibold inline-flex items-center justify-center gap-2 transition cursor-pointer"
            >
              Masuk Instan Mode Demo (Tanpa Daftar)
            </button>
          </div>
        </div>

        <div className="text-xs text-[#64748B]">
          Tech League GDGoC IPB 2026/2027 · Tim makan kripik asik
        </div>
      </div>

      {/* Right 40%: Dark Editorial Value Panel */}
      <div className="hidden lg:flex lg:col-span-5 bg-[#070B14] text-white p-12 flex-col justify-between border-l border-white/10">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-mono text-[#00D492] w-fit">
          <ShieldCheck className="w-4 h-4" /> PENJAGA ARUS KAS QRIS 2 LAPIS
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
              <span>Hubungkan POS dan PJP lewat Webhook JSON, Email Settlement, atau Upload CSV.</span>
            </li>
          </ul>
        </div>

        <div className="p-5 rounded-xl bg-[#0F172A] border border-white/10 space-y-1.5">
          <div className="font-mono text-[11px] uppercase tracking-wider text-[#00D492]">
            Akses Evaluasi Terbuka
          </div>
          <p className="text-xs text-white/70 leading-relaxed">
            Seluruh fitur inti (Dashboard, Cek Struk Kasir, Audit CSV, Webhook, dan PDF Sengketa) bisa diuji langsung tanpa registrasi berbayar.
          </p>
        </div>
      </div>
    </div>
  );
}
