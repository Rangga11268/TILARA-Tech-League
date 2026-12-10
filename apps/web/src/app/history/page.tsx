"use client";

import { useCallback, useEffect, useState } from "react";
import { Download } from "lucide-react";
import type { AuditLogRecord, ShiftSummary } from "../../../../../packages/shared/src";
import { WorkspaceShell } from "@/components/WorkspaceShell";

const formatRp = (n: number) => "Rp " + Math.round(n).toLocaleString("id-ID");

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
      subtitle="Seluruh keputusan pemilik usaha dan eksekusi agen tercatat persisten di Supabase PostgreSQL"
      merchantSlug={merchantSlug}
      onMerchantChange={setMerchantSlug}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Shifts Table */}
        <section className="lg:col-span-7 bg-white border border-[#0B1120]/8 rounded-lg overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#0B1120]/8">
            <h2 className="text-sm font-semibold">Daftar Tutup Shift</h2>
          </div>
          {loading ? (
            <div className="p-8 text-center text-xs text-[#64748B]">Memuat riwayat...</div>
          ) : shifts.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#64748B]">
              Belum ada shift tersimpan.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FCFCFA] text-[#64748B] border-b border-[#0B1120]/8">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">Shift</th>
                    <th className="px-4 py-2.5 font-medium text-right">POS</th>
                    <th className="px-4 py-2.5 font-medium text-right">Selisih</th>
                    <th className="px-4 py-2.5 font-medium">Disetujui</th>
                    <th className="px-4 py-2.5 font-medium text-right">PDF</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#0B1120]/8">
                  {shifts.map((s) => (
                    <tr key={s.id}>
                      <td className="px-4 py-3">
                        <div className="font-medium">{s.shift_label}</div>
                        <div className="text-[11px] font-mono text-[#64748B]">{s.shift_date}</div>
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums">
                        {formatRp(s.total_pos_idr)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-[#B91C1C]">
                        {s.total_shortfall_idr > 0 ? `-${formatRp(s.total_shortfall_idr)}` : "Rp 0"}
                      </td>
                      <td className="px-4 py-3 text-[#475569]">
                        {s.approved_by ?? s.status}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <a
                          href={`/api/shifts/${s.id}/report-pdf`}
                          className="inline-flex items-center gap-1 text-[#059669] hover:underline font-medium"
                        >
                          <Download className="w-3.5 h-3.5" /> PDF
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
        <section className="lg:col-span-5 bg-white border border-[#0B1120]/8 rounded-lg p-5 space-y-3">
          <h2 className="text-sm font-semibold">Audit Log Eksekusi (Immutable)</h2>
          {logs.length === 0 ? (
            <p className="text-xs text-[#64748B]">Belum ada aktivitas tercatat.</p>
          ) : (
            <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
              {logs.map((log) => (
                <div
                  key={log.id}
                  className="border-b border-[#0B1120]/8 pb-2.5 last:border-0 text-xs"
                >
                  <div className="flex items-center justify-between font-mono text-[10px] text-[#64748B]">
                    <span className="font-semibold text-[#0B1120]">{log.action}</span>
                    <span>{log.actor}</span>
                  </div>
                  <p className="text-[#475569] mt-1 leading-relaxed">{log.detail}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </WorkspaceShell>
  );
}
