"use client";

import Link from "next/link";
import { useState } from "react";
import {
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Play,
  ShieldCheck,
  X,
} from "lucide-react";
import type {
  DisputeRecord,
  ReconciliationItem,
  ReconciliationStatus,
  ShiftSummary,
} from "../../../../../packages/shared/src";
import { WorkspaceShell } from "@/components/WorkspaceShell";

const formatRp = (n: number) => "Rp " + Math.round(n).toLocaleString("id-ID");

const AGENT_STEP_LABEL: Record<string, string> = {
  reconcile_3way_qris: "Pencocokan 3 Arah (POS, PJP & Bank)",
  audit_tiered_mdr_oct2026: "Pemeriksaan Tarif MDR BI 2026",
  detect_qris_anomalies: "Deteksi Anomali & Struk Palsu",
  stage_closing_and_dispute_plan: "Penyusunan Rencana Tutup Shift",
};

function cleanAgentSummary(text: string): string {
  return text
    .replace(/UKM_REGULER/g, "UKM Reguler")
    .replace(/PENDING_APPROVAL/g, "Menunggu Persetujuan");
}

const STATUS_BADGE: Record<ReconciliationStatus, { label: string; cls: string }> = {
  MATCHED: { label: "Cocok 3 Arah", cls: "bg-[#ECFDF5] text-[#065F46]" },
  MDR_OVERCHARGE: { label: "Salah Potong MDR", cls: "bg-[#FFFBEB] text-[#92400E]" },
  UNSETTLED_T2: { label: "Dana Nyangkut T+2", cls: "bg-[#FEF2F2] text-[#991B1B]" },
  FAKE_RECEIPT_NO_PJP: { label: "Struk Palsu (No RRN)", cls: "bg-[#FEF2F2] text-[#991B1B]" },
  SUSPECT_CASH_REFUND: { label: "Anomali Refund Tunai", cls: "bg-[#FFFBEB] text-[#92400E]" },
  AMOUNT_MISMATCH: { label: "Selisih Nominal", cls: "bg-[#FEF2F2] text-[#991B1B]" },
};

export default function AuditShiftPage() {
  const [merchantSlug, setMerchantSlug] = useState("kedai-kopi-dramaga");
  const [posCsv, setPosCsv] = useState("");
  const [pjpCsv, setPjpCsv] = useState("");
  const [bankCsv, setBankCsv] = useState("");
  const [csvMeta, setCsvMeta] = useState<{
    pos?: { name: string; rows: number; kb: string };
    pjp?: { name: string; rows: number; kb: string };
    bank?: { name: string; rows: number; kb: string };
  }>({});
  const [auditProgress, setAuditProgress] = useState(0);
  const [auditStage, setAuditStage] = useState("");

  const [running, setRunning] = useState(false);
  const [approving, setApproving] = useState(false);
  const [shift, setShift] = useState<ShiftSummary | null>(null);
  const [items, setItems] = useState<ReconciliationItem[]>([]);
  const [createdDisputes, setCreatedDisputes] = useState<DisputeRecord[]>([]);
  const [filter, setFilter] = useState<"ALL" | "ANOMALY" | "MATCHED">("ALL");
  const [selectedItem, setSelectedItem] = useState<ReconciliationItem | null>(null);
  const [selectedForDispute, setSelectedForDispute] = useState<Record<string, boolean>>({});
  const [approverName, setApproverName] = useState("Pemilik Usaha (Ivano)");
  const [error, setError] = useState<string | null>(null);

  async function readFileText(
    key: "pos" | "pjp" | "bank",
    file: File | undefined,
    setter: (v: string) => void
  ) {
    if (!file) {
      setter("");
      setCsvMeta((prev) => ({ ...prev, [key]: undefined }));
      return;
    }
    const text = await file.text();
    const lines = text.trim().split(/\r?\n/).filter(Boolean);
    setter(text);
    setCsvMeta((prev) => ({
      ...prev,
      [key]: {
        name: file.name,
        rows: Math.max(0, lines.length - 1),
        kb: (file.size / 1024).toFixed(1),
      },
    }));
  }

  function getCsvPreview(csv: string): string[][] {
    return csv
      .trim()
      .split(/\r?\n/)
      .filter(Boolean)
      .slice(0, 3)
      .map((line) => line.split(",").map((c) => c.trim()));
  }

  async function handleRunAudit(useSample: boolean) {
    setRunning(true);
    setAuditProgress(25);
    setAuditStage("Memparsing 3 sumber data (POS, Multi-PJP, Mutasi Bank)...");
    setError(null);
    setCreatedDisputes([]);
    setSelectedItem(null);

    const t1 = setTimeout(() => {
      setAuditProgress(65);
      setAuditStage("Mencocokkan RRN 3 arah & menghitung tarif MDR BI 2026...");
    }, 350);

    try {
      const res = await fetch("/api/shifts/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          merchant: merchantSlug,
          useSample,
          posCsv: useSample ? undefined : posCsv,
          pjpCsv: useSample ? undefined : pjpCsv,
          bankCsv: useSample ? undefined : bankCsv,
        }),
      });
      setAuditProgress(90);
      setAuditStage("Menyimpan hasil audit ke PostgreSQL...");
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Audit gagal dijalankan");

      const nextItems = (json.items ?? []) as ReconciliationItem[];
      setShift(json.shift);
      setItems(nextItems);
      setAuditProgress(100);
      setAuditStage("Audit 3 arah selesai.");

      const initialChecks: Record<string, boolean> = {};
      for (const it of nextItems) {
        if (it.status !== "MATCHED") initialChecks[it.id] = true;
      }
      setSelectedForDispute(initialChecks);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      clearTimeout(t1);
      setRunning(false);
    }
  }

  async function handleApproveShift() {
    if (!shift) return;
    setApproving(true);
    setError(null);
    try {
      const selectedItemIds = Object.entries(selectedForDispute)
        .filter(([, v]) => v)
        .map(([k]) => k);

      const res = await fetch(`/api/shifts/${shift.id}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          approvedBy: approverName,
          selectedItemIds,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Gagal menyetujui shift");
      setShift(json.shift);
      setCreatedDisputes(json.disputes ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setApproving(false);
    }
  }

  const visibleItems = items.filter((i) => {
    if (filter === "ANOMALY") return i.status !== "MATCHED";
    if (filter === "MATCHED") return i.status === "MATCHED";
    return true;
  });

  const anomalies = items.filter((i) => i.status !== "MATCHED");

  return (
    <WorkspaceShell
      title="Lapis 2: Audit 3 Arah Tutup Shift"
      subtitle="Unggah 3 CSV nyata (POS, Multi-PJP, Mutasi Bank) atau jalankan sampel Kedai Kopi Dramaga"
      merchantSlug={merchantSlug}
      onMerchantChange={setMerchantSlug}
      topAction={
        <button
          type="button"
          disabled={running}
          onClick={() => handleRunAudit(true)}
          className="h-8 px-3.5 rounded-md bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
        >
          <Play className="w-3.5 h-3.5" />
          {running ? "Agen Sedang Mengaudit..." : "1-Klik Audit Sampel Shift"}
        </button>
      }
    >
      <div className="space-y-6">
        {error && (
          <div className="p-4 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
            {error}
          </div>
        )}

        {/* CSV Upload Bar */}
        <section className="bg-white border border-[#0B1120]/8 rounded-lg p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold">Unggah 3 Sumber Data Tutup Shift (CSV Nyata)</h2>
              <p className="text-xs text-[#64748B]">
                Atau unduh template contoh CSV untuk menguji parser &amp; engine rekonsiliasi deterministik.
              </p>
            </div>
            <div className="flex items-center gap-2 text-[11px]">
              <a href="/api/templates/pos" className="text-[#059669] hover:underline font-medium">
                Contoh POS.csv
              </a>
              <span className="text-[#CBD5E1]">|</span>
              <a href="/api/templates/pjp" className="text-[#059669] hover:underline font-medium">
                Contoh PJP.csv
              </a>
              <span className="text-[#CBD5E1]">|</span>
              <a href="/api/templates/bank" className="text-[#059669] hover:underline font-medium">
                Contoh Bank.csv
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-stretch">
            {(
              [
                { key: "pos" as const, label: "1. CSV Catatan POS", val: posCsv, meta: csvMeta.pos, setter: setPosCsv },
                { key: "pjp" as const, label: "2. CSV Multi-PJP", val: pjpCsv, meta: csvMeta.pjp, setter: setPjpCsv },
                { key: "bank" as const, label: "3. CSV Mutasi Bank", val: bankCsv, meta: csvMeta.bank, setter: setBankCsv },
              ] as const
            ).map((slot) =>
              slot.meta ? (
                <div
                  key={slot.key}
                  className="border border-[#059669]/40 bg-[#FCFCFA] rounded-lg p-3 flex flex-col justify-between gap-1.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-2 h-2 rounded-full bg-[#059669] shrink-0" />
                      <span className="text-xs font-semibold text-[#0B1120] truncate">
                        {slot.meta.name}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => readFileText(slot.key, undefined, slot.setter)}
                      aria-label={`Hapus ${slot.label}`}
                      className="text-[#64748B] hover:text-[#0B1120] cursor-pointer shrink-0"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="text-[11px] font-mono text-[#64748B]">
                    {slot.meta.rows} baris · {slot.meta.kb} KB · Siap
                  </div>
                </div>
              ) : (
                <label
                  key={slot.key}
                  className="block border border-dashed border-[#0B1120]/20 rounded-lg p-3 bg-[#FCFCFA] cursor-pointer hover:border-[#059669] transition-colors"
                >
                  <div className="flex items-center gap-2 text-xs font-medium text-[#0B1120]">
                    <FileSpreadsheet className="w-4 h-4 text-[#059669] shrink-0" />
                    <span>{slot.label}</span>
                  </div>
                  <div className="text-[11px] text-[#64748B] mt-1">Pilih file .csv</div>
                  <input
                    type="file"
                    accept=".csv,text/csv"
                    className="hidden"
                    onChange={(e) => readFileText(slot.key, e.target.files?.[0], slot.setter)}
                  />
                </label>
              )
            )}

            <button
              type="button"
              disabled={running || !posCsv}
              onClick={() => handleRunAudit(false)}
              className="min-h-[46px] px-4 rounded-lg bg-[#0B1120] hover:bg-[#1E293B] text-white text-xs sm:text-sm font-semibold cursor-pointer disabled:opacity-40"
            >
              {running ? "Sedang Memproses..." : "Audit File CSV Saya"}
            </button>
          </div>

          {/* Upload & Audit Progress Bar */}
          {running && (
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-xs text-[#475569]">
                <span>{auditStage}</span>
                <span className="font-mono font-semibold">{auditProgress}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-[#F1F5F9] overflow-hidden">
                <div
                  className="h-full bg-[#059669] transition-all duration-300"
                  style={{ width: `${auditProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* Live CSV Preview Table */}
          {(posCsv || pjpCsv || bankCsv) && (
            <div className="pt-2 border-t border-[#0B1120]/8 space-y-2.5">
              <div className="text-xs font-semibold text-[#0B1120]">
                Preview Data CSV Terunggah (2 Baris Pertama)
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                {[
                  { label: "POS", csv: posCsv },
                  { label: "Multi-PJP", csv: pjpCsv },
                  { label: "Mutasi Bank", csv: bankCsv },
                ]
                  .filter((x) => x.csv)
                  .map((x) => {
                    const rows = getCsvPreview(x.csv);
                    return (
                      <div
                        key={x.label}
                        className="rounded-lg border border-[#0B1120]/10 bg-[#FCFCFA] overflow-x-auto"
                      >
                        <div className="px-3 py-1.5 border-b border-[#0B1120]/8 text-[11px] font-semibold text-[#475569]">
                          Preview {x.label}
                        </div>
                        <table className="w-full text-left text-[11px] font-mono">
                          <tbody>
                            {rows.map((cols, idx) => (
                              <tr
                                key={idx}
                                className={
                                  idx === 0
                                    ? "bg-white text-[#64748B] border-b border-[#0B1120]/8"
                                    : "border-b border-[#0B1120]/5 last:border-0 text-[#0B1120]"
                                }
                              >
                                {cols.slice(0, 4).map((cell, cIdx) => (
                                  <td key={cIdx} className="px-2.5 py-1.5 truncate max-w-[110px]">
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}
        </section>

        {/* Results Workspace */}
        {shift && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT 8 cols: KPIs + Gemini Brief + 3-Way Table */}
            <div className="lg:col-span-8 space-y-5">
              {/* KPI Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-white border border-[#0B1120]/8 rounded-lg p-3.5">
                  <div className="text-[11px] text-[#64748B]">Total POS</div>
                  <div className="text-base font-semibold font-mono tabular-nums mt-0.5">
                    {formatRp(shift.total_pos_idr)}
                  </div>
                </div>
                <div className="bg-white border border-[#0B1120]/8 rounded-lg p-3.5">
                  <div className="text-[11px] text-[#64748B]">Cair di Bank</div>
                  <div className="text-base font-semibold font-mono tabular-nums text-[#059669] mt-0.5">
                    {formatRp(shift.total_bank_settled_idr)}
                  </div>
                </div>
                <div className="bg-white border border-[#0B1120]/8 rounded-lg p-3.5">
                  <div className="text-[11px] text-[#64748B]">Selisih / Tertahan</div>
                  <div className="text-base font-semibold font-mono tabular-nums text-[#B91C1C] mt-0.5">
                    -{formatRp(shift.total_shortfall_idr)}
                  </div>
                </div>
                <div className="bg-white border border-[#0B1120]/10 rounded-xl p-4">
                  <div className="text-xs text-[#64748B]">Status Shift</div>
                  <div className="text-sm font-semibold text-[#0B1120] mt-1.5">
                    {shift.status === "APPROVED" ? "Disetujui" : "Menunggu Persetujuan"}
                  </div>
                </div>
              </div>

              {/* AI Executive Brief */}
              {shift.ai_executive_summary && (
                <div className="bg-[#F0FDFA] border border-[#99F6E4] rounded-xl p-5 text-sm text-[#115E59] leading-relaxed">
                  <div className="font-semibold text-[#0F766E] mb-1">
                    Ringkasan Eksekutif Agen (Gemini AI)
                  </div>
                  {shift.ai_executive_summary}
                </div>
              )}

              {/* 3-Way Reconciliation Table */}
              <section className="bg-white border border-[#0B1120]/10 rounded-xl overflow-hidden">
                <div className="px-5 py-4 border-b border-[#0B1120]/8 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-semibold">
                      Tabel Rekonsiliasi 3 Arah (Klik Baris untuk Audit Drawer)
                    </h3>
                  </div>
                  <div className="flex gap-1.5">
                    {(
                      [
                        { id: "ALL", label: `Semua (${items.length})` },
                        { id: "ANOMALY", label: `Anomali (${anomalies.length})` },
                        { id: "MATCHED", label: `Cocok (${items.length - anomalies.length})` },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setFilter(t.id)}
                        className={`px-3 py-1 rounded-md text-xs font-medium cursor-pointer ${
                          filter === t.id
                            ? "bg-[#0B1120] text-white"
                            : "bg-[#F4F4F2] text-[#475569] hover:text-[#0B1120]"
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#FCFCFA] text-[#64748B] border-b border-[#0B1120]/8">
                      <tr>
                        <th className="px-4 py-2.5 font-medium">Order POS</th>
                        <th className="px-4 py-2.5 font-medium">PJP &amp; RRN</th>
                        <th className="px-4 py-2.5 font-medium text-right">POS</th>
                        <th className="px-4 py-2.5 font-medium text-right">MDR (Akt/BI)</th>
                        <th className="px-4 py-2.5 font-medium text-right">Bank</th>
                        <th className="px-4 py-2.5 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#0B1120]/8">
                      {visibleItems.map((row) => {
                        const badge = STATUS_BADGE[row.status];
                        return (
                          <tr
                            key={row.id}
                            onClick={() => setSelectedItem(row)}
                            className={`cursor-pointer transition-colors ${
                              selectedItem?.id === row.id ? "bg-[#F1F5F9]" : "hover:bg-[#FCFCFA]"
                            }`}
                          >
                            <td className="px-4 py-3">
                              <div className="font-mono font-semibold">{row.order_code}</div>
                              <div className="text-[11px] text-[#64748B]">{row.cashier_name}</div>
                            </td>
                            <td className="px-4 py-3">
                              <div className="font-medium">{row.pjp_provider}</div>
                              <div className="text-xs font-mono text-[#64748B]">
                                {row.rrn ?? "Tanpa RRN"}
                              </div>
                            </td>
                            <td
                              className={`px-4 py-3 text-right font-mono tabular-nums ${
                                row.status === "FAKE_RECEIPT_NO_PJP"
                                  ? "line-through text-[#94A3B8]"
                                  : ""
                              }`}
                            >
                              {formatRp(row.pos_amount_idr)}
                            </td>
                            <td className="px-4 py-3 text-right font-mono tabular-nums">
                              <span
                                className={
                                  row.mdr_variance_idr > 5
                                    ? "text-[#B45309] font-semibold"
                                    : "text-[#0B1120]"
                                }
                              >
                                {formatRp(row.actual_mdr_idr)}
                              </span>
                              <span className="text-[#64748B]">
                                {" "}
                                / {formatRp(row.expected_mdr_idr)}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-right font-mono tabular-nums">
                              {formatRp(row.bank_settled_idr)}
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`inline-flex px-2 py-0.5 rounded text-[10px] font-semibold ${badge.cls}`}
                              >
                                {badge.label}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>

            {/* RIGHT 4 cols: Live Agent Trace + HITL Approval Gate */}
            <aside className="lg:col-span-4 space-y-4">
              {/* Agent Trace */}
              <section className="bg-white border border-[#0B1120]/10 rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[#0B1120]">
                    Langkah Pemeriksaan Sistem
                  </h3>
                  <span className="text-xs text-[#059669] font-medium">Tersambung</span>
                </div>
                <ol className="space-y-3 text-xs">
                  {(shift.agent_trace ?? []).map((t) => (
                    <li
                      key={t.step}
                      className={`border-l-2 pl-3 space-y-0.5 ${
                        t.status === "completed"
                          ? "border-[#059669]"
                          : t.status === "awaiting_hitl"
                          ? "border-[#D97706]"
                          : "border-[#DC2626]"
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#0B1120]">
                          {t.step}. {AGENT_STEP_LABEL[t.tool] ?? t.tool}
                        </span>
                        <span className="font-mono text-[11px] text-[#64748B]">{t.duration_ms}ms</span>
                      </div>
                      <p className="text-[#475569] leading-relaxed">{cleanAgentSummary(t.summary)}</p>
                    </li>
                  ))}
                </ol>
              </section>

              {/* HITL Approval Gate */}
              {shift.status !== "APPROVED" ? (
                <section className="bg-white border-2 border-[#0B1120] rounded-xl p-5 space-y-4">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#059669]" />
                    <h3 className="text-sm font-semibold">Persetujuan Pemilik Usaha</h3>
                  </div>

                  <p className="text-xs text-[#475569] leading-relaxed">
                    Pilih anomali yang akan dibuatkan <strong>PDF Surat Komplain / Tindak Lanjut</strong> sebelum mengunci pembukuan shift di database:
                  </p>

                  <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                    {anomalies.map((a) => (
                      <label
                        key={a.id}
                        className="flex items-start gap-2 text-xs text-[#1E293B] cursor-pointer p-2 rounded bg-[#FCFCFA] border border-[#0B1120]/8"
                      >
                        <input
                          type="checkbox"
                          checked={!!selectedForDispute[a.id]}
                          onChange={(e) =>
                            setSelectedForDispute((prev) => ({
                              ...prev,
                              [a.id]: e.target.checked,
                            }))
                          }
                          className="mt-0.5 rounded"
                        />
                        <span>
                          <strong className="font-mono">{a.order_code}</strong> ({a.pjp_provider}):{" "}
                          {STATUS_BADGE[a.status].label}{" "}
                          <span className="font-mono text-[#B91C1C]">
                            ({formatRp(a.status === "MDR_OVERCHARGE" ? a.mdr_variance_idr : a.shortfall_idr)})
                          </span>
                        </span>
                      </label>
                    ))}
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-[#334155] mb-1">
                      Nama Penyetuju (Pemilik / Manajer)
                    </label>
                    <input
                      type="text"
                      value={approverName}
                      onChange={(e) => setApproverName(e.target.value)}
                      className="w-full h-9 px-2.5 rounded-md border border-[#0B1120]/15 text-xs"
                    />
                  </div>

                  <button
                    type="button"
                    disabled={approving}
                    onClick={handleApproveShift}
                    className="w-full h-10 rounded-md bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                  >
                    {approving
                      ? "Mengunci Shift & Membuat PDF..."
                      : "Approve Tutup Shift & Buat Berkas PDF"}
                  </button>
                </section>
              ) : (
                <section className="bg-[#ECFDF5] border border-[#6EE7B7] rounded-lg p-4 space-y-3">
                  <div className="flex items-center gap-2 text-[#065F46] font-semibold text-sm">
                    <CheckCircle2 className="w-4 h-4" /> Shift Terkunci di Supabase
                  </div>
                  <p className="text-xs text-[#065F46]/90 leading-relaxed">
                    Disetujui oleh <strong>{shift.approved_by}</strong>. {createdDisputes.length} berkas sengketa PDF telah dibuat dan tersimpan di Pusat Sengketa.
                  </p>
                  <div className="flex flex-col gap-2">
                    <a
                      href={`/api/shifts/${shift.id}/report-pdf`}
                      className="h-9 px-3 rounded-md bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" /> Unduh PDF Laporan Tutup Shift
                    </a>
                    <Link
                      href="/disputes"
                      className="h-9 px-3 rounded-md bg-white border border-[#059669]/30 text-[#065F46] text-xs font-semibold inline-flex items-center justify-center"
                    >
                      Buka Pusat Sengketa PDF &amp; WhatsApp &rarr;
                    </Link>
                  </div>
                </section>
              )}
            </aside>
          </div>
        )}
      </div>

      {/* 440px Slide-Over 3-Node Audit Drawer (Mercury / Ramp Pattern) */}
      {selectedItem && (
        <div className="fixed inset-0 z-40 flex justify-end bg-black/25 backdrop-blur-[1px]">
          <div className="w-full max-w-[440px] bg-white h-full shadow-2xl border-l border-[#0B1120]/10 p-6 overflow-y-auto flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-3 border-b border-[#0B1120]/8 pb-4">
                <div>
                  <div className="font-mono text-sm font-bold">{selectedItem.order_code}</div>
                  <div className="text-xs text-[#64748B] mt-0.5">
                    {selectedItem.cashier_name} • {selectedItem.pjp_provider}
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Tutup Audit Drawer"
                  onClick={() => setSelectedItem(null)}
                  className="p-1.5 rounded hover:bg-[#F4F4F2] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div>
                <span
                  className={`inline-flex px-2.5 py-1 rounded text-xs font-semibold ${
                    STATUS_BADGE[selectedItem.status].cls
                  }`}
                >
                  {STATUS_BADGE[selectedItem.status].label}
                </span>
                <p className="text-xs text-[#334155] leading-relaxed mt-3">
                  {selectedItem.explanation}
                </p>
              </div>

              {/* Vertical 3-Node Reconciliation Timeline */}
              <div className="space-y-4 border-l-2 border-[#0B1120]/10 pl-4 ml-1.5">
                <div className="relative">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#0B1120] absolute -left-[22px] top-1" />
                  <div className="text-xs font-semibold">1. Catatan Kasir (POS)</div>
                  <div className="text-xs font-mono tabular-nums text-[#475569] mt-0.5">
                    Nominal: {formatRp(selectedItem.pos_amount_idr)}
                  </div>
                </div>

                <div className="relative">
                  <span
                    className={`w-2.5 h-2.5 rounded-full absolute -left-[22px] top-1 ${
                      selectedItem.rrn ? "bg-[#059669]" : "bg-[#B91C1C]"
                    }`}
                  />
                  <div className="text-xs font-semibold">
                    2. Laporan PJP ({selectedItem.pjp_provider})
                  </div>
                  <div className="text-xs font-mono text-[#475569] mt-0.5">
                    RRN: {selectedItem.rrn ?? "TIDAK DITEMUKAN"}
                  </div>
                  <div className="text-[11px] text-[#64748B] mt-0.5">
                    MDR Aktual {formatRp(selectedItem.actual_mdr_idr)} vs BI{" "}
                    {formatRp(selectedItem.expected_mdr_idr)} ({selectedItem.bi_rule_applied})
                  </div>
                </div>

                <div className="relative">
                  <span
                    className={`w-2.5 h-2.5 rounded-full absolute -left-[22px] top-1 ${
                      selectedItem.bank_settled_idr > 0 ? "bg-[#059669]" : "bg-[#B91C1C]"
                    }`}
                  />
                  <div className="text-xs font-semibold">3. Mutasi Rekening Bank (T+1/T+2)</div>
                  <div className="text-xs font-mono tabular-nums text-[#475569] mt-0.5">
                    Cair: {formatRp(selectedItem.bank_settled_idr)} • Selisih:{" "}
                    <span className="text-[#B91C1C] font-semibold">
                      {formatRp(selectedItem.shortfall_idr)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedItem(null)}
              className="w-full h-9 rounded-md border border-[#0B1120]/15 text-xs font-medium hover:bg-[#F4F4F2] cursor-pointer"
            >
              Tutup Panel Audit
            </button>
          </div>
        </div>
      )}
    </WorkspaceShell>
  );
}
