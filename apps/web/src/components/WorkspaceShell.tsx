"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FileWarning,
  History,
  LayoutDashboard,
  ScanLine,
  Scale,
  Store,
} from "lucide-react";
import { TilaraLogo } from "./TilaraLogo";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/cashier-check", label: "Cek Cepat Kasir", icon: ScanLine },
  { href: "/audit", label: "Audit Tutup Shift", icon: Scale },
  { href: "/disputes", label: "Pusat Sengketa", icon: FileWarning },
  { href: "/history", label: "Riwayat & Log", icon: History },
];

export const DEMO_MERCHANTS = [
  { slug: "kedai-kopi-dramaga", name: "Kedai Kopi Dramaga", tier: "UKM_REGULER" },
  { slug: "warung-berkah-umi", name: "Warung Makan Berkah IPB", tier: "UMI" },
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
  const activeMerchant =
    DEMO_MERCHANTS.find((m) => m.slug === merchantSlug) ?? DEMO_MERCHANTS[0];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#FCFCFA] text-[#0B1120]">
      {/* Left Rail (Mercury / Ramp warm stone 232px) */}
      <aside className="lg:w-[236px] shrink-0 bg-[#F4F4F2] border-b lg:border-b-0 lg:border-r border-[#0B1120]/8 flex flex-col">
        <div className="h-14 px-4 flex items-center justify-between border-b border-[#0B1120]/8">
          <Link href="/" className="flex items-center gap-2.5">
            <TilaraLogo size={24} />
            <div>
              <div className="text-sm font-bold tracking-tight leading-none">TILARA QRIS</div>
              <div className="text-[10px] text-[#64748B] font-medium mt-0.5">
                Audit &amp; Shield UMKM
              </div>
            </div>
          </Link>
        </div>

        {/* Merchant Profile Switcher */}
        <div className="p-3 border-b border-[#0B1120]/8">
          <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#64748B] mb-1.5 px-1">
            Profil Toko Aktif
          </label>
          <div className="relative flex items-center bg-white border border-[#0B1120]/10 rounded-md px-2.5 py-1.5">
            <Store className="w-3.5 h-3.5 text-[#059669] mr-2 shrink-0" />
            <select
              aria-label="Pilih Profil Toko"
              value={activeMerchant.slug}
              onChange={(e) => onMerchantChange?.(e.target.value)}
              disabled={!onMerchantChange}
              className="w-full bg-transparent text-xs font-medium text-[#0B1120] focus:outline-none cursor-pointer disabled:cursor-default"
            >
              {DEMO_MERCHANTS.map((m) => (
                <option key={m.slug} value={m.slug}>
                  {m.name} ({m.tier === "UMI" ? "UMi" : "UKM"})
                </option>
              ))}
            </select>
          </div>
          <div className="mt-1.5 px-1 text-[11px] text-[#64748B]">
            Tarif BI:{" "}
            <span className="font-mono text-[#0B1120]">
              {activeMerchant.tier === "UMI"
                ? "0% <= Rp500rb"
                : "0% <= Rp100rb"}
            </span>
          </div>
        </div>

        {/* Primary Navigation */}
        <nav className="p-2.5 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible flex-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  active
                    ? "bg-white text-[#0B1120] shadow-[0_1px_2px_rgba(11,17,32,0.06)] border border-[#0B1120]/8"
                    : "text-[#475569] hover:text-[#0B1120] hover:bg-black/[0.03]"
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active ? "text-[#059669]" : "text-[#64748B]"
                  }`}
                />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden lg:block p-4 border-t border-[#0B1120]/8 text-[11px] text-[#64748B] leading-relaxed">
          <div className="font-semibold text-[#0B1120]">Tim makan kripik asik</div>
          <div>Supabase PG17 • Gemini 2.5</div>
          <div className="mt-1 text-[10px] font-mono text-[#059669]">
            Akses Demo Tanpa Login
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-14 px-6 bg-white/90 backdrop-blur border-b border-[#0B1120]/8 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="min-w-0">
            <h1 className="text-sm font-semibold text-[#0B1120] truncate">{title}</h1>
            {subtitle && (
              <p className="text-[11px] text-[#64748B] truncate">{subtitle}</p>
            )}
          </div>
          {topAction && <div className="shrink-0 flex items-center gap-2">{topAction}</div>}
        </header>

        <main className="flex-1 p-5 sm:p-6 max-w-[1360px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
