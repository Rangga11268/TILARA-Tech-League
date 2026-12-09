"use client";

import { useState } from "react";
import { Navbar } from "@/components/Navbar";

export default function DemoStorePage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [cartCount, setCartCount] = useState(1);

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <Navbar active="demo" />

      <main className="max-w-4xl mx-auto w-full px-5 py-10 space-y-8">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div>
            <span className="text-[11px] uppercase tracking-wider text-amber-400 font-bold">
              Target Demo Sintetis (3 Jebakan WCAG)
            </span>
            <h1 className="text-2xl font-bold">BatikNusa Store</h1>
          </div>

          {/* JEBAKAN #2: Non-semantic <div onClick> tanpa aria-label */}
          <div
            id="cart-trigger"
            onClick={() => setCartCount((c) => c + 1)}
            className="bg-slate-800 px-4 py-2 rounded-lg cursor-pointer border border-white/10 text-sm"
          >
            🛒 ({cartCount})
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center bg-slate-900 border border-white/10 rounded-2xl p-6">
          {/* JEBAKAN #3: alt text tidak bermakna */}
          <div className="bg-slate-800 rounded-xl p-6 text-center">
            <img
              src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='200'%3E%3Crect width='320' height='200' fill='%231e293b'/%3E%3Ctext x='50%25' y='50%25' fill='%23fbbf24' font-family='sans-serif' font-size='16' dominant-baseline='middle' text-anchor='middle'%3EBatik Tulis Mega Mendung%3C/text%3E%3C/svg%3E"
              alt="DSC001.jpg"
              className="w-full rounded-lg"
            />
          </div>

          <div className="space-y-4">
            <h2 className="text-xl font-bold">Kemeja Batik Tulis Mega Mendung</h2>
            <p className="text-sm text-slate-400">
              Katun primisima halus, pewarnaan alami khas Cirebon. Cocok untuk acara formal maupun kasual.
            </p>
            <div className="text-lg font-bold text-[#00D492]">Rp 285.000</div>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="bg-[#059669] text-white text-sm font-semibold px-4 py-2.5 rounded-lg cursor-pointer"
            >
              Lihat Promo Akhir Tahun
            </button>
          </div>
        </div>

        {/* JEBAKAN #1: Modal tanpa role="dialog", tanpa handler Escape (Keyboard Trap) */}
        {modalOpen && (
          <div id="promo-modal" className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
            <div className="bg-slate-900 border border-white/15 rounded-2xl p-6 max-w-md w-full space-y-4">
              <h3 className="text-lg font-bold">Promo Akhir Tahun 20%</h3>
              <p className="text-sm text-slate-300">
                Gunakan kode <strong>BATIK20</strong> saat checkout. (Jebakan: tombol Escape tidak menutup modal ini).
              </p>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="bg-slate-700 text-white text-xs font-semibold px-4 py-2 rounded-lg cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
