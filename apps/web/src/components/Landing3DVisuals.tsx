"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, CheckCircle2, Layers, Lock, ShieldCheck } from "lucide-react";

/* ==================== 1. 60FPS 3D PERSPECTIVE HORIZON CANVAS (Opero / Stripe Style) ==================== */
export function Hero3DBackdropCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;
    let time = 0;

    function resize() {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = canvas.offsetWidth * dpr;
      canvas.height = canvas.offsetHeight * dpr;
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize);

    function draw() {
      if (!canvas || !ctx) return;
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      ctx.clearRect(0, 0, w, h);

      // 3D perspective undulating dot-wave grid across lower 65% of hero
      const cols = 38;
      const rows = 20;
      const horizonY = h * 0.34;
      const spreadX = w * 1.45;

      for (let r = 0; r < rows; r++) {
        const depth = (r + 1) / rows; // 0.05 (far) -> 1.0 (near)
        const perspectiveScale = 0.28 + depth * 0.92;
        const baseY = horizonY + Math.pow(depth, 1.45) * (h * 0.68);

        for (let c = 0; c < cols; c++) {
          const normX = c / (cols - 1) - 0.5;
          const wave =
            Math.sin(c * 0.32 + time * 0.9 + r * 0.25) * 14 * depth +
            Math.cos(c * 0.18 - time * 0.6) * 8 * depth;

          const x = w * 0.5 + normX * spreadX * perspectiveScale;
          const y = baseY + wave;

          const alpha = Math.min(0.65, 0.08 + depth * 0.48);
          const isHighlight = (c + r) % 7 === 0;
          ctx.fillStyle = isHighlight
            ? `rgba(0, 212, 146, ${alpha})`
            : `rgba(148, 163, 184, ${alpha * 0.45})`;
          ctx.beginPath();
          ctx.arc(x, y, isHighlight ? 1.8 * perspectiveScale : 1.1 * perspectiveScale, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (!reducedMotion) {
        time += 0.014;
        rafId = requestAnimationFrame(draw);
      }
    }

    draw();
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none opacity-80"
    />
  );
}

/* ==================== 2. 3D MOUSE-TILT + SPECULAR GLASS WRAPPER ==================== */
export function Tilt3DContainer({ children }: { children: React.ReactNode }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 20 });

  function handleMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width; // 0..1
    const py = (e.clientY - rect.top) / rect.height; // 0..1
    const ry = (px - 0.5) * 5.5;
    const rx = (0.5 - py) * 4.0;
    setTilt({ rx, ry, gx: px * 100, gy: py * 100 });
  }

  function handleLeave() {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 20 });
  }

  return (
    <div
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ perspective: "1400px" }}
      className="relative"
    >
      <div
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transition: "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)",
          transformStyle: "preserve-3d",
        }}
        className="relative rounded-xl"
      >
        {/* Subtle cursor-following specular sheen */}
        <div
          aria-hidden="true"
          style={{
            background: `radial-gradient(500px circle at ${tilt.gx}% ${tilt.gy}%, rgba(0, 212, 146, 0.14), transparent 60%)`,
          }}
          className="pointer-events-none absolute -inset-px rounded-xl z-10"
        />
        {children}
      </div>
    </div>
  );
}

/* ==================== 3. INTERACTIVE 3D ISOMETRIC 3-LAYER RECONCILIATION STACK ==================== */
const ISO_LAYERS = [
  {
    id: "pos",
    badge: "LAPIS A • CATATAN KASIR",
    title: "Log Pesanan POS Toko",
    metric: "8 Order • Rp 1.335.000",
    desc: "Merekam jam transaksi, nama kasir, metode QRIS, dan klaim refund tunai laci secara real-time.",
    accent: "#0B1120",
    border: "border-[#0B1120]/20",
    bg: "bg-white",
  },
  {
    id: "pjp",
    badge: "LAPIS B • MULTI-PJP & BI MDR",
    title: "GoPay, BCA, DANA, ShopeePay",
    metric: "7 RRN Terverifikasi • Tarif BI Okt 2026",
    desc: "Memvalidasi kode RRN asli dan mengaudit potongan MDR (0% <= Rp100rb UKM / <= Rp500rb UMi).",
    accent: "#059669",
    border: "border-[#059669]/40",
    bg: "bg-[#F0FDFA]",
  },
  {
    id: "bank",
    badge: "LAPIS C • MUTASI REKENING",
    title: "Rekening Bank Merchant (T+1/T+2)",
    metric: "Rp 864.911 Cair • 1 Dana T+2 Tertahan",
    desc: "Memastikan uang bersih benar-benar masuk ke rekening pemilik, atau otomatis membuat PDF Surat Sengketa.",
    accent: "#0F766E",
    border: "border-[#0F766E]/40",
    bg: "bg-[#ECFDF5]",
  },
] as const;

export function Isometric3WayStack() {
  const [activeLayer, setActiveLayer] = useState<string>("pjp");
  const current = ISO_LAYERS.find((l) => l.id === activeLayer) ?? ISO_LAYERS[1];

  return (
    <div className="bg-white border border-[#0B1120]/10 rounded-2xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center overflow-hidden">
      {/* Left: True CSS 3D Isometric Stacked Planes */}
      <div className="lg:col-span-6 flex items-center justify-center py-6 sm:py-12 relative overflow-hidden">
        <div
          className="relative w-[240px] sm:w-[320px] h-[230px] sm:h-[250px]"
          style={{ perspective: "1100px" }}
        >
          {ISO_LAYERS.map((layer, idx) => {
            const isActive = layer.id === activeLayer;
            const translateZ = (2 - idx) * 52 + (isActive ? 14 : 0);
            const translateY = idx * 46 - (isActive ? 6 : 0);

            return (
              <button
                key={layer.id}
                type="button"
                onClick={() => setActiveLayer(layer.id)}
                style={{
                  transform: `translateY(${translateY}px) rotateX(54deg) rotateZ(-32deg) translateZ(${translateZ}px)`,
                  transition: "transform 320ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 320ms ease",
                }}
                className={`absolute inset-x-0 top-2 h-32 rounded-xl border-2 p-4 text-left cursor-pointer ${
                  layer.bg
                } ${layer.border} ${
                  isActive
                    ? "shadow-[0_22px_45px_-12px_rgba(5,150,105,0.45)] ring-2 ring-[#059669]"
                    : "shadow-[0_14px_30px_-10px_rgba(11,17,32,0.18)] opacity-90 hover:opacity-100"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[9px] font-bold tracking-wider text-[#059669]">
                    {layer.badge}
                  </span>
                  <Layers className="w-3.5 h-3.5 text-[#0B1120]/60" />
                </div>
                <div className="text-xs font-bold text-[#0B1120] mt-1.5">{layer.title}</div>
                <div className="text-[10px] font-mono text-[#475569] mt-1">{layer.metric}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: Interactive Layer Inspector */}
      <div className="lg:col-span-6 space-y-5">
        <div className="space-y-2">
          <h3 className="font-serif text-3xl text-[#0B1120]">
            Tiga lapisan data yang diaudit bersamaan dalam hitungan detik.
          </h3>
        </div>

        <div className="flex flex-wrap gap-2">
          {ISO_LAYERS.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => setActiveLayer(l.id)}
              className={`min-h-[44px] sm:h-9 px-3.5 rounded-md text-xs font-medium border transition cursor-pointer ${
                activeLayer === l.id
                  ? "bg-[#0B1120] text-white border-[#0B1120]"
                  : "bg-[#FCFCFA] text-[#475569] border-[#0B1120]/10 hover:text-[#0B1120]"
              }`}
            >
              {l.title}
            </button>
          ))}
        </div>

        <div className="p-5 rounded-xl bg-[#FCFCFA] border border-[#0B1120]/8 space-y-2">
          <div className="font-mono text-[11px] font-semibold text-[#059669]">
            {current.badge}
          </div>
          <div className="text-base font-semibold text-[#0B1120]">{current.title}</div>
          <div className="font-mono text-xs text-[#0B1120] bg-white inline-block px-2.5 py-1 rounded border border-[#0B1120]/8">
            {current.metric}
          </div>
          <p className="text-xs text-[#475569] leading-relaxed pt-1">{current.desc}</p>
        </div>
      </div>
    </div>
  );
}

/* ==================== 4. 3D OBSIDIAN-EMERALD VAULT SCULPTURE (CSS 3D Hardware Minimalism) ==================== */
export function Vault3DSculpture() {
  return (
    <div className="relative h-64 flex items-center justify-center" style={{ perspective: "900px" }}>
      {/* Outer Orbital Ring */}
      <div
        className="w-48 h-48 rounded-full border border-[#00D492]/30 flex items-center justify-center relative animate-[spin_22s_linear_infinite]"
        style={{ transformStyle: "preserve-3d" }}
      >
        <span className="w-2.5 h-2.5 rounded-full bg-[#00D492] absolute -top-1.5 shadow-[0_0_14px_#00D492]" />
        <span className="w-2 h-2 rounded-full bg-white/70 absolute -bottom-1" />
      </div>

      {/* Inner Tilted Glass Vault Core */}
      <div
        className="absolute w-32 h-32 rounded-2xl border border-[#00D492]/40 bg-gradient-to-br from-[#0F2924]/90 via-[#0B1120]/95 to-[#064E3B]/80 shadow-[0_24px_60px_rgba(0,212,146,0.22)] flex flex-col items-center justify-center gap-1.5 backdrop-blur-md"
        style={{
          transform: "rotateX(16deg) rotateY(-18deg)",
        }}
      >
        <ShieldCheck className="w-8 h-8 text-[#00D492]" />
        <div className="font-mono text-[10px] tracking-widest text-white/90 font-semibold">
          BIGINT + RLS
        </div>
        <div className="flex items-center gap-1 text-[9px] font-mono text-[#00D492]">
          <Lock className="w-2.5 h-2.5" /> 0% HALUSINASI
        </div>
      </div>
    </div>
  );
}
