"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Copy, KeyRound, LogOut, Save, Users } from "lucide-react";
import { WorkspaceShell } from "@/components/WorkspaceShell";
import {
  clearDemoSession,
  getDemoSession,
  saveDemoSession,
  type DemoSession,
} from "@/lib/demo-session";

interface MerchantRecord {
  id: string;
  slug: string;
  name: string;
  city: string;
  tier: "UMI" | "UKM_REGULER" | "PENDIDIKAN" | "SPBU";
  nmid: string;
  bank_name: string;
  bank_account_masked: string;
}

export default function SettingsPage() {
  const [merchantSlug, setMerchantSlug] = useState("kedai-kopi-dramaga");
  const [merchantId, setMerchantId] = useState("");
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [tier, setTier] = useState<MerchantRecord["tier"]>("UKM_REGULER");
  const [nmid, setNmid] = useState("");
  const [bankName, setBankName] = useState("");
  const [bankAccount, setBankAccount] = useState("");
  const [shiftCutoff, setShiftCutoff] = useState("22:00");
  const [whatsappOwner, setWhatsappOwner] = useState("");
  const [webhookSecret, setWebhookSecret] = useState("");
  const [rotatingSecret, setRotatingSecret] = useState(false);
  const [cashiers, setCashiers] = useState<string[]>([]);
  const [savingStore, setSavingStore] = useState(false);
  const [storeNotice, setStoreNotice] = useState<string | null>(null);
  const [copiedSlug, setCopiedSlug] = useState(false);

  const [ownerName, setOwnerName] = useState("Mode Demo");
  const [email, setEmail] = useState("sandbox@tilara.id");
  const [profileNotice, setProfileNotice] = useState<string | null>(null);

  const loadMerchant = useCallback(async (slug: string) => {
    try {
      const [mRes, cRes, meRes] = await Promise.all([
        fetch("/api/merchants", { cache: "no-store" }),
        fetch(`/api/cashier-check?merchant=${encodeURIComponent(slug)}`, { cache: "no-store" }),
        fetch("/api/auth/me", { cache: "no-store" }),
      ]);
      const mJson = await mRes.json();
      const list = (mJson.merchants ?? []) as Array<
        MerchantRecord & {
          shift_cutoff?: string;
          owner_whatsapp?: string;
          webhook_secret?: string;
        }
      >;
      const current = list.find((m) => m.slug === slug) ?? list[0];
      if (current) {
        setMerchantId(current.id);
        setName(current.name);
        setCity(current.city);
        setTier(current.tier);
        setNmid(current.nmid);
        setBankName(current.bank_name);
        setBankAccount(current.bank_account_masked);
        setShiftCutoff(current.shift_cutoff ?? "22:00");
        setWhatsappOwner(current.owner_whatsapp ?? "");
        setWebhookSecret(current.webhook_secret ?? "");
      }
      if (cRes.ok) {
        const cJson = await cRes.json();
        setCashiers(Array.isArray(cJson.cashiers) ? cJson.cashiers : []);
      }
      if (meRes.ok) {
        const meJson = await meRes.json();
        if (meJson.authenticated && meJson.user) {
          setOwnerName(meJson.user.ownerName);
          setEmail(meJson.user.email);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    loadMerchant(merchantSlug);
  }, [merchantSlug, loadMerchant]);

  useEffect(() => {
    const s = getDemoSession();
    if (s) {
      setOwnerName(s.ownerName);
      setEmail(s.email);
    }
  }, []);

  async function handleSaveStore(e: React.FormEvent) {
    e.preventDefault();
    setSavingStore(true);
    setStoreNotice(null);
    try {
      const res = await fetch("/api/merchants", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: merchantSlug,
          name,
          city,
          tier,
          nmid,
          bankName,
          bankAccountMasked: bankAccount,
          shiftCutoff,
          ownerWhatsapp: whatsappOwner,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Gagal menyimpan profil toko");
      setStoreNotice("Profil toko, jam shift, & rekening berhasil diperbarui di PostgreSQL.");
    } catch (err) {
      setStoreNotice(err instanceof Error ? err.message : "Gagal menyimpan");
    } finally {
      setSavingStore(false);
    }
  }

  async function handleRotateSecret() {
    setRotatingSecret(true);
    try {
      const res = await fetch("/api/merchants", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: merchantSlug, rotateSecret: true }),
      });
      const json = await res.json();
      if (res.ok && json.merchant?.webhook_secret) {
        setWebhookSecret(json.merchant.webhook_secret);
      }
    } finally {
      setRotatingSecret(false);
    }
  }

  function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    const existing = getDemoSession();
    const nextSession: DemoSession = {
      ownerName: ownerName.trim() || "Pemilik UMKM",
      businessName: name || existing?.businessName || "Toko UMKM",
      email: email.trim() || "pemilik@umkm.id",
      merchantSlug,
      tier,
      provider: existing?.provider ?? "email",
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    };
    saveDemoSession(nextSession);
    setProfileNotice("Profil akun & kontak notifikasi pemilik diperbarui.");
  }

  function handleCopyConfig() {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    const snippet = JSON.stringify(
      {
        merchantSlug,
        apiKeyHeader: "x-tilara-api-key",
        webhookSecret,
        posWebhookUrl: "/api/ingest/pos",
        pjpWebhookUrl: "/api/ingest/pjp",
      },
      null,
      2
    );
    navigator.clipboard.writeText(snippet);
    setCopiedSlug(true);
    setTimeout(() => setCopiedSlug(false), 1800);
  }

  return (
    <WorkspaceShell
      title="Pengaturan Toko & Profil Akun"
      subtitle="Kelola identitas NMID QRIS, rekening pencairan, aturan tutup shift, dan kredensial POS custom"
      merchantSlug={merchantSlug}
      onMerchantChange={setMerchantSlug}
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Store & Bank Settings (Persisted to Supabase PG17) */}
          <section className="lg:col-span-7 bg-white border border-[#0B1120]/10 rounded-xl p-6 space-y-5">
            <div>
              <h2 className="text-base font-semibold">Identitas Toko, Regulasi BI &amp; Rekening</h2>
              <p className="text-sm text-[#64748B]">
                Perubahan langsung tersimpan ke tabel merchants di PostgreSQL
              </p>
            </div>

            <form onSubmit={handleSaveStore} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#334155]">Nama Toko</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full min-h-[42px] px-3 rounded-lg border border-[#0B1120]/15 text-sm focus:outline-none focus:border-[#059669]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#334155]">Kota / Cabang</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full min-h-[42px] px-3 rounded-lg border border-[#0B1120]/15 text-sm focus:outline-none focus:border-[#059669]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#334155]">
                    Skala Usaha (Aturan MDR BI)
                  </label>
                  <select
                    value={tier}
                    onChange={(e) => setTier(e.target.value as MerchantRecord["tier"])}
                    className="w-full min-h-[42px] px-3 rounded-lg border border-[#0B1120]/15 bg-white text-sm"
                  >
                    <option value="UKM_REGULER">UKM Reguler (0% &le; Rp100rb)</option>
                    <option value="UMI">Usaha Mikro / UMi (0% &le; Rp500rb)</option>
                    <option value="PENDIDIKAN">Pendidikan (0,6%)</option>
                    <option value="SPBU">SPBU (0,4%)</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#334155]">NMID QRIS Resmi</label>
                  <input
                    type="text"
                    value={nmid}
                    onChange={(e) => setNmid(e.target.value)}
                    className="w-full min-h-[42px] px-3 rounded-lg border border-[#0B1120]/15 text-sm font-mono focus:outline-none focus:border-[#059669]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#334155]">Bank Pencairan</label>
                  <input
                    type="text"
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    className="w-full min-h-[42px] px-3 rounded-lg border border-[#0B1120]/15 text-sm focus:outline-none focus:border-[#059669]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#334155]">
                    No. Rekening
                  </label>
                  <input
                    type="text"
                    value={bankAccount}
                    onChange={(e) => setBankAccount(e.target.value)}
                    className="w-full min-h-[42px] px-3 rounded-lg border border-[#0B1120]/15 text-sm font-mono focus:outline-none focus:border-[#059669]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#334155]">
                    Jam Tutup Shift (WIB)
                  </label>
                  <input
                    type="time"
                    value={shiftCutoff}
                    onChange={(e) => setShiftCutoff(e.target.value)}
                    className="w-full min-h-[42px] px-3 rounded-lg border border-[#0B1120]/15 text-sm font-mono focus:outline-none focus:border-[#059669]"
                  />
                </div>
              </div>

              {storeNotice && (
                <div className="p-3 rounded-lg bg-[#ECFDF5] border border-[#059669]/25 text-xs text-[#065F46] inline-flex items-center gap-2 w-full">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  {storeNotice}
                </div>
              )}

              <button
                type="submit"
                disabled={savingStore}
                className="min-h-[42px] px-5 rounded-lg bg-[#0B1120] hover:bg-[#1E293B] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                {savingStore ? "Menyimpan..." : "Simpan Pengaturan Toko"}
              </button>
            </form>
          </section>

          {/* Owner Account Profile + Notification Contact */}
          <section className="lg:col-span-5 bg-white border border-[#0B1120]/10 rounded-xl p-6 space-y-5">
            <div>
              <h2 className="text-base font-semibold">Profil Pemilik &amp; Kontak Alert</h2>
              <p className="text-sm text-[#64748B]">
                Penerima notifikasi alarm Quishing dan pengirim surat komplain
              </p>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#334155]">Nama Pemilik</label>
                <input
                  type="text"
                  required
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-lg border border-[#0B1120]/15 text-sm focus:outline-none focus:border-[#059669]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#334155]">Email Akun</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-lg border border-[#0B1120]/15 text-sm focus:outline-none focus:border-[#059669]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#334155]">
                  WhatsApp Pemilik (Alert Quishing)
                </label>
                <input
                  type="text"
                  value={whatsappOwner}
                  onChange={(e) => setWhatsappOwner(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-lg border border-[#0B1120]/15 text-sm font-mono focus:outline-none focus:border-[#059669]"
                />
              </div>

              {profileNotice && (
                <div className="p-3 rounded-lg bg-[#ECFDF5] border border-[#059669]/25 text-xs text-[#065F46] inline-flex items-center gap-2 w-full">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  {profileNotice}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="submit"
                  className="min-h-[42px] px-5 rounded-lg bg-[#059669] hover:bg-[#047857] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <Save className="w-4 h-4" /> Simpan Profil
                </button>
                <Link
                  href="/login"
                  onClick={async () => {
                    clearDemoSession();
                    await fetch("/api/auth/logout", { method: "POST" });
                  }}
                  className="min-h-[42px] px-4 rounded-lg border border-[#0B1120]/15 bg-white hover:bg-[#F4F4F2] text-sm font-medium text-[#0B1120] inline-flex items-center gap-2"
                >
                  <LogOut className="w-4 h-4 text-[#64748B]" /> Keluar / Ganti Akun
                </Link>
              </div>
            </form>
          </section>
        </div>

        {/* Bottom 2-Column Row: Webhook Credentials for Custom POS + Registered Cashiers */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-7 bg-white border border-[#0B1120]/10 rounded-xl p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold inline-flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-[#059669]" />
                  Kredensial Integrasi POS Custom
                </h2>
                <p className="text-sm text-[#64748B]">
                  Berikan konfigurasi ini ke vendor atau programmer POS web toko Anda
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyConfig}
                className="min-h-[36px] px-3 rounded-md border border-[#0B1120]/12 bg-[#FCFCFA] hover:bg-[#F4F4F2] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <Copy className="w-3.5 h-3.5" />
                {copiedSlug ? "Tersalin" : "Salin JSON"}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-[#FCFCFA] border border-[#0B1120]/8">
                <div className="text-[#64748B]">Slug Toko (`merchantSlug`)</div>
                <div className="font-mono font-semibold text-[#0B1120] mt-1">{merchantSlug}</div>
              </div>
              <div className="p-3 rounded-lg bg-[#FCFCFA] border border-[#0B1120]/8">
                <div className="flex items-center justify-between">
                  <span className="text-[#64748B]">API Key (`x-tilara-api-key`)</span>
                  <button
                    type="button"
                    disabled={rotatingSecret}
                    onClick={handleRotateSecret}
                    className="text-[11px] font-semibold text-[#059669] hover:underline cursor-pointer"
                  >
                    {rotatingSecret ? "..." : "Buat Ulang"}
                  </button>
                </div>
                <div className="font-mono text-[#0B1120] mt-1 truncate">
                  {webhookSecret || merchantId || "-"}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[#FCFCFA] border border-[#0B1120]/8">
                <div className="text-[#64748B]">Endpoint Webhook POS</div>
                <div className="font-mono text-[#059669] mt-1">POST /api/ingest/pos</div>
              </div>
              <div className="p-3 rounded-lg bg-[#FCFCFA] border border-[#0B1120]/8">
                <div className="text-[#64748B]">Endpoint Webhook PJP</div>
                <div className="font-mono text-[#059669] mt-1">POST /api/ingest/pjp</div>
              </div>
            </div>
          </section>

          <section className="lg:col-span-5 bg-white border border-[#0B1120]/10 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold inline-flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#059669]" />
                  Meja Kasir Terdaftar
                </h2>
                <p className="text-sm text-[#64748B]">Terdeteksi dari transaksi POS &amp; Cek Kasir</p>
              </div>
              <Link href="/cashier-check" className="text-xs font-semibold text-[#059669] hover:underline">
                Kelola
              </Link>
            </div>

            {cashiers.length === 0 ? (
              <p className="text-sm text-[#64748B]">
                Belum ada kasir tercatat untuk toko ini.
              </p>
            ) : (
              <ul className="divide-y divide-[#0B1120]/8 border-y border-[#0B1120]/8 text-sm">
                {cashiers.map((c) => (
                  <li key={c} className="py-2.5 flex items-center justify-between">
                    <span className="font-medium text-[#0B1120]">{c}</span>
                    <span className="inline-flex items-center gap-1.5 text-xs text-[#64748B]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#059669]" />
                      Aktif
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </WorkspaceShell>
  );
}
