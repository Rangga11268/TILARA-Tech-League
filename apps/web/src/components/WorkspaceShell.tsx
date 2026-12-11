"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  FileText,
  FileWarning,
  HelpCircle,
  History,
  LayoutDashboard,
  Menu,
  Plug,
  Plus,
  ScanLine,
  Scale,
  Settings,
  Store,
  X,
} from "lucide-react";
import { TilaraLogo } from "./TilaraLogo";

interface MerchantListItem {
  id: string;
  slug: string;
  name: string;
  tier: "UMI" | "UKM_REGULER" | "PENDIDIKAN" | "SPBU";
}

const NAV_GROUPS = [
  {
    label: "Operasional",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { href: "/cashier-check", label: "Cek Cepat Kasir", icon: ScanLine },
      { href: "/audit", label: "Audit Tutup Shift", icon: Scale },
      { href: "/disputes", label: "Pusat Sengketa", icon: FileWarning },
    ],
  },
  {
    label: "Koneksi & Pengaturan",
    items: [
      { href: "/reports", label: "Laporan & Ekspor", icon: FileText },
      { href: "/integrations", label: "Integrasi POS & QRIS", icon: Plug },
      { href: "/history", label: "Riwayat & Log", icon: History },
      { href: "/settings", label: "Pengaturan & Profil", icon: Settings },
    ],
  },
];

interface WorkspaceShellProps {
  title: string;
  subtitle?: string;
  merchantSlug: string;
  onMerchantChange?: (slug: string) => void;
  topAction?: React.ReactNode;
  children: React.ReactNode;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "TQ";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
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
  const [authUser, setAuthUser] = useState<{ ownerName: string; email: string } | null>(null);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [merchants, setMerchants] = useState<MerchantListItem[]>([]);
  const [addingStore, setAddingStore] = useState(false);
  const [newStoreName, setNewStoreName] = useState("");
  const [newStoreTier, setNewStoreTier] = useState<"UKM_REGULER" | "UMI">("UKM_REGULER");
  const [savingStore, setSavingStore] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [guideModalOpen, setGuideModalOpen] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((json) => {
        if (json.authenticated && json.user) {
          setAuthUser({ ownerName: json.user.ownerName, email: json.user.email });
          setIsDemoMode(false);
        } else {
          setAuthUser(null);
          setIsDemoMode(Boolean(json.isDemo));
        }
      })
      .catch(() => {});

    fetch("/api/merchants", { cache: "no-store" })
      .then((r) => r.json())
      .then((json) => {
        if (Array.isArray(json.merchants)) {
          const list = json.merchants as MerchantListItem[];
          setMerchants(list);
          if (list.length > 0 && onMerchantChange) {
            let savedSlug: string | null = null;
            try {
              savedSlug = window.sessionStorage.getItem("tilara_active_merchant");
            } catch {
              // ignore
            }
            const preferred =
              list.find((m) => m.slug === savedSlug) ??
              list.find((m) => m.slug === merchantSlug) ??
              list[0];
            if (preferred && preferred.slug !== merchantSlug) {
              onMerchantChange(preferred.slug);
            }
          }
        }
      })
      .catch(() => {});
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

  const ownerName = authUser ? authUser.ownerName : isDemoMode ? "Mode Demo" : "Akun Toko";
  const ownerSub = authUser ? authUser.email : "Sandbox Evaluasi";

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#FCFCFA] text-[#0B1120]">
      {/* Sticky Left Rail (Mercury / Linear 264px) */}
      <aside className="lg:w-[264px] shrink-0 bg-[#F4F4F2] border-b lg:border-b-0 lg:border-r border-[#0B1120]/10 flex flex-col lg:sticky lg:top-0 lg:h-screen">
        {/* Brand Row */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-[#0B1120]/8">
          <Link href="/" className="flex items-center gap-2.5 group">
            <TilaraLogo size={26} />
            <div>
              <div className="text-sm font-bold tracking-tight leading-none text-[#0B1120]">
                TILARA <span className="text-[#059669] font-semibold">QRIS</span>
              </div>
              <div className="text-[11px] text-[#64748B] font-medium mt-0.5">
                Workspace UMKM
              </div>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setMobileNavOpen((v) => !v)}
            aria-label={mobileNavOpen ? "Tutup menu" : "Buka menu"}
            className="lg:hidden min-h-[40px] min-w-[40px] rounded-md border border-[#0B1120]/12 bg-white inline-flex items-center justify-center text-[#0B1120] cursor-pointer"
          >
            {mobileNavOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>

        {/* Store Switcher Card */}
        <div className="p-3.5">
          <div className="rounded-xl bg-white border border-[#0B1120]/10 p-3 shadow-[0_1px_2px_rgba(11,17,32,0.04)] space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-[#64748B]">Toko aktif</span>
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
              <form onSubmit={handleCreateStore} className="space-y-2">
                <input
                  type="text"
                  required
                  value={newStoreName}
                  onChange={(e) => setNewStoreName(e.target.value)}
                  placeholder="Nama toko / cabang..."
                  className="w-full px-2.5 py-1.5 text-xs rounded-md border border-[#0B1120]/15 focus:outline-none focus:border-[#059669]"
                />
                <div className="flex items-center gap-1.5">
                  <select
                    value={newStoreTier}
                    onChange={(e) => setNewStoreTier(e.target.value as "UKM_REGULER" | "UMI")}
                    className="flex-1 px-2 py-1.5 text-xs rounded-md border border-[#0B1120]/15 bg-white"
                  >
                    <option value="UKM_REGULER">UKM (0% &le; 100rb)</option>
                    <option value="UMI">UMi (0% &le; 500rb)</option>
                  </select>
                  <button
                    type="submit"
                    disabled={savingStore}
                    className="px-2.5 py-1.5 rounded-md bg-[#059669] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                  >
                    {savingStore ? "..." : "Simpan"}
                  </button>
                </div>
              </form>
            ) : (
              <>
                <div className="relative flex items-center bg-[#FCFCFA] border border-[#0B1120]/10 rounded-lg px-2.5 py-2">
                  <Store className="w-4 h-4 text-[#059669] mr-2 shrink-0" />
                  <select
                    aria-label="Pilih Profil Toko"
                    value={activeMerchant?.slug ?? merchantSlug}
                    onChange={(e) => {
                      const nextSlug = e.target.value;
                      try {
                        window.sessionStorage.setItem("tilara_active_merchant", nextSlug);
                      } catch {
                        // ignore
                      }
                      onMerchantChange?.(nextSlug);
                    }}
                    disabled={!onMerchantChange || merchants.length === 0}
                    className="w-full bg-transparent text-xs sm:text-sm font-semibold text-[#0B1120] focus:outline-none cursor-pointer disabled:cursor-default truncate"
                  >
                    {merchants.length === 0 ? (
                      <option value={merchantSlug}>Memuat toko...</option>
                    ) : (
                      merchants.map((m) => (
                        <option key={m.slug} value={m.slug}>
                          {m.name}
                        </option>
                      ))
                    )}
                  </select>
                </div>

                <div className="flex items-center gap-2 text-[11px] text-[#475569]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#059669] shrink-0" />
                  <span className="truncate">
                    {activeMerchant?.tier === "UMI"
                      ? "UMi · MDR 0% <= Rp500rb"
                      : "UKM · MDR 0% <= Rp100rb"}
                  </span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Grouped Navigation */}
        <nav
          className={`${
            mobileNavOpen ? "flex" : "hidden lg:flex"
          } flex-col flex-1 px-3.5 pb-4 space-y-5 overflow-y-auto`}
        >
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="space-y-1">
              <div className="px-2.5 pb-1 text-[11px] font-medium text-[#64748B]">
                {group.label}
              </div>
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileNavOpen(false)}
                    className={`relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                      active
                        ? "bg-white text-[#0B1120] font-semibold shadow-[0_1px_2px_rgba(11,17,32,0.06)] border border-[#0B1120]/10"
                        : "text-[#475569] font-medium hover:text-[#0B1120] hover:bg-white/60"
                    }`}
                  >
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-2 bottom-2 w-0.5 rounded-r bg-[#059669]"
                      />
                    )}
                    <Icon
                      className={`w-[18px] h-[18px] shrink-0 ${
                        active ? "text-[#059669]" : "text-[#64748B]"
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Bottom Profile Card */}
        <div className="hidden lg:block p-3.5 pt-2">
          <Link
            href="/settings"
            className="flex items-center justify-between gap-2.5 p-2.5 rounded-xl bg-white border border-[#0B1120]/10 hover:border-[#0B1120]/20 transition-colors group"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-[#0B1120] text-white text-xs font-semibold flex items-center justify-center shrink-0">
                {getInitials(ownerName)}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#0B1120] truncate">
                  {ownerName}
                </div>
                <div className="text-[11px] text-[#64748B] truncate">{ownerSub}</div>
              </div>
            </div>
            <Settings className="w-4 h-4 text-[#64748B] group-hover:text-[#059669] shrink-0" />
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
          <div className="shrink-0 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setGuideModalOpen(true)}
              className="min-h-[40px] h-10 px-3 rounded-md border border-[#0B1120]/12 bg-white hover:bg-[#F4F4F2] text-sm font-medium text-[#475569] hover:text-[#0B1120] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <HelpCircle className="w-4 h-4 text-[#059669]" />
              <span className="hidden sm:inline">Panduan</span>
            </button>
            {topAction}
          </div>
        </header>

        {guideModalOpen && (
          <div className="fixed inset-0 z-50 bg-[#0B1120]/40 flex items-center justify-center p-4">
            <div className="bg-white border border-[#0B1120]/10 rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-xl">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-[#0B1120]">
                    Panduan Penggunaan TILARA QRIS
                  </h2>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    Alur 4 langkah untuk menjaga transaksi QRIS toko Anda
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setGuideModalOpen(false)}
                  aria-label="Tutup panduan"
                  className="p-1.5 rounded-md text-[#64748B] hover:text-[#0B1120] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-sm">
                {[
                  {
                    title: "1. Siapkan atau Sambungkan Data",
                    desc: "Kirim transaksi via Webhook POS/PJP di menu Integrasi, atau gunakan CSV saat tutup shift.",
                    href: "/integrations",
                  },
                  {
                    title: "2. Cek Struk di Depan Kasir (Lapis 1)",
                    desc: "Unggah foto bukti bayar HP pembeli untuk cek RRN ke ledger PJP sebelum barang diserahkan.",
                    href: "/cashier-check",
                  },
                  {
                    title: "3. Jalankan Audit 3 Arah (Lapis 2)",
                    desc: "Cocokkan CSV POS, Multi-PJP, dan Mutasi Bank sesuai tarif MDR BI 2026 lalu klik Setujui.",
                    href: "/audit",
                  },
                  {
                    title: "4. Unduh Laporan & Surat Komplain",
                    desc: "Ambil PDF Laporan Shift atau Surat Sengketa RRN siap kirim ke CS PJP lewat WhatsApp/Email.",
                    href: "/reports",
                  },
                ].map((step) => (
                  <Link
                    key={step.title}
                    href={step.href}
                    onClick={() => setGuideModalOpen(false)}
                    className="block p-3.5 rounded-lg border border-[#0B1120]/10 bg-[#FCFCFA] hover:bg-[#F4F4F2] transition"
                  >
                    <div className="font-semibold text-[#0B1120]">{step.title}</div>
                    <p className="text-xs text-[#64748B] mt-1 leading-relaxed">{step.desc}</p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}

        <main className="flex-1 p-5 sm:p-8 max-w-[1400px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
