"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  FileWarning,
  History,
  LayoutDashboard,
  LogIn,
  Plug,
  Plus,
  ScanLine,
  Scale,
  Store,
  X,
} from "lucide-react";
import { TilaraLogo } from "./TilaraLogo";
import { getDemoSession, type DemoSession } from "@/lib/demo-session";

interface MerchantListItem {
  id: string;
  slug: string;
  name: string;
  tier: "UMI" | "UKM_REGULER" | "PENDIDIKAN" | "SPBU";
}

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/cashier-check", label: "Cek Cepat Kasir", icon: ScanLine },
  { href: "/audit", label: "Audit Tutup Shift", icon: Scale },
  { href: "/disputes", label: "Pusat Sengketa", icon: FileWarning },
  { href: "/integrations", label: "Integrasi POS & QRIS", icon: Plug },
  { href: "/history", label: "Riwayat & Log", icon: History },
];

interface WorkspaceShellProps {
  title: string;
  subtitle?: string;
  merchantSlug: string;
  onMerchantChange?: (slug: string) => void;
  topAction?: React.ReactNode;
  children: React.ReactNode;
}

export function WorkspaceShell({
  title,
  subtitle,
  merchantSlug,
  onMerchantChange,
  topAction,
  children,
}: WorkspaceShellProps) {
  const pathname = usePathname();
  const [session, setSession] = useState<DemoSession | null>(null);
  const [merchants, setMerchants] = useState<MerchantListItem[]>([]);
  const [addingStore, setAddingStore] = useState(false);
  const [newStoreName, setNewStoreName] = useState("");
  const [newStoreTier, setNewStoreTier] = useState<"UKM_REGULER" | "UMI">("UKM_REGULER");
  const [savingStore, setSavingStore] = useState(false);

  useEffect(() => {
    setSession(getDemoSession());
    fetch("/api/merchants", { cache: "no-store" })
      .then((r) => r.json())
      .then((json) => {
        if (Array.isArray(json.merchants)) setMerchants(json.merchants);
      })
      .catch(() => {
        // Fallback handled gracefully
      });
  }, []);

  async function handleCreateStore(e: React.FormEvent) {
    e.preventDefault();
    if (!newStoreName.trim()) return;
    setSavingStore(true);
    try {
      const res = await fetch("/api/merchants", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newStoreName.trim(), tier: newStoreTier }),
      });
      const json = await res.json();
      if (res.ok && json.merchant) {
        setMerchants((prev) => [...prev, json.merchant]);
        onMerchantChange?.(json.merchant.slug);
        setNewStoreName("");
        setAddingStore(false);
      }
    } finally {
      setSavingStore(false);
    }
  }

  const activeMerchant =
    merchants.find((m) => m.slug === merchantSlug) ?? merchants[0] ?? null;

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#FCFCFA] text-[#0B1120]">
      {/* Left Rail (Mercury / Ramp warm stone 260px) */}
      <aside className="lg:w-[260px] shrink-0 bg-[#F4F4F2] border-b lg:border-b-0 lg:border-r border-[#0B1120]/8 flex flex-col">
        <div className="h-16 px-5 flex items-center justify-between border-b border-[#0B1120]/8">
          <Link href="/" className="flex items-center gap-2.5">
            <TilaraLogo size={26} />
            <div>
              <div className="text-base font-bold tracking-tight leading-none">TILARA QRIS</div>
              <div className="text-xs text-[#64748B] font-medium mt-0.5">
                Audit &amp; Shield UMKM
              </div>
            </div>
          </Link>
        </div>

        {/* Merchant Profile Switcher (Live from PostgreSQL) */}
        <div className="p-4 border-b border-[#0B1120]/8">
          <div className="flex items-center justify-between mb-2 px-1">
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              Profil Toko Aktif
            </label>
            {onMerchantChange && (
              <button
                type="button"
                onClick={() => setAddingStore((v) => !v)}
                className="text-[11px] font-semibold text-[#059669] hover:underline inline-flex items-center gap-0.5 cursor-pointer"
              >
                {addingStore ? <X className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                {addingStore ? "Batal" : "Tambah"}
              </button>
            )}
          </div>

          {addingStore ? (
            <form onSubmit={handleCreateStore} className="space-y-2 bg-white p-2.5 rounded-md border border-[#0B1120]/10">
              <input
                type="text"
                required
                value={newStoreName}
                onChange={(e) => setNewStoreName(e.target.value)}
                placeholder="Nama toko / cabang..."
                className="w-full px-2.5 py-1.5 text-xs rounded border border-[#0B1120]/15 focus:outline-none focus:border-[#059669]"
              />
              <div className="flex items-center gap-1.5">
                <select
                  value={newStoreTier}
                  onChange={(e) => setNewStoreTier(e.target.value as "UKM_REGULER" | "UMI")}
                  className="flex-1 px-2 py-1.5 text-xs rounded border border-[#0B1120]/15 bg-white"
                >
                  <option value="UKM_REGULER">UKM (0% &le; 100rb)</option>
                  <option value="UMI">UMi (0% &le; 500rb)</option>
                </select>
                <button
                  type="submit"
                  disabled={savingStore}
                  className="px-2.5 py-1.5 rounded bg-[#059669] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                >
                  {savingStore ? "..." : "Simpan"}
                </button>
              </div>
            </form>
          ) : (
            <>
              <div className="relative flex items-center bg-white border border-[#0B1120]/10 rounded-md px-3 py-2">
                <Store className="w-4 h-4 text-[#059669] mr-2 shrink-0" />
                <select
                  aria-label="Pilih Profil Toko"
                  value={activeMerchant?.slug ?? merchantSlug}
                  onChange={(e) => onMerchantChange?.(e.target.value)}
                  disabled={!onMerchantChange || merchants.length === 0}
                  className="w-full bg-transparent text-sm font-medium text-[#0B1120] focus:outline-none cursor-pointer disabled:cursor-default"
                >
                  {merchants.length === 0 ? (
                    <option value={merchantSlug}>Memuat toko...</option>
                  ) : (
                    merchants.map((m) => (
                      <option key={m.slug} value={m.slug}>
                        {m.name} ({m.tier === "UMI" ? "UMi" : "UKM"})
                      </option>
                    ))
                  )}
                </select>
              </div>
              <div className="mt-2 px-1 text-xs text-[#64748B]">
                Tarif BI:{" "}
                <span className="font-mono text-[#0B1120]">
                  {activeMerchant?.tier === "UMI"
                    ? "0% <= Rp500rb"
                    : "0% <= Rp100rb"}
                </span>
              </div>
            </>
          )}
        </div>

        {/* Primary Navigation */}
        <nav className="p-3 flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-visible flex-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-md text-sm font-medium whitespace-nowrap transition-colors ${
                  active
                    ? "bg-white text-[#0B1120] shadow-[0_1px_2px_rgba(11,17,32,0.06)] border border-[#0B1120]/8"
                    : "text-[#475569] hover:text-[#0B1120] hover:bg-black/[0.03]"
                }`}
              >
                <Icon
                  className={`w-[18px] h-[18px] shrink-0 ${
                    active ? "text-[#059669]" : "text-[#64748B]"
                  }`}
                />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden lg:block p-4 pb-6 border-t border-[#0B1120]/8 text-xs text-[#64748B] leading-relaxed space-y-1.5">
          <div className="font-semibold text-[#0B1120] truncate">
            {session ? session.ownerName : "Mode Demo Tanpa Login"}
          </div>
          <div className="truncate">
            {session ? session.email : "Tim makan kripik asik"}
          </div>
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[#059669] hover:underline pt-0.5"
          >
            <LogIn className="w-3.5 h-3.5" />
            {session ? "Ganti Akun / Login" : "Masuk / Daftar Akun"}
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="min-h-16 py-2.5 px-5 sm:px-8 bg-white/90 backdrop-blur border-b border-[#0B1120]/8 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-20">
          <div className="min-w-0 flex-1">
            <h1 className="text-base sm:text-lg font-semibold text-[#0B1120] truncate">{title}</h1>
            {subtitle && (
              <p className="text-xs text-[#64748B] truncate">{subtitle}</p>
            )}
          </div>
          {topAction && <div className="shrink-0 flex flex-wrap items-center gap-2">{topAction}</div>}
        </header>

        <main className="flex-1 p-6 sm:p-8 max-w-[1400px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
