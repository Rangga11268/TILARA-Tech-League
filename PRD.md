# Product Requirements Document (PRD) — TILARA

**Nama Produk:** `TILARA` (*Find. Fix. Prove.*)  
**Kompetisi:** Tech League GDGoC IPB University 2026/2027 — Cabang Software Development  
**Tema Resmi:** *"Agentic Era: Human-AI Collaboration in the Digital Economy"*  
**Platform:** Web Application (Desktop-First Inspector, Mobile-Responsive)

---

## 1. Visi & Posisi Produk
**TILARA** adalah **Autonomous Web Accessibility Engineering & Verification Agent** yang membantu tim pengembang produk digital menemukan cacat aksesibilitas nyata (baik struktural maupun perilaku interaktif), menyusun perbaikan kode sumber secara otonom, membuktikan nol regresi di sandbox, hingga membuka GitHub Pull Request setelah disetujui manusia.

> **Kesesuaian Tema Guidebook (Hal. 4):** Mendukung peningkatan produktivitas tim engineering sekaligus melahirkan layanan ekonomi digital yang lebih inklusif dan membuka akses ekonomi bagi penyandang disabilitas.

---

## 2. Definisi Masalah & Pelanggan Utama (Syarat Guidebook)

### 1 Pelanggan Utama
**Tim Engineering / Pengembang Produk Digital (E-Commerce D2C, Startup SaaS, & Agensi Web)** yang mengelola aplikasi web & repositori GitHub, namun tidak memiliki waktu maupun spesialis aksesibilitas khusus.

### 1 Masalah Utama
Website transaksi ekonomi digital (seperti etalase & checkout toko online) gagal diakses oleh penyandang disabilitas karena cacat aksesibilitas interaktif, sementara **scanner statis biasa (`axe-core` / Lighthouse) hanya mendeteksi ~57% masalah WCAG** (buta terhadap *keyboard trap* dan `alt` teks yang tidak bermakna) dan **hanya berhenti pada daftar laporan tanpa memperbaiki kode**.

### Bukti Data Pendukung (Indonesia & Industri)
1. **Populasi Disabilitas Produktif:** Data Susenas BPS mencatat **22,5 – 23,3 juta penyandang disabilitas** di Indonesia (~8%–9% populasi), dengan **17 juta di antaranya berada pada usia produktif**.
2. **Kondisi Web Lokal:** Studi terhadap **41 portal siber Indonesia** menunjukkan **100% situs memiliki pelanggaran WCAG 2.0 Level AA** (rata-rata 635 error/situs), dan studi portal berita nasional menemukan hambatan navigasi keyboard sebagai kendala paling dominan bagi tunanetra.
3. **Batas Teknis Scanner Konvensional (*The 57% Ceiling*):** Laporan Deque menunjukkan tool otomatis statis rata-rata hanya menangkap **~57% volume isu aksesibilitas**.

---

## 3. Pemenuhan 4 Pilar Wajib AI Agent (Guidebook Hal. 6)

| Pilar Wajib Guidebook | Implementasi Nyata di `TILARA` |
| :--- | :--- |
| **1. Beyond Text Generation** | Agen tidak membalas lewat chat teks; agen mengendalikan browser Chromium, mengedit kode sumber di sandbox, memutar simulasi suara Screen Reader, dan membuka Pull Request GitHub. |
| **2. Tool Calling / Action Execution** | Memanggil 6+ tools terprogram: `run_axe_audit`, `run_headless_keyboard_sim`, `inspect_accessibility_tree`, `analyze_visual_context`, `verify_sandbox_patch`, dan `create_github_pr`. |
| **3. Reasoning & Task Decomposition** | Planner Agent memecah tujuan (*"Loloskan halaman checkout ke WCAG 2.2 AA"*) menjadi sub-tugas audit statis, simulasi keyboard, audit semantik visual, pemetaan file sumber, dan verifikasi sandbox. |
| **4. Human-in-the-Loop (HITL)** | Agen **dilarang** mengubah repositori produksi tanpa izin. Developer memeriksa bukti video/screenshot fokus, mendengar audio *Before vs After*, mengedit label bila perlu, lalu menekan **"Approve & Create Pull Request"**. |

---

## 4. Fitur Utama MVP (Scope 30 Hari menuju Code Freeze 6 Jan)

### F1. Dual Input Target
- **Mode A — Live URL Sandbox:** Masukkan URL halaman web mana saja (termasuk toko online sintetis demo atau URL dari juri saat Q&A).
- **Mode B — GitHub Repository Mode:** Tautkan repo GitHub publik/OAuth untuk pemetaan elemen DOM ke file komponen (`src/components/...`) dan pembuatan PR nyata.

### F2. Investigasi 3 Lapis (*Rule + Perilaku + Semantik Visual*)
- **Lapis 1 (Struktural):** Scan WCAG 2.2 dengan `axe-core` (kontras warna, label form, hierarki heading, `alt` kosong).
- **Lapis 2 (Perilaku Interaktif):** Playwright menekan `Tab`, `Shift+Tab`, `Enter`, `Esc` secara berurutan untuk mendeteksi **keyboard trap** dan elemen `<div onClick>` yang tidak bisa diakses keyboard.
- **Lapis 3 (Semantik Visual):** Gemini Multimodal memeriksa apakah `alt` teks atau `aria-label` yang sudah ada bermakna secara visual (menangkap `alt="DSC001.jpg"` atau tombol ikon `"btn-1"`).

### F3. Live Agent Trace & Surgical Code Patcher
- Panel *real-time* menampilkan langkah berpikir & *tool calling* agen secara transparan.
- Agen menghasilkan patch kode minimal untuk **5 kategori perbaikan prioritas MVP**:
  1. Missing / meaningless `alt` text (diperbaiki via Gemini Vision).
  2. Unlabeled icon buttons & form inputs (`aria-label` / `<label>`).
  3. Insufficient color contrast (penyesuaian token warna CSS >= 4.5:1).
  4. Non-semantic clickable `<div>` & modal *keyboard trap* (`role="dialog"`, `Esc` handler, focus management).
  5. Heading hierarchy & missing `:focus-visible` indicator.

### F4. Sandbox Proof-Gate (Verifikasi Pra-Approval)
- Sebelum masuk gerbang persetujuan manusia, worker menerapkan patch pada salinan sandbox lokal dan **menjalankan ulang `axe-core` + `Tab` probe** dalam < 5 detik untuk membuktikan skor naik dan **0 regresi**.

### F5. "Feel the Fix" — Simulasi Pengalaman Disabilitas
- **Screen Reader Audio Simulator (Web Speech API):** Memutar pembacaan *Accessibility Tree* **Before vs After** langsung di browser (contoh: *"Gambar, DSC001.jpg"* → *"Batik Tulis Mega Mendung"*).
- **Visual Impairment & Focus Overlay:** Toggle satu klik untuk melihat mode **Buta Warna (Deuteranopia)** dan urutan garis fokus `Tab`.

### F6. Human-in-the-Loop Approval & GitHub PR Creator
- Side-by-side *code diff* dengan opsi sunting manual teks `alt` / `aria-label`.
- Klik **"Approve & Create Pull Request"** → membuat branch baru, commit kode, dan membuka PR GitHub lengkap dengan tabel ringkasan audit WCAG.

---

## 5. Skenario Target Demo Anti-Gagal (`apps/demo-store`)
Untuk menjamin kelancaran **Video Single-Take (90s–3m)** dan **Live Demo Final (10 menit)**, disiapkan 1 situs **Toko Online Batik Sintetis** berisi 3 jebakan nyata yang gagal ditangkap sempurna oleh scanner biasa:
1. **Modal Promo dengan Keyboard Trap:** Fokus `Tab` berputar di dalam modal dan tombol `Esc` tidak menutupnya (*lolos dari scan statis `axe-core`*).
2. **Tombol Ikon Keranjang `<div onClick>`:** Tidak punya `aria-label` dan tidak merespons `Enter`.
3. **Foto Produk dengan `alt="DSC001.jpg"`:** Secara teknis punya atribut `alt` (lolos dari cek *"missing alt"* dasar), tetapi tidak bermakna bagi tunanetra.

---

## 6. Kriteria Keberhasilan (Definition of Done)
- Skor `axe-core` + *Keyboard Journey* pada `apps/demo-store` meningkat terukur (mis. dari < 60% menjadi >= 95%) setelah patch sandbox.
- Seluruh alur *Input → 3-Layer Investigation → Sandbox Proof → HITL Approve → GitHub PR* selesai dalam **< 45 detik** untuk 1 halaman demo.
- Berjalan stabil tanpa crash selama rekaman *single-take* 90s–3m dan live demo 10 menit via Zoom.
