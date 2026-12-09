export interface AgentTraceStep {
  id: string;
  stepOrder: number;
  phase: "plan" | "tool_call" | "sandbox_verify" | "hitl";
  toolName: string;
  message: string;
  status: "running" | "passed" | "flagged";
}

export interface Finding {
  id: string;
  layer: "axe_core" | "keyboard_sim" | "vision_semantic";
  severity: "critical" | "warning";
  title: string;
  selector: string;
  wcagRule: string;
  filePath: string;
  srTextBefore: string;
  srTextAfter: string;
  codeBefore: string;
  codeAfter: string;
  pin: { x: number; y: number; label: string };
}

export interface AuditRecord {
  id: string;
  targetUrl: string;
  repoUrl: string;
  status: "awaiting_approval" | "pr_created";
  scoreBefore: number;
  scoreAfter: number;
  prUrl?: string;
  createdAt: string;
  traces: AgentTraceStep[];
  findings: Finding[];
}

export const DEMO_AUDIT: AuditRecord = {
  id: "batiknusa-demo",
  targetUrl: "/demo-store",
  repoUrl: "https://github.com/Rangga11268/TILARA-Tech-League",
  status: "awaiting_approval",
  scoreBefore: 54,
  scoreAfter: 96,
  createdAt: "2026-12-09 04:40 WIB",
  traces: [
    { id: "t1", stepOrder: 1, phase: "plan", toolName: "PLANNER", message: "Memecah audit checkout menjadi 4 sub-tugas paralel.", status: "passed" },
    { id: "t2", stepOrder: 2, phase: "tool_call", toolName: "run_axe_audit", message: "Menemukan 2 pelanggaran kontras & label kosong pada DOM.", status: "flagged" },
    { id: "t3", stepOrder: 3, phase: "tool_call", toolName: "run_headless_keyboard_sim", message: "Keyboard Trap terdeteksi pada #promo-modal (Tab ke-4 terkunci, Esc gagal).", status: "flagged" },
    { id: "t4", stepOrder: 4, phase: "tool_call", toolName: "analyze_visual_context", message: "alt='DSC001.jpg' tidak bermakna -> disusun alt kontekstual Bahasa Indonesia.", status: "flagged" },
    { id: "t5", stepOrder: 5, phase: "sandbox_verify", toolName: "verify_sandbox_patch", message: "Patch diuji ulang di sandbox: 0 Regresi, skor naik 54% -> 96%.", status: "passed" },
  ],
  findings: [
    {
      id: "f1",
      layer: "keyboard_sim",
      severity: "critical",
      title: "Keyboard Trap pada Modal Promo",
      selector: "#promo-modal",
      wcagRule: "2.1.2 No Keyboard Trap",
      filePath: "apps/web/src/app/demo-store/page.tsx",
      srTextBefore: "Dialog tidak terbaca. Fokus terjebak di tombol Tutup, tombol Escape tidak merespons.",
      srTextAfter: "Dialog Promo Akhir Tahun. Tekan Escape untuk menutup dan kembali ke tombol sebelumnya.",
      codeBefore: `<div id="promo-modal" className="modal">`,
      codeAfter: `<div id="promo-modal" role="dialog" aria-modal="true" aria-labelledby="promo-title" onKeyDown={handleEsc}>`,
      pin: { x: 72, y: 36, label: "#1 Keyboard Trap" },
    },
    {
      id: "f2",
      layer: "axe_core",
      severity: "critical",
      title: "Tombol Keranjang Non-Semantik (<div onClick>)",
      selector: "#cart-trigger",
      wcagRule: "4.1.2 Name, Role, Value",
      filePath: "apps/web/src/app/demo-store/page.tsx",
      srTextBefore: "Elemen dapat diklik, tidak berlabel, tidak dapat diakses dengan tombol Tab.",
      srTextAfter: "Tombol, Buka keranjang belanja, 1 item.",
      codeBefore: `<div id="cart-trigger" onClick={openCart}><CartIcon /></div>`,
      codeAfter: `<button id="cart-trigger" type="button" aria-label="Buka keranjang belanja" onClick={openCart}><CartIcon aria-hidden="true" /></button>`,
      pin: { x: 84, y: 12, label: "#2 Unlabeled div" },
    },
    {
      id: "f3",
      layer: "vision_semantic",
      severity: "warning",
      title: "Alt Text Produk Tidak Bermakna (DSC001.jpg)",
      selector: "img[alt='DSC001.jpg']",
      wcagRule: "1.1.1 Non-text Content",
      filePath: "apps/web/src/app/demo-store/page.tsx",
      srTextBefore: "Gambar, DSC001.jpg.",
      srTextAfter: "Gambar, Kemeja Batik Tulis Mega Mendung warna biru indigo.",
      codeBefore: `<img src="/batik.jpg" alt="DSC001.jpg" />`,
      codeAfter: `<img src="/batik.jpg" alt="Kemeja Batik Tulis Mega Mendung warna biru indigo" />`,
      pin: { x: 26, y: 28, label: "#3 Bad Alt Text" },
    },
  ],
};
