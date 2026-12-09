import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-geist-sans" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

export const metadata: Metadata = {
  title: "TILARA — Autonomous Web Accessibility Engineering Agent",
  description: "Inspeksi • Perbaikan • Bukti — Tech League GDGoC IPB 2026 by RiksaKarsa",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={`${inter.variable} ${mono.variable}`}>
      <body className="min-h-screen antialiased selection:bg-[#00D492]/25 selection:text-[#00D492]">
        {children}
      </body>
    </html>
  );
}
