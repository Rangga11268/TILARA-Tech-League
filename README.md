# TILARA — Autonomous Web Accessibility Engineering Agent

> **Inspeksi • Perbaikan • Bukti**  
> **Tech League GDGoC IPB University 2026/2027** — Software Development Competition  
> **Tim:** `RiksaKarsa`

---

## Key Features
1. **Investigasi 3 Lapis (*Rule + Perilaku + Semantik Visual*):**
   - **Structural Scan (`axe-core`):** Mendeteksi pelanggaran standar WCAG 2.2 AA.
   - **Keyboard Journey Probe (Playwright):** Mensimulasikan navigasi `Tab`, `Shift+Tab`, `Enter`, dan `Esc` untuk menangkap *keyboard trap* serta tombol non-semantik (`<div onClick>`).
   - **Semantic Visual Audit (Gemini Vision):** Menangkap label/`alt` teks yang lolos scanner statis tetapi tidak bermakna (misal `alt="DSC001.jpg"`).
2. **Sandbox Proof-Gate (`0 Regression`):** Menguji ulang patch kode di sandbox terisolasi *sebelum* persetujuan manusia.
3. **"Feel the Fix" Simulator:** Pemutar audio *Screen Reader* (Before vs After) via Web Speech API + simulasi buta warna (*Deuteranopia*) & *Focus Order*.
4. **Human-in-the-Loop (HITL) & GitHub PR:** Developer meninjau *code diff*, menyunting label bila perlu, lalu klik **Approve & Create Pull Request**.

---

## Tech Stack
- **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS, Web Speech API (`apps/web`)
- **Agent & Browser Worker:** Node.js 22+, TypeScript, Playwright, `@axe-core/playwright`, `@google/genai` (`apps/worker`)
- **Database:** Supabase (PostgreSQL)
- **GitOps:** GitHub REST API (`@octokit/rest`)
- **Target Demo:** Toko Online Sintetis BatikNusa (`apps/demo-store`)

---

## System Prerequisites
- **Node.js** `>= 20.x` (disarankan `22.x`)
- **pnpm** `>= 9.x`
- **Docker** (untuk menjalankan Playwright + Chromium worker secara lokal/cloud)
- Akun **Supabase**, **Gemini API Key**, dan **GitHub Personal Access Token / OAuth**

---

## Variabel Lingkungan
Salin `.env.example` ke `.env.local` pada masing-masing app:

```env
# apps/web
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
WORKER_API_URL=http://localhost:4000

# apps/worker
GEMINI_API_KEY=your-gemini-api-key
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
GITHUB_TOKEN=your-github-pat
```

---

## Getting Started

```bash
# 1. Clone repositori
git clone https://github.com/Rangga11268/TILARA-Tech-League.git
cd TILARA-Tech-League

# 2. Install dependencies
pnpm install

# 3. Jalankan web & worker (development)
pnpm dev
```

---

## Usage Example
1. Buka aplikasi web `TILARA` di browser (`http://localhost:3000`).
2. Masukkan URL target (atau klik **`⚡ Coba pada BatikNusa Store`**) dan tautan repo GitHub.
3. Pantau **Live Agent Trace** saat agen menjalankan `axe-core`, simulasi keyboard `Tab/Esc`, Gemini Vision, dan verifikasi sandbox.
4. Dengarkan perbandingan audio **Before vs After**, tinjau *code diff*, lalu klik **`Approve & Create GitHub PR`**.

---

## Demo Credential
- **Akses Publik:** Halaman utama `/` dan hasil audit `/audit/[id]` dapat diakses **tanpa login**.
- **Demo Target URL:** `https://batiknusa-demo.vercel.app` *(akan tersedia setelah deployment tahap MVP)*.

---

## License & Acknowledgments
- **Lisensi:** MIT License.
- **Ucapan Terima Kasih:** Google Developer Group on Campus (GDGoC) IPB University, Deque (`axe-core`), Microsoft (`Playwright`), dan Google (`Gemini API`).
