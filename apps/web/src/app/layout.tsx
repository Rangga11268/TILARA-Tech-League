import type { Metadata } from "next";
import { Instrument_Serif, JetBrains_Mono, Pixelify_Sans, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

const pixelifySans = Pixelify_Sans({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-pixelify",
  display: "swap",
});

export const metadata: Metadata = {
  title: "TILARA QRIS | Penjaga 2 Lapis & Audit 3 Arah QRIS UMKM",
  description:
    "Agen AI penjaga arus kas QRIS 2 lapis untuk UMKM Indonesia: cek cepat struk di depan kasir, rekonsiliasi 3 arah POS–PJP–Bank, audit MDR BI 1 Okt 2026, dan surat sengketa PDF siap kirim.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${instrumentSerif.variable} ${plusJakartaSans.variable} ${jetBrainsMono.variable} ${pixelifySans.variable}`}
    >
      <body className="font-sans antialiased bg-[#FCFCFA] text-[#0B1120] selection:bg-[#059669]/20 selection:text-[#064E3B]">
        {children}
      </body>
    </html>
  );
}
