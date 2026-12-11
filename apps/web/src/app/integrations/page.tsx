"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Copy,
  Mail,
  Send,
  Terminal,
  Upload,
} from "lucide-react";
import { WorkspaceShell } from "@/components/WorkspaceShell";

export default function IntegrationsPage() {
  const [merchantSlug, setMerchantSlug] = useState("kedai-kopi-dramaga");
  const [webhookSecret, setWebhookSecret] = useState("");
  const [pjpProvider, setPjpProvider] = useState("GOPAY");
  const [rrn, setRrn] = useState("701122334455");
  const [amountIdr, setAmountIdr] = useState("75000");
  const [sending, setSending] = useState(false);
  const [webhookStatus, setWebhookStatus] = useState<number | null>(null);
  const [webhookLog, setWebhookLog] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedCurl, setCopiedCurl] = useState(false);

  useEffect(() => {
    fetch("/api/merchants", { cache: "no-store" })
      .then((r) => r.json())
      .then((json) => {
        const list = (json.merchants ?? []) as Array<{ slug: string; webhook_secret?: string }>;
        const active = list.find((m) => m.slug === merchantSlug) ?? list[0];
        if (active?.webhook_secret) setWebhookSecret(active.webhook_secret);
      })
      .catch(() => {});
  }, [merchantSlug]);

  const forwardEmail = `audit+${merchantSlug}@tilara.id`;

  async function handleSimulateWebhook(type: "pjp" | "pos") {
    setSending(true);
    setWebhookLog(null);
    try {
      const endpoint = type === "pjp" ? "/api/ingest/pjp" : "/api/ingest/pos";
      const payload =
        type === "pjp"
          ? {
              merchantSlug,
              rrn: rrn.trim(),
              pjpProvider,
              grossAmountIdr: Number(amountIdr) || 75000,
              mdrDeductedIdr: 0,
              orderCode: `ORD-WH-${rrn.slice(-4)}`,
            }
          : {
              merchantSlug,
              orderCode: `POS-WH-${Date.now().toString().slice(-5)}`,
              amountIdr: Number(amountIdr) || 75000,
              cashierName: "Dimas (Kasir Webhook)",
              pjpProvider,
            };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-tilara-api-key": webhookSecret,
        },
        body: JSON.stringify(payload),
      });
      setWebhookStatus(res.status);
      const json = await res.json();
      setWebhookLog(JSON.stringify(json, null, 2));
    } catch (err) {
      setWebhookStatus(500);
      setWebhookLog(
        JSON.stringify(
          { ok: false, error: err instanceof Error ? err.message : "Request gagal" },
          null,
          2
        )
      );
    } finally {
      setSending(false);
    }
  }

  function handleCopyEmail() {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(forwardEmail);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 1800);
    }
  }

  return (
    <WorkspaceShell
      title="Integrasi POS, QRIS & Mutasi Bank"
      subtitle="Sambungkan sumber transaksi toko Anda via Webhook API, Email Forwarder, atau Upload CSV"
      merchantSlug={merchantSlug}
      onMerchantChange={setMerchantSlug}
      topAction={
        <Link
          href="/dashboard"
          className="min-h-[40px] h-10 px-4 rounded-md bg-[#0B1120] hover:bg-[#1E293B] text-white text-sm font-medium inline-flex items-center gap-2"
        >
          Ke Dashboard <ArrowRight className="w-4 h-4" />
        </Link>
      }
    >
      <div className="space-y-6">
        {/* 3-Step Onboarding Strip */}
        <div className="bg-white border border-[#0B1120]/8 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="inline-flex items-center gap-1.5 text-[#059669] font-semibold">
              <CheckCircle2 className="w-4 h-4" /> 1. Akun Toko Siap
            </span>
            <span className="text-[#CBD5E1]">/</span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#065F46]">
              2. Sambungkan POS &amp; QRIS (Opsional)
            </span>
            <span className="text-[#CBD5E1]">/</span>
            <Link href="/dashboard" className="text-[#64748B] hover:text-[#0B1120]">
              3. Pantau Dashboard
            </Link>
          </div>
          <Link
            href="/dashboard"
            className="text-xs sm:text-sm font-medium text-[#059669] hover:underline"
          >
            Lewati untuk sekarang, masuk Mode Sandbox
          </Link>
        </div>

        {/* 3 Integration Channel Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Card 1: POS Kasir */}
          <div className="bg-white border border-[#0B1120]/8 rounded-xl p-6 space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#64748B]">
                  Jalur 1 · POS Kasir
                </span>
                <span className="text-xs font-medium text-[#059669]">
                  Webhook + CSV Aktif
                </span>
              </div>
              <h2 className="text-base font-semibold text-[#0B1120]">
                Moka, Majoo, Olsera, Kasir Pintar
              </h2>
              <p className="text-sm text-[#475569] leading-relaxed">
                POS modern mengirim transaksi lunas langsung ke endpoint JSON{" "}
                <code className="font-mono text-xs bg-[#F4F4F2] px-1.5 py-0.5 rounded">
                  /api/ingest/pos
                </code>
                , atau ekspor CSV harian saat tutup shift.
              </p>
            </div>
            <Link
              href="/audit"
              className="min-h-[42px] px-4 rounded-lg border border-[#0B1120]/12 hover:bg-[#F4F4F2] text-sm font-medium inline-flex items-center justify-center gap-2 transition"
            >
              <Upload className="w-4 h-4 text-[#059669]" /> Buka Upload CSV Shift
            </Link>
          </div>

          {/* Card 2: QRIS & PJP */}
          <div className="bg-white border border-[#0B1120]/8 rounded-xl p-6 space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#64748B]">
                  Jalur 2 · QRIS / PJP
                </span>
                <span className="text-xs font-medium text-[#059669]">
                  Webhook + Email
                </span>
              </div>
              <h2 className="text-base font-semibold text-[#0B1120]">
                GoPay, Midtrans, Xendit, DANA, ShopeePay
              </h2>
              <p className="text-sm text-[#475569] leading-relaxed">
                Terima callback RRN real-time ke{" "}
                <code className="font-mono text-xs bg-[#F4F4F2] px-1.5 py-0.5 rounded">
                  /api/ingest/pjp
                </code>{" "}
                atau aktifkan auto-forward email laporan settlement harian ke alamat khusus toko:
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="min-h-[42px] px-3.5 rounded-lg bg-[#F4F4F2] hover:bg-[#E2E8F0]/70 text-xs font-mono text-[#0B1120] inline-flex items-center justify-between gap-2 cursor-pointer transition"
            >
              <span className="inline-flex items-center gap-2 truncate">
                <Mail className="w-4 h-4 text-[#059669] shrink-0" />
                {forwardEmail}
              </span>
              <span className="inline-flex items-center gap-1 text-[#059669] font-sans font-semibold shrink-0">
                <Copy className="w-3.5 h-3.5" />
                {copiedEmail ? "Tersalin" : "Salin"}
              </span>
            </button>
          </div>

          {/* Card 3: Mutasi Bank SNAP BI */}
          <div className="bg-white border border-[#0B1120]/8 rounded-xl p-6 space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#64748B]">
                  Jalur 3 · Mutasi Bank
                </span>
                <span className="text-xs font-medium text-[#B45309]">
                  Simulasi Sandbox
                </span>
              </div>
              <h2 className="text-base font-semibold text-[#0B1120]">
                BCA, BRI, Mandiri, BNI (SNAP BI)
              </h2>
              <p className="text-sm text-[#475569] leading-relaxed">
                Pada versi produksi, mutasi rekening pencairan T+0/T+1/T+2 ditarik resmi melalui standar Open API <strong>SNAP BI</strong>. Di mode demo, gunakan CSV mutasi bank.
              </p>
            </div>
            <div className="text-xs font-mono px-3 py-2.5 rounded-lg bg-[#FCFCFA] border border-[#0B1120]/8 text-[#64748B]">
              Status: Sandbox aman (tanpa token bank asli)
            </div>
          </div>
        </div>

        {/* Live Webhook Ingest Simulator */}
        <section className="bg-white border border-[#0B1120]/8 rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-[#0B1120] inline-flex items-center gap-2">
                <Terminal className="w-4 h-4 text-[#059669]" />
                Uji Kirim Webhook Langsung ke PostgreSQL
              </h2>
              <p className="text-sm text-[#64748B] mt-0.5">
                Simulasikan POS atau PJP mengirim transaksi QRIS secara real-time tanpa upload CSV.
              </p>
            </div>
            <Link
              href="/cashier-check"
              className="text-sm font-medium text-[#059669] hover:underline"
            >
              Verifikasi hasil di Cek Cepat Kasir
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="wh-pjp" className="block text-xs font-medium text-[#475569]">
                Penyedia QRIS (PJP)
              </label>
              <select
                id="wh-pjp"
                value={pjpProvider}
                onChange={(e) => setPjpProvider(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-lg bg-white border border-[#0B1120]/15 text-sm"
              >
                <option value="GOPAY">GOPAY</option>
                <option value="BCA">BCA</option>
                <option value="DANA">DANA</option>
                <option value="SHOPEEPAY">SHOPEEPAY</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="wh-rrn" className="block text-xs font-medium text-[#475569]">
                Kode RRN (12 Digit)
              </label>
              <input
                id="wh-rrn"
                type="text"
                value={rrn}
                onChange={(e) => setRrn(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-lg bg-white border border-[#0B1120]/15 text-sm font-mono"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="wh-amount" className="block text-xs font-medium text-[#475569]">
                Nominal Transaksi (Rp)
              </label>
              <input
                id="wh-amount"
                type="number"
                value={amountIdr}
                onChange={(e) => setAmountIdr(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-lg bg-white border border-[#0B1120]/15 text-sm font-mono"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={sending}
              onClick={() => handleSimulateWebhook("pjp")}
              className="min-h-[44px] px-5 rounded-lg bg-[#059669] hover:bg-[#047857] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer transition"
            >
              <Send className="w-4 h-4" />
              {sending ? "Mengirim..." : "Simulasi Webhook PJP (/api/ingest/pjp)"}
            </button>
            <button
              type="button"
              disabled={sending}
              onClick={() => handleSimulateWebhook("pos")}
              className="min-h-[44px] px-5 rounded-lg border border-[#0B1120]/15 bg-white hover:bg-[#F4F4F2] disabled:opacity-60 text-[#0B1120] text-sm font-medium inline-flex items-center gap-2 cursor-pointer transition"
            >
              <Send className="w-4 h-4 text-[#059669]" />
              Simulasi Webhook POS (/api/ingest/pos)
            </button>
            <button
              type="button"
              onClick={() => {
                if (typeof navigator !== "undefined" && navigator.clipboard) {
                  navigator.clipboard.writeText(
                    `curl -X POST http://localhost:3000/api/ingest/pjp -H "Content-Type: application/json" -H "x-tilara-api-key: ${webhookSecret || "<API_KEY>"}" -d '{"merchantSlug":"${merchantSlug}","rrn":"${rrn}","pjpProvider":"${pjpProvider}","grossAmountIdr":${Number(amountIdr) || 75000}}'`
                  );
                  setCopiedCurl(true);
                  setTimeout(() => setCopiedCurl(false), 1800);
                }
              }}
              className="min-h-[44px] px-4 rounded-lg border border-[#0B1120]/15 bg-[#FCFCFA] hover:bg-[#F4F4F2] text-[#475569] text-sm font-medium inline-flex items-center gap-2 cursor-pointer transition"
            >
              <Copy className="w-4 h-4" />
              {copiedCurl ? "cURL Tersalin" : "Salin cURL"}
            </button>
          </div>

          {webhookLog && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-mono">
                <span
                  className={`px-2 py-0.5 rounded font-semibold ${
                    webhookStatus && webhookStatus < 300
                      ? "bg-[#ECFDF5] text-[#065F46]"
                      : "bg-[#FEF2F2] text-[#991B1B]"
                  }`}
                >
                  HTTP {webhookStatus ?? 200}
                </span>
                <span className="text-[#64748B]">Respons JSON langsung dari PostgreSQL</span>
              </div>
              <pre className="p-4 rounded-lg bg-[#070B14] text-[#00D492] text-xs font-mono overflow-x-auto leading-relaxed">
                {webhookLog}
              </pre>
            </div>
          )}
        </section>
      </div>
    </WorkspaceShell>
  );
}
