"use client";

import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { DEMO_AUDIT } from "@/lib/auditStore";

export default function HistoryPage() {
  function handleExportJson() {
    const blob = new Blob([JSON.stringify(DEMO_AUDIT, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tilara-report-${DEMO_AUDIT.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar active="history" />
      <main className="max-w-5xl mx-auto w-full px-4 py-10 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold text-[var(--fg-default)]">Audit History</h1>
            <p className="text-xs text-[var(--fg-muted)] mt-0.5">Riwayat inspeksi WCAG 2.2 AA dan bukti verifikasi sandbox.</p>
          </div>
          <button
            type="button"
            onClick={handleExportJson}
            className="h-8 bg-[var(--layer-02)] hover:bg-[#27272A] text-[var(--fg-default)] border border-[var(--border-hairline)] text-xs font-medium px-3 rounded-md cursor-pointer"
          >
            Export JSON
          </button>
        </div>

        <div className="bg-[var(--layer-01)] border border-[var(--border-hairline)] rounded-lg overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[var(--layer-02)] text-[var(--fg-muted)] border-b border-[var(--border-hairline)]">
              <tr>
                <th className="px-4 py-3 font-medium">Target</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Before</th>
                <th className="px-4 py-3 font-medium">After</th>
                <th className="px-4 py-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#27272A]">
              <tr>
                <td className="px-4 py-3 font-mono text-[var(--fg-default)]">{DEMO_AUDIT.targetUrl} (BatikNusa)</td>
                <td className="px-4 py-3 text-[var(--fg-muted)]">{DEMO_AUDIT.createdAt}</td>
                <td className="px-4 py-3 font-mono text-[#F43F5E]">{DEMO_AUDIT.scoreBefore}%</td>
                <td className="px-4 py-3 font-mono text-[#10B981]">{DEMO_AUDIT.scoreAfter}%</td>
                <td className="px-4 py-3">
                  <Link href={`/audit/${DEMO_AUDIT.id}`} className="text-[var(--fg-default)] hover:underline font-medium">
                    Open Inspector
                  </Link>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
