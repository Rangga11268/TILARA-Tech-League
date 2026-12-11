"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Download, Scale, ScanLine, Send } from "lucide-react";
import type { AuditLogRecord, ShiftSummary } from "../../../../../packages/shared/src";
import { WorkspaceShell } from "@/components/WorkspaceShell";

const formatRp = (n: number) => "Rp " + Math.round(n).toLocaleString("id-ID");

const ACTION_LABEL: Record<string, string> = {
  SHIFT_AUDITED: "Audit 3 Arah Selesai",
  SHIFT_APPROVED: "Shift Disetujui Pemilik",
  CASHIER_CHECK_VERIFIED: "Cek Struk Kasir Cocok",
  CASHIER_CHECK_FLAGGED: "Cek Struk Kasir Dicurigai",
  PJP_SETTLEMENT_INGESTED: "Webhook PJP Masuk",
  POS_ORDER_INGESTED: "Webhook POS Masuk",
};

const ACTOR_LABEL: Record<string, string> = {
  OWNER_HITL: "Pemilik Usaha",
  CASHIER_AGENT: "Agen Kasir Lapis 1",
  AUDIT_AGENT: "Agen Audit Lapis 2",
  WEBHOOK_PJP: "Webhook PJP",
  WEBHOOK_POS: "Webhook POS",
};

type ActorFilter = "ALL" | "OWNER_HITL" | "CASHIER_AGENT" | "AUDIT_AGENT" | "WEBHOOK";

export default function HistoryPage() {
  const [merchantSlug, setMerchantSlug] = useState("kedai-kopi-dramaga");
  const [shifts, setShifts] = useState<ShiftSummary[]>([]);
  const [logs, setLogs] = useState<AuditLogRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [actorFilter, setActorFilter] = useState<ActorFilter>("ALL");

  const loadHistory = useCallback(async (slug: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/dashboard?merchant=${encodeURIComponent(slug)}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (res.ok) {
        setShifts(json.shifts ?? []);
        setLogs(json.logs ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory(merchantSlug);
  }, [merchantSlug, loadHistory]);

  const approvedCount = shifts.filter((s) => s.status === "APPROVED").length;
  const filteredLogs = logs.filter((log) => {
    if (actorFilter === "ALL") return true;
    if (actorFilter === "WEBHOOK") return log.actor.startsWith("WEBHOOK");
    return log.actor === actorFilter;
  });

  function renderLogIcon(action: string) {
    if (action.includes("APPROVED")) return <CheckCircle2 className="w-4 h-4 text-[#059669]" />;
    if (action.includes("CASHIER")) return <ScanLine className="w-4 h-4 text-[#B45309]" />;
    if (action.includes("INGESTED")) return <Send className="w-4 h-4 text-[#0B1120]" />;
    return <Scale className="w-4 h-4 text-[#059669]" />;
  }

  return (
    <WorkspaceShell
      title="Riwayat Tutup Shift & Audit Log Permanen"
      subtitle="Seluruh keputusan pemilik usaha dan eksekusi agen tercatat persisten di PostgreSQL"
      merchantSlug={merchantSlug}
      onMerchantChange={setMerchantSlug}
    >
      <div className="space-y-6">
        {/* 3-Card Summary Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-[#0B1120]/10 rounded-xl p-5">
            <div className="text-sm text-[#64748B]">Total Shift Diaudit</div>
            <div className="text-2xl sm:text-[28px] font-semibold font-mono tabular-nums mt-2 text-[#0B1120]">
              {loading ? "..." : `${shifts.length} Shift`}
            </div>
            <div className="text-xs text-[#64748B] mt-2">Riwayat rekonsiliasi 3 arah</div>
          </div>
          <div className="bg-white border border-[#0B1120]/10 rounded-xl p-5">
            <div className="text-sm text-[#64748B]">Disetujui Pemilik (HITL)</div>
            <div className="text-2xl sm:text-[28px] font-semibold font-mono tabular-nums mt-2 text-[#059669]">
              {loading ? "..." : `${approvedCount} Shift`}
            </div>
            <div className="text-xs text-[#64748B] mt-2">Terkunci dengan PDF resmi</div>
          </div>
          <div className="bg-white border border-[#0B1120]/10 rounded-xl p-5">
            <div className="text-sm text-[#64748B]">Aktivitas Tercatat</div>
            <div className="text-2xl sm:text-[28px] font-semibold font-mono tabular-nums mt-2 text-[#0B1120]">
              {loading ? "..." : `${logs.length} Log`}
            </div>
            <div className="text-xs text-[#64748B] mt-2">Jejak audit agen &amp; webhook</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Shifts Table */}
          <section className="lg:col-span-7 bg-white border border-[#0B1120]/10 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#0B1120]/8">
              <h2 className="text-base font-semibold">Daftar Tutup Shift</h2>
              <p className="text-sm text-[#64748B]">Klik PDF untuk mengunduh laporan shift resmi</p>
            </div>
            {loading ? (
              <div className="p-8 text-center text-sm text-[#64748B]">Memuat riwayat...</div>
            ) : shifts.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#64748B]">
                Belum ada shift tersimpan.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#FCFCFA] text-[#64748B] border-b border-[#0B1120]/8 text-xs uppercase tracking-wider">
                    <tr>
                      <th className="px-5 py-3 font-medium">Shift</th>
                      <th className="px-5 py-3 font-medium text-right">POS</th>
                      <th className="px-5 py-3 font-medium text-right">Selisih</th>
                      <th className="px-5 py-3 font-medium">Status</th>
                      <th className="px-5 py-3 font-medium text-right">PDF</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#0B1120]/8">
                    {shifts.map((s) => (
                      <tr key={s.id} className="hover:bg-[#FCFCFA]">
                        <td className="px-5 py-3.5">
                          <div className="font-medium text-[#0B1120]">{s.shift_label}</div>
                          <div className="text-xs font-mono text-[#64748B]">{s.shift_date}</div>
                        </td>
                        <td className="px-5 py-3.5 text-right font-mono tabular-nums whitespace-nowrap">
                          {formatRp(s.total_pos_idr)}
                        </td>
                        <td className="px-5 py-3.5 text-right font-mono tabular-nums whitespace-nowrap text-[#B91C1C]">
                          {s.total_shortfall_idr > 0 ? `-${formatRp(s.total_shortfall_idr)}` : "Rp 0"}
                        </td>
                        <td className="px-5 py-3.5 text-[#475569] whitespace-nowrap">
                          {s.approved_by ?? (s.status === "APPROVED" ? "Disetujui" : "Menunggu Persetujuan")}
                        </td>
                        <td className="px-5 py-3.5 text-right whitespace-nowrap">
                          <a
                            href={`/api/shifts/${s.id}/report-pdf`}
                            className="inline-flex items-center gap-1.5 text-[#059669] hover:underline font-medium"
                          >
                            <Download className="w-4 h-4" /> PDF
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Audit Logs Timeline with Actor Filter */}
          <section className="lg:col-span-5 bg-white border border-[#0B1120]/10 rounded-xl p-6 space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold">Audit Log Eksekusi</h2>
                <span className="text-xs font-mono text-[#64748B]">
                  {filteredLogs.length} entri
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ["ALL", "Semua"],
                    ["OWNER_HITL", "Pemilik"],
                    ["CASHIER_AGENT", "Kasir"],
                    ["AUDIT_AGENT", "Audit"],
                    ["WEBHOOK", "Webhook"],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActorFilter(key)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition cursor-pointer ${
                      actorFilter === key
                        ? "bg-[#0B1120] text-white"
                        : "bg-[#F4F4F2] text-[#475569] hover:text-[#0B1120]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {filteredLogs.length === 0 ? (
              <p className="text-sm text-[#64748B] py-4">Belum ada aktivitas pada filter ini.</p>
            ) : (
              <div className="space-y-3.5 max-h-[540px] overflow-y-auto pr-1">
                {filteredLogs.map((log) => (
                  <div
                    key={log.id}
                    className="flex items-start gap-3 border-b border-[#0B1120]/8 pb-3 last:border-0"
                  >
                    <div className="w-8 h-8 rounded-md bg-[#F4F4F2] flex items-center justify-center shrink-0 mt-0.5">
                      {renderLogIcon(log.action)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#64748B]">
                        <span className="font-semibold text-[#0B1120] truncate">
                          {ACTION_LABEL[log.action] ?? log.action}
                        </span>
                        <span className="shrink-0">
                          {ACTOR_LABEL[log.actor] ?? log.actor}
                        </span>
                      </div>
                      <p className="text-[#475569] mt-1 text-xs leading-relaxed">{log.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </WorkspaceShell>
  );
}
