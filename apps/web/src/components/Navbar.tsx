"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export function Navbar({ active = "home" }: { active?: "home" | "history" | "demo" }) {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    const saved = (localStorage.getItem("tilara-theme") as "light" | "dark") || "light";
    setTheme(saved);
    document.documentElement.setAttribute("data-theme", saved);
  }, []);

  function toggleTheme() {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    localStorage.setItem("tilara-theme", next);
    document.documentElement.setAttribute("data-theme", next);
  }

  return (
    <header className="sticky top-4 z-40 px-4 pointer-events-none">
      <nav
        aria-label="Navigasi Utama"
        style={{ boxShadow: "var(--shadow-card)" }}
        className="pointer-events-auto max-w-3xl mx-auto px-3 h-12 rounded-full bg-[var(--layer-01)] border border-[var(--border-rim)] flex items-center justify-between gap-4"
      >
        <Link href="/" className="flex items-center gap-2 pl-1.5">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" className="w-5 h-5" aria-hidden="true">
            <path fill="currentColor" d="M24 52 H120 L92 84 H44 C32 84 24 74 24 62 Z" />
            <path fill="currentColor" d="M68 100 H108 V208 L68 168 Z" />
            <path fill="#035220" d="M120 116 L152 84 V180 L120 212 Z" />
            <path fill="#10B981" d="M120 116 L184 52 H232 C232 68 222 84 204 84 H152 V136 L120 168 Z" />
          </svg>
          <span className="font-semibold tracking-tight text-sm text-[var(--fg-default)]">TILARA</span>
        </Link>

        <div className="flex items-center gap-1 text-xs">
          <Link
            href="/"
            className={`px-3 py-1.5 rounded-full transition ${
              active === "home" ? "bg-[var(--layer-02)] text-[var(--fg-default)] font-medium" : "text-[var(--fg-muted)] hover:text-[var(--fg-default)]"
            }`}
          >
            Audit
          </Link>
          <Link
            href="/history"
            className={`px-3 py-1.5 rounded-full transition ${
              active === "history" ? "bg-[var(--layer-02)] text-[var(--fg-default)] font-medium" : "text-[var(--fg-muted)] hover:text-[var(--fg-default)]"
            }`}
          >
            History
          </Link>
          <Link
            href="/demo-store"
            className={`px-3 py-1.5 rounded-full transition ${
              active === "demo" ? "bg-[var(--layer-02)] text-[var(--fg-default)] font-medium" : "text-[var(--fg-muted)] hover:text-[var(--fg-default)]"
            }`}
          >
            Demo Store
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "light" ? "Aktifkan Dark Mode" : "Aktifkan Light Mode"}
            className="ml-1 h-7 px-3 rounded-full border border-[var(--border-hairline)] bg-[var(--layer-02)] text-[var(--fg-muted)] hover:text-[var(--fg-default)] text-[11px] font-medium cursor-pointer transition"
          >
            {theme === "light" ? "Dark" : "Light"}
          </button>
        </div>
      </nav>
    </header>
  );
}
