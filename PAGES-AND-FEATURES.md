# Spesifikasi Halaman & Fitur Detail — TILARA

Disusun berdasarkan riset pola UI/UX terbaik dari **Stark**, **Deque axe DevTools**, **Sentry**, dan **WebAIM WAVE**, disesuaikan dengan **4 Pilar Wajib AI Agent Tech League 2026** dan target demo **90 detik – 3 menit**.

---

## Peta Halaman (*Sitemap*)

| Rute | Nama Halaman | Fungsi Utama |
| :--- | :--- | :--- |
| `/` | **Landing & Instant Audit Input** | Input URL tanpa login + tombol 1-klik *"Uji BatikNusa Demo"* + 3-step cara kerja. |
| `/audit/[id]` | **Main Inspector Workspace** | Layar kerja utama: Visual Viewport, *Feel the Fix* Audio, Live Agent Trace, & HITL Code Diff. |
| `/history` | **Audit History & Reports** | Daftar riwayat audit, grafik tren skor (*Before → After*), & ekspor laporan PDF/JSON. |
| `/demo-store` *(atau subdomain)* | **BatikNusa Store (Target Demo)** | Toko online sintetis dengan 3 jebakan WCAG nyata untuk demo anti-gagal. |

---

## 1. Halaman `/` — Landing & Instant Audit Input
*(Mengadopsi pola **Zero-Friction** WebAIM WAVE + kejelasan **Stark**)*

- **Header:** Logo `TILARA` + link ke `Workspace`, `History`, dan `Demo Store`.
- **Hero Section:**
  - Headline: *"Inspeksi. Perbaikan. Bukti."*
  - **Form Audit Instan (Tanpa Login):**
    - Input 1: `Target URL` (contoh: `https://batiknusa-demo.vercel.app`)
    - Input 2 (Opsional): `GitHub Repo` (contoh: `riksakarsa/batiknusa-store`)
    - Tombol Utama: **`▶ Run Autonomous Audit`**
    - Tombol Cepat (1-Klik Demo): **`⚡ Coba pada BatikNusa Store`** (langsung mengisi URL & Repo demo untuk presentasi).
- **3 Kartu Pilar Singkat:** `1. Rule + Keyboard + Vision` → `2. Sandbox 0-Regresi` → `3. Feel the Fix & GitHub PR`.

---

## 2. Halaman `/audit/[id]` — Main Inspector Workspace
*(Mengadopsi layout **Stark + WAVE + Sentry** dalam 3-Panel Split Screen)*

### A. Top Bar (Status & Skor)
- Breadcrumb URL target + status job (`Running` / `Awaiting Human Approval` / `PR Created`).
- **Score Pill:** `Before: 54%` → `Verified After: 96%` + badge **`0 Regression`**.

### B. Panel Kiri — Visual Viewport & *"Feel the Fix"*
- **Toolbar Simulasi:**
  - Toggle **`Focus Order`** (menampilkan garis & nomor urutan tombol `Tab` di atas gambar).
  - Toggle **`Deuteranopia`** (filter simulasi buta warna hijau-merah).
  - Toggle **`Styles: ON/OFF`** (ala WAVE, melihat urutan baca linear tanpa CSS).
- **Interactive Screenshot / Sandbox Canvas:**
  - Menampilkan tangkapan layar halaman target dengan **pin nomor pelanggaran** (Merah = Critical/Keyboard Trap, Kuning = Warning/Semantic Alt).
  - Klik pin di gambar → otomatis menyorot kartu temuan & baris diff di panel kanan.
- **Kartu *"Feel the Fix"* (Screen Reader Audio Simulator):**
  - Menggunakan **Web Speech API (`lang: 'id-ID'`)** untuk membacakan *Accessibility Tree* **Before** vs **After** secara langsung.

### C. Panel Tengah — Live Agent Trace *(Kunci Bobot 25%–30%)*
- Menampilkan log eksekusi agen secara *real-time* (streaming/polling dari Supabase):
  1. `PLANNER`: Memecah tujuan menjadi 4 sub-tugas.
  2. `TOOL: run_axe_audit`: Menemukan pelanggaran struktural WCAG 2.2.
  3. `TOOL: run_headless_keyboard_sim`: Menekan `Tab`/`Esc` → mendeteksi *keyboard trap*.
  4. `TOOL: inspect_accessibility_tree`: Membaca label kosong via CDP.
  5. `TOOL: analyze_visual_context`: Gemini Vision menulis `alt` Bahasa Indonesia.
  6. `TOOL: verify_sandbox_patch`: Menguji ulang patch di sandbox (< 5 detik) → **`Passed (0 Regresi)`**.

### D. Panel Kanan — Issue List, Code Diff, & HITL Gate
- **Tab Filter:** `All` | `Keyboard Trap` | `Semantic Vision` | `WCAG Rule`.
- **Kartu Temuan:** Severity, kriteria WCAG (misal `2.1.2 No Keyboard Trap`), nama file komponen (`src/components/PromoModal.tsx`).
- **Side-by-Side / Inline Code Diff:** Baris merah (kode lama) vs hijau (patch agen), dilengkapi **kolom edit manual** jika developer ingin menyempurnakan teks `alt` / `aria-label` sebelum disetujui.
- **Human-in-the-Loop (HITL) Action Bar:**
  - Tombol **`Tolak`** (abaikan patch ini).
  - Tombol Utama **`✔ Approve & Create GitHub PR`** → memicu `create_github_pr` dan menampilkan link PR GitHub nyata.

---

## 3. Halaman `/history` — Audit History & Compliance Reports
*(Mengadopsi **Stark Compliance Center** & **Deque DevHub**)*

- **Tabel Riwayat Audit:** Tanggal, URL/Repo, Skor Awal, Skor Akhir, Status PR, dan tombol buka ulang `/audit/[id]`.
- **Ekspor Laporan:** Tombol **`Download PDF Report`** & **`Export JSON`** untuk kebutuhan dokumentasi tim/klien.

---

## 4. Halaman `/demo-store` — BatikNusa Store (Target Demo Anti-Gagal)
- Toko online batik sintetis dengan **3 jebakan disengaja**:
  1. **Modal Promo (`Keyboard Trap`):** Fokus `Tab` berputar di dalam modal, tombol `Esc` tidak berfungsi.
  2. **Tombol Keranjang (`<div onClick>`):** Tidak punya `aria-label`, tidak bisa ditekan `Enter`.
  3. **Foto Produk (`alt="DSC001.jpg"`):** Lolos cek `alt` kosong, tapi tidak bermakna bagi tunanetra + tombol kontras rendah.
