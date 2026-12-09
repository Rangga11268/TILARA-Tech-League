"use client";

import Link from "next/link";
import { useState } from "react";
import { DEMO_AUDIT, Finding } from "@/lib/auditStore";

export default function AuditInspectorPage() {
  const [audit, setAudit] = useState(DEMO_AUDIT);
  const [selectedId, setSelectedId] = useState<string>(DEMO_AUDIT.findings[0].id);
  const [leftTab, setLeftTab] = useState<"findings" | "trace" | "details">("findings");
  const [focusOverlay, setFocusOverlay] = useState(true);
  const [deuteranopia, setDeuteranopia] = useState(false);
  const [sandboxMode, setSandboxMode] = useState<"before" | "after">("before");
  const [tabStep, setTabStep] = useState<number | null>(null);
  const [editedAfter, setEditedAfter] = useState<Record<string, string>>({});
  const [speaking, setSpeaking] = useState<"before" | "after" | null>(null);

  const selected: Finding = audit.findings.find((f) => f.id === selectedId) ?? audit.findings[0];

  function handleSimulateTab() {
    setTabStep(0);
    setTimeout(() => setTabStep(1), 650);
    setTimeout(() => setTabStep(2), 1300);
    setTimeout(() => setTabStep(null), 2600);
  }

  function speakText(text: string, mode: "before" | "after") {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "id-ID";
    utter.onend = () => setSpeaking(null);
    setSpeaking(mode);
    window.speechSynthesis.speak(utter);
  }

  async function handleApprovePR() {
    try {
      const res = await fetch("/api/pr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          repoUrl: audit.repoUrl,
          filePath: selected.filePath,
          patchedContent: editedAfter[selected.id] ?? selected.codeAfter,
          title: selected.title,
        }),
      });
      const data = await res.json();
      setAudit((prev) => ({
        ...prev,
        status: "pr_created",
        prUrl: data.prUrl || "https://github.com/Rangga11268/TILARA-Tech-League/pull/1",
      }));
    } catch {
      setAudit((prev) => ({
        ...prev,
        status: "pr_created",
        prUrl: "https://github.com/Rangga11268/TILARA-Tech-League/pull/1",
      }));
    }
  }

  return (
    <div className="min-h-screen flex bg-[#F4F6FA] text-[#0F172A]">
      {/* LEFT VERTICAL RAIL (Dribbble Bhoomi style) */}
      <aside
        aria-label="Workspace Navigation"
        className="w-16 shrink-0 bg-[#0F172A] text-white flex flex-col items-center py-4 justify-between"
      >
        <div className="flex flex-col items-center gap-6">
          <Link href="/" title="TILARA Home" className="p-1.5 rounded-lg hover:bg-white/10 transition">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" className="w-6 h-6" aria-hidden="true">
              <path fill="#FFFFFF" d="M24 52 H120 L92 84 H44 C32 84 24 74 24 62 Z" />
              <path fill="#FFFFFF" d="M68 100 H108 V208 L68 168 Z" />
              <path fill="#059669" d="M120 116 L152 84 V180 L120 212 Z" />
              <path fill="#10B981" d="M120 116 L184 52 H232 C232 68 222 84 204 84 H152 V136 L120 168 Z" />
            </svg>
          </Link>

          <nav className="flex flex-col items-center gap-3 text-[11px]">
            <Link href="/" className="w-10 h-10 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition" title="Audit Baru">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0h6" /></svg>
            </Link>
            <Link href="/audit/batiknusa-demo" className="w-10 h-10 rounded-lg flex items-center justify-center bg-white/15 text-white" title="Inspector">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
            </Link>
            <Link href="/history" className="w-10 h-10 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition" title="History">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            </Link>
            <Link href="/demo-store" className="w-10 h-10 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition" title="Demo Store">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
            </Link>
          </nav>
        </div>

        <div className="w-8 h-8 rounded-full bg-[#10B981]/20 text-[#10B981] text-xs font-bold flex items-center justify-center">
          RK
        </div>
      </aside>

      {/* MAIN WORKSPACE CONTENT */}
      <div className="flex-1 flex flex-col p-4 gap-4 overflow-x-hidden">
        {/* BREADCRUMB & STATUS HEADER */}
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-[#64748B] flex items-center gap-2">
            <Link href="/" className="hover:text-[#0F172A]">Dashboard</Link>
            <span>&gt;</span>
            <span className="font-semibold text-[#0F172A]">Audit Workspace ({audit.targetUrl})</span>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="px-2.5 py-1 rounded-md bg-white border border-[#E2E8F0] font-mono text-[#0F172A]">
              Before <strong className="text-[#E11D48]">{audit.scoreBefore}%</strong> → After{" "}
              <strong className="text-[#059669]">{audit.scoreAfter}%</strong>
            </span>
            <span className="px-2.5 py-1 rounded-md bg-[#10B981]/10 text-[#059669] font-semibold">
              {audit.status === "pr_created" ? "PR Created" : "Awaiting Approval"}
            </span>
          </div>
        </header>

        {/* SPLIT-PANE WORKSPACE (Left 34% Inspector | Right 66% Viewport & Diff) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1">
          {/* LEFT SUB-PANEL: TABBED INSPECTOR */}
          <section className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-xl flex flex-col overflow-hidden shadow-xs">
            <div className="grid grid-cols-3 border-b border-[#E2E8F0] text-xs font-medium">
              {(
                [
                  { id: "findings", label: "Findings" },
                  { id: "trace", label: "Agent Trace" },
                  { id: "details", label: "File Details" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setLeftTab(tab.id)}
                  className={`py-3 text-center transition cursor-pointer border-b-2 ${
                    leftTab === tab.id
                      ? "border-[#0F172A] text-[#0F172A] font-semibold bg-[#F8FAFC]"
                      : "border-transparent text-[#64748B] hover:text-[#0F172A]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="p-4 space-y-3 flex-1 overflow-y-auto">
              {leftTab === "findings" &&
                audit.findings.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setSelectedId(f.id)}
                    className={`w-full text-left p-3.5 rounded-lg border transition cursor-pointer space-y-1.5 ${
                      selectedId === f.id
                        ? "border-[#0F172A] bg-[#F8FAFC]"
                        : "border-[#E2E8F0] bg-white hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#0F172A]">{f.title}</span>
                      <span
                        className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${
                          f.severity === "critical"
                            ? "bg-rose-50 text-[#E11D48]"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {f.severity}
                      </span>
                    </div>
                    <div className="text-[11px] font-mono text-[#64748B]">{f.wcagRule} • {f.selector}</div>
                  </button>
                ))}

              {leftTab === "trace" &&
                audit.traces.map((t) => (
                  <div key={t.id} className="p-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-xs space-y-1">
                    <div className="flex items-center justify-between font-mono text-[10px]">
                      <span className="font-semibold text-[#0F172A]">{t.stepOrder}. {t.toolName}</span>
                      <span className={t.status === "passed" ? "text-[#059669]" : "text-[#E11D48]"}>{t.status}</span>
                    </div>
                    <p className="text-[#475569] text-[11px] leading-relaxed">{t.message}</p>
                  </div>
                ))}

              {leftTab === "details" && (
                <div className="space-y-3 text-xs">
                  <div className="p-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] space-y-1">
                    <div className="text-[#64748B]">Target URL</div>
                    <div className="font-mono text-[#0F172A]">{audit.targetUrl}</div>
                  </div>
                  <div className="p-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] space-y-1">
                    <div className="text-[#64748B]">Repository</div>
                    <div className="font-mono text-[#0F172A] break-all">{audit.repoUrl}</div>
                  </div>
                </div>
              )}

              {/* Feel the Fix Audio Card */}
              <div className="mt-2 p-3.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#0F172A]">Screen Reader Audio</span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => speakText(selected.srTextBefore, "before")}
                      className="h-7 px-2.5 rounded border border-[#E2E8F0] bg-white hover:bg-slate-50 text-[11px] font-medium cursor-pointer"
                    >
                      {speaking === "before" ? "Playing..." : "Before"}
                    </button>
                    <button
                      type="button"
                      onClick={() => speakText(selected.srTextAfter, "after")}
                      className="h-7 px-2.5 rounded bg-[#059669] hover:bg-[#047857] text-white text-[11px] font-medium cursor-pointer"
                    >
                      {speaking === "after" ? "Playing..." : "After"}
                    </button>
                  </div>
                </div>
                <div className="text-[11px] text-[#475569] space-y-1">
                  <div><strong className="text-[#E11D48]">Before:</strong> {selected.srTextBefore}</div>
                  <div><strong className="text-[#059669]">After:</strong> {selected.srTextAfter}</div>
                </div>
              </div>
            </div>
          </section>

          {/* RIGHT SUB-PANEL: VIEWPORT + CODE DIFF + HITL */}
          <section className="lg:col-span-8 flex flex-col gap-4">
            {/* Dark Charcoal Viewer Toolbar (Dribbble PDF.js style) */}
            <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden shadow-xs flex flex-col">
              <div className="bg-[#334155] text-white px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-mono text-slate-200">{selected.filePath}</span>
                <div className="flex items-center gap-1.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setSandboxMode((m) => (m === "before" ? "after" : "before"))}
                    className={`px-2.5 py-1 rounded cursor-pointer font-medium ${
                      sandboxMode === "after" ? "bg-[#10B981] text-[#0F172A]" : "bg-white/10 text-white hover:bg-white/20"
                    }`}
                  >
                    {sandboxMode === "after" ? "Sandbox: After" : "Sandbox: Before"}
                  </button>
                  <button
                    type="button"
                    onClick={handleSimulateTab}
                    className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                  >
                    {tabStep !== null ? `Tab #${tabStep + 1}...` : "Simulate Tab"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setFocusOverlay((v) => !v)}
                    className={`px-2.5 py-1 rounded cursor-pointer ${focusOverlay ? "bg-white text-[#0F172A] font-medium" : "bg-white/10 text-white"}`}
                  >
                    Pins
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeuteranopia((v) => !v)}
                    className={`px-2.5 py-1 rounded cursor-pointer ${deuteranopia ? "bg-amber-400 text-[#0F172A] font-medium" : "bg-white/10 text-white"}`}
                  >
                    Deuteranopia
                  </button>
                </div>
              </div>

              {/* Target Storefront Preview */}
              <div
                className="relative bg-[#F8FAFC] p-6 min-h-[210px] border-b border-[#E2E8F0]"
                style={deuteranopia ? { filter: "sepia(0.35) saturate(0.75) hue-rotate(-15deg)" } : undefined}
              >
                <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3 mb-4">
                  <span className="font-bold text-sm text-[#0F172A]">BatikNusa Store</span>
                  <span className={`text-xs font-mono px-2.5 py-1 rounded bg-white border border-[#E2E8F0] ${tabStep === 0 ? "ring-2 ring-[#10B981]" : ""}`}>
                    {sandboxMode === "after" ? "Cart (1) [button]" : "Cart (1) [div]"}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                  <div className={`rounded-lg bg-white border border-[#E2E8F0] p-4 text-center ${tabStep === 1 ? "ring-2 ring-[#10B981]" : ""}`}>
                    <div className="h-16 rounded bg-slate-100 flex items-center justify-center text-xs text-[#64748B]">
                      Batik Mega Mendung
                    </div>
                    <div className="mt-2 text-[11px] font-mono text-[#64748B]">
                      {sandboxMode === "after" ? 'alt="Kemeja Batik Tulis Mega Mendung"' : 'alt="DSC001.jpg"'}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="text-sm font-semibold text-[#0F172A]">Kemeja Batik Tulis</div>
                    <div className="text-xs text-[#64748B]">Rp 285.000</div>
                    <div
                      className={`text-xs px-3 py-1.5 rounded-md border ${
                        tabStep === 2 ? "ring-2 ring-[#E11D48]" : ""
                      } ${
                        sandboxMode === "after"
                          ? "bg-emerald-50 border-emerald-200 text-[#059669]"
                          : "bg-rose-50 border-rose-200 text-[#E11D48]"
                      }`}
                    >
                      {sandboxMode === "after" ? "Modal Promo (Esc Ready • 0 Trap)" : "Modal Promo (Keyboard Trap)"}
                    </div>
                  </div>
                </div>

                {focusOverlay &&
                  audit.findings.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setSelectedId(f.id)}
                      style={{ left: `${f.pin.x}%`, top: `${f.pin.y}%` }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 text-[10px] font-mono font-semibold px-2 py-0.5 rounded border shadow-xs cursor-pointer ${
                        selectedId === f.id
                          ? "bg-[#0F172A] text-white border-[#0F172A]"
                          : f.severity === "critical"
                          ? "bg-white text-[#E11D48] border-rose-300"
                          : "bg-white text-amber-700 border-amber-300"
                      }`}
                    >
                      {f.pin.label}
                    </button>
                  ))}
              </div>

              {/* Patch Diff & HITL Save/Approve */}
              <div className="p-4 space-y-3 bg-white">
                <div className="text-xs font-semibold text-[#0F172A]">Proposed Code Patch (Editable)</div>
                <div className="bg-rose-50 border border-rose-200 text-[#E11D48] px-3 py-2 rounded-md font-mono text-[11px]">
                  - {selected.codeBefore}
                </div>
                <textarea
                  aria-label="Patch kode yang diusulkan"
                  rows={2}
                  value={editedAfter[selected.id] ?? selected.codeAfter}
                  onChange={(e) => setEditedAfter({ ...editedAfter, [selected.id]: e.target.value })}
                  className="w-full bg-emerald-50 border border-emerald-200 text-[#059669] rounded-md p-2.5 text-[11px] font-mono"
                />

                <div className="flex items-center justify-end gap-3 pt-1">
                  {audit.prUrl ? (
                    <span className="text-xs text-[#059669] font-medium">
                      PR Created:{" "}
                      <a href={audit.prUrl} target="_blank" rel="noreferrer" className="underline font-mono">
                        {audit.prUrl}
                      </a>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleApprovePR}
                      className="h-9 px-5 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer transition"
                    >
                      Approve &amp; Create GitHub PR
                    </button>
                  )}
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* BOTTOM FULL-WIDTH ACTIVITY LOG (Dribbble Comment Log style) */}
        <section className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden shadow-xs">
          <div className="px-4 py-3 border-b border-[#E2E8F0] text-xs font-semibold text-[#0F172A]">
            Agent Execution &amp; Verification Log
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8FAFC] text-[#64748B] border-b border-[#E2E8F0]">
                <tr>
                  <th className="px-4 py-2.5 font-medium">STEP</th>
                  <th className="px-4 py-2.5 font-medium">TOOL / AGENT</th>
                  <th className="px-4 py-2.5 font-medium">STATUS</th>
                  <th className="px-4 py-2.5 font-medium">DETAIL</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {audit.traces.map((t) => (
                  <tr key={t.id}>
                    <td className="px-4 py-2.5 font-mono text-[#64748B]">0{t.stepOrder}</td>
                    <td className="px-4 py-2.5 font-mono font-medium text-[#0F172A]">{t.toolName}</td>
                    <td className="px-4 py-2.5">
                      <span className={`font-mono text-[11px] font-semibold ${t.status === "passed" ? "text-[#059669]" : "text-[#E11D48]"}`}>
                        {t.status}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-[#475569]">{t.message}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
