"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, LogOut, Save } from "lucide-react";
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
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [tier, setTier] = useState<MerchantRecord["tier"]>("UKM_REGULER");
  const [nmid, setNmid] = useState("");
  const [bankName, setBankName] = useState("");
  const [bankAccount, setBankAccount] = useState("");
  const [savingStore, setSavingStore] = useState(false);
  const [storeNotice, setStoreNotice] = useState<string | null>(null);

  const [ownerName, setOwnerName] = useState("Penguji Demo");
  const [email, setEmail] = useState("demo@tilara.id");
  const [profileNotice, setProfileNotice] = useState<string | null>(null);

  const loadMerchant = useCallback(async (slug: string) => {
    try {
      const res = await fetch("/api/merchants", { cache: "no-store" });
      const json = await res.json();
      const list = (json.merchants ?? []) as MerchantRecord[];
      const current = list.find((m) => m.slug === slug) ?? list[0];
      if (current) {
        setName(current.name);
        setCity(current.city);
        setTier(current.tier);
        setNmid(current.nmid);
        setBankName(current.bank_name);
        setBankAccount(current.bank_account_masked);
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
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Gagal menyimpan profil toko");
      setStoreNotice("Profil toko & rekening berhasil diperbarui di PostgreSQL.");
    } catch (err) {
      setStoreNotice(err instanceof Error ? err.message : "Gagal menyimpan");
    } finally {
      setSavingStore(false);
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
    setProfileNotice("Profil akun pemilik diperbarui.");
  }

  return (
    <WorkspaceShell
      title="Pengaturan Toko & Profil Akun"
      subtitle="Kelola identitas NMID QRIS, rekening pencairan, aturan tarif BI, dan profil pemilik"
      merchantSlug={merchantSlug}
      onMerchantChange={setMerchantSlug}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Store & Bank Settings (Persisted to Supabase PG17) */}
        <section className="lg:col-span-7 bg-white border border-[#0B1120]/10 rounded-xl p-6 space-y-5">
          <div>
            <h2 className="text-base font-semibold">Profil Toko &amp; Rekening Pencairan</h2>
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
                <label className="block text-xs font-medium text-[#334155]">Kota</label>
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
                <label className="block text-xs font-medium text-[#334155]">NMID QRIS</label>
                <input
                  type="text"
                  value={nmid}
                  onChange={(e) => setNmid(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-lg border border-[#0B1120]/15 text-sm font-mono focus:outline-none focus:border-[#059669]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                  Nomor Rekening (Tersamar)
                </label>
                <input
                  type="text"
                  value={bankAccount}
                  onChange={(e) => setBankAccount(e.target.value)}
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

        {/* Owner Account Profile */}
        <section className="lg:col-span-5 bg-white border border-[#0B1120]/10 rounded-xl p-6 space-y-5">
          <div>
            <h2 className="text-base font-semibold">Profil Akun Pemilik</h2>
            <p className="text-sm text-[#64748B]">Identitas penanggung jawab yang tampil di sidebar</p>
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
                onClick={() => clearDemoSession()}
                className="min-h-[42px] px-4 rounded-lg border border-[#0B1120]/15 bg-white hover:bg-[#F4F4F2] text-sm font-medium text-[#0B1120] inline-flex items-center gap-2"
              >
                <LogOut className="w-4 h-4 text-[#64748B]" /> Ganti Akun
              </Link>
            </div>
          </form>
        </section>
      </div>
    </WorkspaceShell>
  );
}
