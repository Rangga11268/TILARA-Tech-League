"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ShieldX,
  Upload,
  X,
} from "lucide-react";
import type { CashierCheckRecord } from "../../../../../packages/shared/src";
import { WorkspaceShell } from "@/components/WorkspaceShell";

const formatRp = (n: number | null) =>
  n === null ? "-" : "Rp " + Math.round(n).toLocaleString("id-ID");

const VERDICT_LABEL: Record<string, string> = {
  VALID_MATCHED: "Cocok & Lunas",
  FAKE_RECEIPT_NO_RRN: "RRN Tidak Ditemukan",
  AMOUNT_MISMATCH: "Nominal Tidak Cocok",
  UNREADABLE_IMAGE: "Foto Tidak Terbaca",
};

export default function CashierCheckPage() {
  const [merchantSlug, setMerchantSlug] = useState("kedai-kopi-dramaga");
  const [cashierOptions, setCashierOptions] = useState<string[]>([]);
  const [cashierName, setCashierName] = useState("Kasir Utama");
  const [customCashierMode, setCustomCashierMode] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [checkedPreviewUrl, setCheckedPreviewUrl] = useState<string | null>(null);
  const [rrnManual, setRrnManual] = useState("");
  const [amountManual, setAmountManual] = useState("");
  const [pjpManual, setPjpManual] = useState("GoPay");

  const [checking, setChecking] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStage, setUploadStage] = useState("");
  const [latestResult, setLatestResult] = useState<CashierCheckRecord | null>(null);
  const [history, setHistory] = useState<CashierCheckRecord[]>([]);
  const [historyFilter, setHistoryFilter] = useState<"ALL" | "VALID" | "FLAGGED">("ALL");
  const [error, setError] = useState<string | null>(null);

  const loadHistory = useCallback(async (slug: string) => {
    try {
      const res = await fetch(`/api/cashier-check?merchant=${encodeURIComponent(slug)}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (res.ok) {
        setHistory(json.checks ?? []);
        const dbCashiers = Array.isArray(json.cashiers) ? (json.cashiers as string[]) : [];
        setCashierOptions(dbCashiers);
        if (dbCashiers.length > 0 && !customCashierMode) {
          setCashierName((prev) => (dbCashiers.includes(prev) ? prev : dbCashiers[0]));
        }
      }
    } catch {
      // ignore transient
    }
  }, []);

  useEffect(() => {
    loadHistory(merchantSlug);
  }, [merchantSlug, loadHistory]);

  function handleFileChange(file: File | null) {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (!file) {
      setSelectedFile(null);
      setPreviewUrl(null);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Ukuran foto maksimal 5 MB.");
      setSelectedFile(null);
      setPreviewUrl(null);
      return;
    }
    setError(null);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function handleSubmitForm(e: React.FormEvent) {
    e.preventDefault();
    setChecking(true);
    setUploadProgress(25);
    setUploadStage(
      selectedFile
        ? "Mengunggah foto bukti bayar..."
        : "Mengirim data RRN ke server..."
    );
    setError(null);

    const t1 = setTimeout(() => {
      setUploadProgress(65);
      setUploadStage(
        selectedFile
          ? "Membaca RRN & nominal via Gemini Vision..."
          : "Mencocokkan RRN ke ledger PJP..."
      );
    }, 350);

    try {
      let res: Response;
      if (selectedFile) {
        const form = new FormData();
        form.append("merchant", merchantSlug);
        form.append("cashierName", cashierName);
        form.append("receipt", selectedFile);
        res = await fetch("/api/cashier-check", { method: "POST", body: form });
      } else {
        setCheckedPreviewUrl(null);
        res = await fetch("/api/cashier-check", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            merchant: merchantSlug,
            cashierName,
            rrn: rrnManual.trim() || null,
            amountIdr: amountManual ? Number(amountManual) : null,
            pjp: pjpManual,
          }),
        });
      }

      setUploadProgress(90);
      setUploadStage("Memverifikasi ke PostgreSQL...");
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Gagal memverifikasi struk");
      setLatestResult(json.check);
      if (selectedFile && previewUrl) {
        setCheckedPreviewUrl(previewUrl);
      }
      setUploadProgress(100);
      await loadHistory(merchantSlug);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      clearTimeout(t1);
      setChecking(false);
    }
  }

  async function runQuickPreset(preset: {
    rrn: string | null;
    amountIdr: number;
    pjp: string;
    warnings?: string[];
  }) {
    setChecking(true);
    setError(null);
    try {
      const res = await fetch("/api/cashier-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          merchant: merchantSlug,
          cashierName,
          rrn: preset.rrn,
          amountIdr: preset.amountIdr,
          pjp: preset.pjp,
          visualWarnings: preset.warnings ?? [],
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Gagal menjalankan tes");
      setLatestResult(json.check);
      await loadHistory(merchantSlug);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setChecking(false);
    }
  }

  const validCount = history.filter((c) => c.verdict === "VALID_MATCHED").length;
  const flaggedCount = history.length - validCount;
  const filteredHistory = history.filter((c) => {
    if (historyFilter === "VALID") return c.verdict === "VALID_MATCHED";
    if (historyFilter === "FLAGGED") return c.verdict !== "VALID_MATCHED";
    return true;
  });

  return (
    <WorkspaceShell
      title="Lapis 1: Cek Cepat Struk di Depan Kasir"
      subtitle="Verifikasi foto bukti bayar HP pembeli terhadap ledger PJP asli sebelum barang diserahkan"
      merchantSlug={merchantSlug}
      onMerchantChange={setMerchantSlug}
    >
      <div className="space-y-6">
        {/* 3-Card Summary Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-[#0B1120]/10 rounded-xl p-5">
            <div className="text-sm text-[#64748B]">Total Pengecekan Kasir</div>
            <div className="text-2xl sm:text-[28px] font-semibold font-mono tabular-nums mt-2 text-[#0B1120]">
              {history.length} Struk
            </div>
            <div className="text-xs text-[#64748B] mt-2">Tercatat di ledger Lapis 1</div>
          </div>
          <div className="bg-white border border-[#0B1120]/10 rounded-xl p-5">
            <div className="text-sm text-[#64748B]">Cocok &amp; Lunas</div>
            <div className="text-2xl sm:text-[28px] font-semibold font-mono tabular-nums mt-2 text-[#0B1120]">
              {validCount} Struk
            </div>
            <div className="text-xs text-[#64748B] mt-2">RRN terverifikasi di PJP</div>
          </div>
          <div className="bg-white border border-[#0B1120]/10 rounded-xl p-5">
            <div className="text-sm text-[#64748B]">Dicurigai / Tidak Cocok</div>
            <div className="text-2xl sm:text-[28px] font-semibold font-mono tabular-nums mt-2 text-[#0B1120]">
              {flaggedCount} Kasus
            </div>
            <div className="text-xs text-[#64748B] mt-2">Indikasi struk palsu / quishing</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT 5 cols: Upload Photo / Manual RRN + Quick Scenarios */}
          <section className="lg:col-span-5 bg-white border border-[#0B1120]/10 rounded-xl p-6 space-y-5">
          <div>
            <h2 className="text-sm font-semibold">Unggah Foto Bukti Bayar atau Cek RRN</h2>
            <p className="text-xs text-[#64748B] mt-0.5 leading-relaxed">
              Gemini Vision membaca kode RRN &amp; nominal dari foto HP pembeli, lalu
              mencocokkannya langsung ke tabel <code>pjp_settlements</code> di Supabase.
            </p>
          </div>

          <form onSubmit={handleSubmitForm} className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-medium text-[#334155]">
                  Meja / Nama Kasir Aktif (dari PostgreSQL)
                </label>
                <button
                  type="button"
                  onClick={() => setCustomCashierMode((v) => !v)}
                  className="text-[11px] font-semibold text-[#059669] hover:underline cursor-pointer"
                >
                  {customCashierMode ? "Pilih dari daftar" : "+ Ketik nama kasir"}
                </button>
              </div>
              {customCashierMode || cashierOptions.length === 0 ? (
                <input
                  type="text"
                  required
                  value={cashierName}
                  onChange={(e) => setCashierName(e.target.value)}
                  placeholder="Misal: Budi (Kasir Shift Pagi)"
                  className="w-full h-9 px-3 rounded-md border border-[#0B1120]/15 bg-white text-xs focus:outline-none focus:border-[#059669]"
                />
              ) : (
                <select
                  value={cashierName}
                  onChange={(e) => setCashierName(e.target.value)}
                  className="w-full h-9 px-3 rounded-md border border-[#0B1120]/15 bg-white text-xs"
                >
                  {cashierOptions.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Real Image Dropzone with Live Preview */}
            <div>
              <label className="block text-xs font-medium text-[#334155] mb-1">
                Foto / Screenshot Bukti Bayar (JPG/PNG/WebP, maks. 5 MB)
              </label>
              {previewUrl && selectedFile ? (
                <div className="rounded-lg border border-[#059669]/40 bg-[#FCFCFA] p-3 space-y-2.5">
                  <div className="relative flex justify-center bg-white rounded-md border border-[#0B1120]/10 p-2">
                    <img
                      src={previewUrl}
                      alt="Preview bukti bayar QRIS"
                      className="max-h-56 w-auto rounded object-contain"
                    />
                    <button
                      type="button"
                      onClick={() => handleFileChange(null)}
                      aria-label="Hapus foto struk"
                      className="absolute top-2 right-2 w-7 h-7 rounded-md bg-[#0B1120]/80 hover:bg-[#0B1120] text-white inline-flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between text-xs text-[#475569] px-1">
                    <span className="inline-flex items-center gap-1.5 truncate font-medium text-[#0B1120]">
                      <span className="w-2 h-2 rounded-full bg-[#059669] shrink-0" />
                      {selectedFile.name}
                    </span>
                    <span className="font-mono shrink-0 ml-2">
                      {(selectedFile.size / 1024).toFixed(0)} KB · Siap
                    </span>
                  </div>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center border border-dashed border-[#0B1120]/20 hover:border-[#059669] rounded-lg p-5 bg-[#FCFCFA] cursor-pointer transition-colors">
                  <Upload className="w-5 h-5 text-[#059669] mb-2" />
                  <span className="text-xs font-medium text-[#0B1120]">
                    Pilih foto layar HP pembeli
                  </span>
                  <span className="text-[11px] text-[#64748B] mt-0.5">
                    Preview tampil langsung &amp; diekstrak oleh Gemini Vision
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
                  />
                </label>
              )}
            </div>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-[#0B1120]/8" />
              <span className="mx-3 text-[10px] font-mono uppercase text-[#64748B]">
                atau ketik RRN manual
              </span>
              <div className="flex-grow border-t border-[#0B1120]/8" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-[#334155] mb-1">
                  Kode RRN / Referensi
                </label>
                <input
                  type="text"
                  placeholder="RRN261210882512"
                  value={rrnManual}
                  onChange={(e) => setRrnManual(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-md border border-[#0B1120]/15 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#334155] mb-1">
                  Nominal di Struk (Rp)
                </label>
                <input
                  type="number"
                  placeholder="65000"
                  value={amountManual}
                  onChange={(e) => setAmountManual(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-md border border-[#0B1120]/15 text-xs font-mono tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#334155] mb-1">
                Aplikasi PJP
              </label>
              <select
                value={pjpManual}
                onChange={(e) => setPjpManual(e.target.value)}
                className="w-full h-9 px-2.5 rounded-md border border-[#0B1120]/15 bg-white text-xs"
              >
                <option value="GoPay">GoPay</option>
                <option value="BCA">BCA</option>
                <option value="DANA">DANA</option>
                <option value="ShopeePay">ShopeePay</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={checking}
              className="w-full h-10 rounded-md bg-[#0B1120] hover:bg-[#1E293B] text-white text-xs font-semibold transition cursor-pointer disabled:opacity-60"
            >
              {checking ? "Memverifikasi ke Ledger PJP..." : "Verifikasi Bukti Bayar Sekarang"}
            </button>

            {checking && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-[#475569]">
                  <span>{uploadStage}</span>
                  <span className="font-mono font-semibold">{uploadProgress}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-[#F1F5F9] overflow-hidden">
                  <div
                    className="h-full bg-[#059669] transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}
          </form>

          {/* 3 Quick Test Presets */}
          <div className="pt-4 border-t border-[#0B1120]/8 space-y-2">
            <div className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wider">
              Uji Cepat Skenario (Klik 3&times; Palsu untuk Picu Alarm Quishing)
            </div>
            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                disabled={checking}
                onClick={() =>
                  runQuickPreset({
                    rrn: "RRN261210882512",
                    amountIdr: 65000,
                    pjp: "GoPay",
                  })
                }
                className="h-9 px-3 rounded-md border border-[#0B1120]/12 bg-[#FCFCFA] hover:bg-[#F4F4F2] text-[#0B1120] text-xs font-medium text-left cursor-pointer"
              >
                1. Tes Struk Valid (GoPay Rp 65.000 • RRN261210882512)
              </button>
              <button
                type="button"
                disabled={checking}
                onClick={() =>
                  runQuickPreset({
                    rrn: "RRN99999FAKE882",
                    amountIdr: 125000,
                    pjp: "DANA",
                    warnings: ["Font nominal tidak seragam dengan jam transaksi"],
                  })
                }
                className="h-9 px-3 rounded-md border border-[#0B1120]/12 bg-[#FCFCFA] hover:bg-[#F4F4F2] text-[#0B1120] text-xs font-medium text-left cursor-pointer"
              >
                2. Tes Struk Editan AI (DANA Rp 125.000 • RRN Palsu)
              </button>
              <button
                type="button"
                disabled={checking}
                onClick={() =>
                  runQuickPreset({
                    rrn: "RRN261210882512",
                    amountIdr: 165000,
                    pjp: "GoPay",
                    warnings: ["Nominal Rp 165.000 tidak cocok dengan settlement asli Rp 65.000"],
                  })
                }
                className="h-9 px-3 rounded-md border border-[#0B1120]/12 bg-[#FCFCFA] hover:bg-[#F4F4F2] text-[#0B1120] text-xs font-medium text-left cursor-pointer"
              >
                3. Tes Nominal Diubah (RRN Asli Rp 65rb diedit jadi Rp 165rb)
              </button>
            </div>
          </div>
        </section>

        {/* RIGHT 7 cols: Instant Verdict + Quishing Monitor + History */}
        <section className="lg:col-span-7 space-y-5">
          {error && (
            <div className="p-4 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
              {error}
            </div>
          )}

          {/* Instant Verdict Card */}
          {latestResult ? (
            <div
              className={`rounded-xl border-2 p-6 space-y-4 ${
                latestResult.verdict === "VALID_MATCHED"
                  ? "bg-[#ECFDF5] border-[#059669]"
                  : "bg-[#FEF2F2] border-[#B91C1C]"
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  {latestResult.verdict === "VALID_MATCHED" ? (
                    <CheckCircle2 className="w-7 h-7 text-[#059669] shrink-0" />
                  ) : (
                    <ShieldX className="w-7 h-7 text-[#B91C1C] shrink-0" />
                  )}
                  <div>
                    <div
                      className={`text-base font-bold ${
                        latestResult.verdict === "VALID_MATCHED"
                          ? "text-[#065F46]"
                          : "text-[#991B1B]"
                      }`}
                    >
                      {latestResult.verdict === "VALID_MATCHED"
                        ? "TERVERIFIKASI ASLI: SERAHKAN BARANG"
                        : "TAHAN BARANG: BUKTI BAYAR TIDAK VALID"}
                    </div>
                    <div className="text-xs font-mono text-[#475569] mt-0.5">
                      Status: {VERDICT_LABEL[latestResult.verdict] ?? latestResult.verdict} • Meja: {latestResult.cashier_name}
                    </div>
                  </div>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-[#1E293B]">
                {latestResult.explanation}
              </p>

              {checkedPreviewUrl && (
                <div className="bg-white/90 rounded-lg p-2.5 border border-black/10 flex items-center gap-3">
                  <img
                    src={checkedPreviewUrl}
                    alt="Bukti bayar yang diperiksa"
                    className="w-16 h-16 rounded object-cover border border-black/10 shrink-0"
                  />
                  <div className="text-xs text-[#475569]">
                    <div className="font-semibold text-[#0B1120]">Foto Struk yang Diperiksa</div>
                    <div>Hasil ekstraksi Gemini Vision dibandingkan langsung ke ledger PJP.</div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white/90 rounded-lg p-3.5 border border-black/5 text-xs">
                <div className="sm:col-span-2 min-w-0 pb-2 border-b border-black/5">
                  <div className="text-[11px] text-[#64748B]">RRN / ID Transaksi Terbaca</div>
                  <div className="font-mono font-semibold mt-0.5 break-all text-[#0B1120]">
                    {latestResult.extracted_rrn ?? "TIDAK ADA"}
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] text-[#64748B]">Nominal di Struk</div>
                  <div className="font-mono font-semibold tabular-nums mt-0.5 text-sm text-[#0B1120]">
                    {formatRp(latestResult.extracted_amount_idr)}
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] text-[#64748B]">Masuk di Ledger PJP</div>
                  <div className="font-mono font-semibold tabular-nums mt-0.5 text-sm text-[#0B1120]">
                    {formatRp(latestResult.matched_pjp_amount_idr)}
                  </div>
                </div>
              </div>

              {latestResult.quishing_alert && (
                <div className="p-3.5 rounded-lg bg-[#991B1B] text-white flex items-start gap-2.5 text-xs">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <strong>ALARM QUISHING AKTIF ({latestResult.consecutive_unmatched}x gagal beruntun):</strong>{" "}
                    Segera cek fisik stiker QRIS di meja {latestResult.cashier_name}! Ada indikasi stiker ditimpa rekening penipu.
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white border border-[#0B1120]/8 rounded-xl p-8 text-center text-xs text-[#64748B]">
              Unggah foto bukti bayar atau klik salah satu tombol <strong>Uji Cepat Skenario</strong> di kiri untuk melihat verifikasi real-time 2 detik ke ledger Supabase.
            </div>
          )}

          {/* Recent Cashier Checks Table */}
          <div className="bg-white border border-[#0B1120]/10 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#0B1120]/8 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 className="text-base font-semibold">Riwayat Pengecekan Kasir</h3>
              <div className="flex items-center gap-1.5">
                {(
                  [
                    ["ALL", "Semua"],
                    ["VALID", "Cocok"],
                    ["FLAGGED", "Bermasalah"],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setHistoryFilter(key)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition cursor-pointer ${
                      historyFilter === key
                        ? "bg-[#0B1120] text-white"
                        : "bg-[#F4F4F2] text-[#475569] hover:text-[#0B1120]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            {filteredHistory.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#FCFCFA] text-[#64748B] border-b border-[#0B1120]/8 text-xs uppercase tracking-wider">
                    <tr>
                      <th className="px-5 py-3 font-medium">Kasir</th>
                      <th className="px-5 py-3 font-medium">RRN &amp; PJP</th>
                      <th className="px-5 py-3 font-medium text-right">Nominal</th>
                      <th className="px-5 py-3 font-medium">Hasil</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#0B1120]/8">
                    {filteredHistory.slice(0, 10).map((c) => (
                      <tr key={c.id} className="hover:bg-[#FCFCFA]">
                        <td className="px-5 py-3 font-medium whitespace-nowrap">{c.cashier_name}</td>
                        <td className="px-5 py-3 font-mono text-xs max-w-[230px] break-all">
                          {c.extracted_rrn ?? "Tanpa RRN"}{" "}
                          <span className="text-[#64748B] whitespace-nowrap">({c.extracted_pjp ?? "-"})</span>
                        </td>
                        <td className="px-5 py-3 text-right font-mono tabular-nums whitespace-nowrap">
                          {formatRp(c.extracted_amount_idr)}
                        </td>
                        <td className="px-5 py-3 whitespace-nowrap">
                          <span className="inline-flex items-center gap-2 text-xs font-medium text-[#0B1120]">
                            <span
                              className={`w-2 h-2 rounded-full shrink-0 ${
                                c.verdict === "VALID_MATCHED" ? "bg-[#059669]" : "bg-[#DC2626]"
                              }`}
                            />
                            {VERDICT_LABEL[c.verdict] ?? c.verdict}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-6 text-center text-sm text-[#64748B]">
                Belum ada riwayat pengecekan kasir pada filter ini.
              </div>
            )}
          </div>
        </section>
      </div>
      </div>
    </WorkspaceShell>
  );
}
