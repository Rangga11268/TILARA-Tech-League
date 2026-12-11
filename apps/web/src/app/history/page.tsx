"use client";

import { useCallback, useEffect, useState } from "react";
import { Download } from "lucide-react";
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

export default function HistoryPage() {
  const [merchantSlug, setMerchantSlug] = useState("kedai-kopi-dramaga");
  const [shifts, setShifts] = useState<ShiftSummary[]>([]);
  const [logs, setLogs] = useState<AuditLogRecord[]>([]);
  const [loading, setLoading] = useState(true);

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

  return (
    <WorkspaceShell
      title="Riwayat Tutup Shift & Audit Log Permanen"
      subtitle="Seluruh keputusan pemilik usaha dan eksekusi agen tercatat persisten di PostgreSQL"
      merchantSlug={merchantSlug}
      onMerchantChange={setMerchantSlug}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Shifts Table */}
        <section className="lg:col-span-7 bg-white border border-[#0B1120]/10 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-[#0B1120]/8">
            <h2 className="text-base font-semibold">Daftar Tutup Shift</h2>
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
                    <th className="px-5 py-3 font-medium">Status / Penyetuju</th>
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
                      <td className="px-5 py-3.5 text-right font-mono tabular-nums">
                        {formatRp(s.total_pos_idr)}
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono tabular-nums text-[#B91C1C]">
                        {s.total_shortfall_idr > 0 ? `-${formatRp(s.total_shortfall_idr)}` : "Rp 0"}
                      </td>
                      <td className="px-5 py-3.5 text-[#475569]">
                        {s.approved_by ?? (s.status === "APPROVED" ? "Disetujui" : "Menunggu Persetujuan")}
                      </td>
                      <td className="px-5 py-3.5 text-right">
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

        {/* Audit Logs Timeline */}
        <section className="lg:col-span-5 bg-white border border-[#0B1120]/10 rounded-xl p-6 space-y-4">
          <h2 className="text-base font-semibold">Audit Log Eksekusi</h2>
          {logs.length === 0 ? (
            <p className="text-sm text-[#64748B]">Belum ada aktivitas tercatat.</p>
          ) : (
            <div className="space-y-3.5 max-h-[540px] overflow-y-auto pr-1">
              {logs.map((log) => (
                <div
                  key={log.id}
                  className="border-b border-[#0B1120]/8 pb-3 last:border-0 text-sm"
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-[#64748B]">
                    <span className="font-semibold text-[#0B1120]">
                      {ACTION_LABEL[log.action] ?? log.action}
                    </span>
                    <span className="shrink-0">
                      {ACTOR_LABEL[log.actor] ?? log.actor}
                    </span>
                  </div>
                  <p className="text-[#475569] mt-1 text-xs leading-relaxed">{log.detail}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </WorkspaceShell>
  );
}
