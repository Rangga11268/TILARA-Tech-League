# Rencana Eksekusi — TILARA (Tech League GDGoC IPB 2026/2027)

**Proyek:** **TILARA** — *Find. Fix. Prove.* (Autonomous Web Accessibility Engineering & Verification Agent)  
**Cabang:** Software Development Competition  
**Tema:** *"Agentic Era: Human-AI Collaboration in the Digital Economy"*  
**Target Mutlak:** Semua 7 berkas Preliminary terunggah sebelum **Code Freeze: 6 Januari 2027, 23:59 WIB** *(target internal selesai: 4 Januari 2027)*.

---

## Ringkasan Timeline Resmi (WIB / UTC+7)

| Tanggal | Tahap | Catatan Kritis |
| :--- | :--- | :--- |
| **7 Des (14:00) – 9 Des 2026 (23:59)** | **Early Bird Registration** | **Rp69.000/tim** (2–4 orang, tidak boleh solo). |
| **10 Des 2026 – 4 Jan 2027 (23:59)** | Reguler Registration | Rp79.000/tim (non-refundable). |
| **7 Des 2026 – 6 Jan 2027** | **Masa Pengerjaan Produk** | **30 hari** efektif menuju Code Freeze. |
| **6 Jan 2027 (23:59 WIB)** | **Deadline Preliminary & CODE FREEZE** | Telat 1 menit = ditolak sistem. Kode, arsitektur, & fitur inti **dikunci**. |
| **7 – 10 Jan 2027** | Seleksi Tahap Preliminary | Penjurian berkas + smoke test live URL. |
| **11 Jan 2027** | Pengumuman Finalis (Top 5) | Wajib konfirmasi kehadiran paling lambat **11 Jan, 23:59 WIB**. |
| **11 – 19 Jan 2027 (23:59 WIB)** | **Voting Juara Favorit** | Di IG `@gdgoc.ipb` memakai Poster & QR Code preview tanpa login. |
| **12 Jan 2027** | Technical Meeting Finalis | Online via Zoom. |
| **12 – 16 Jan 2027** | Persiapan Pitch Deck & Live Demo | Hanya boleh maintenance/redeploy commit yang sama + bikin deck. |
| **16 Jan 2027 (23:59 WIB)** | **Deadline Pitch Deck Final** | PDF / PPTX (durasi presentasi maks 10 menit). |
| **17 Jan 2027** | **Presentasi & Live Demo Final** | Online via Zoom (10 menit demo + 10 menit Q&A). |
| **20 Jan 2027** | Pengumuman Juara | Keputusan dewan juri bersifat final. |
| **30 Jan 2027** | **Awarding & Talk Show (Offline)** | Wajib kirim min. 1 perwakilan tim (jika absen, hadiah hangus). |

---

## Fase 1 — Administrasi Tim, Early Bird, & Fondasi Teknis (7 – 10 Des 2026)

### Administrasi Wajib (Deadline Early Bird: 9 Des, 23:59 WIB)
- [ ] Bentuk tim **2–4 orang** (boleh lintas jurusan/kampus/SMA/SMK).
- [ ] Kumpulkan berkas tiap anggota:
  - [ ] KTM / Kartu Pelajar / Surat Keterangan Aktif.
  - [ ] Screenshot follow Instagram `@gdgoc.ipb`.
  - [ ] Bukti upload Twibbon (`https://ipb.link/twibbon-tech-league`) tag `@gdgoc.ipb`.
- [ ] Ketua tim daftar & bayar **Rp69.000** (QRIS lebih hemat biaya layanan) di Dashboard Peserta.

### Setup Teknis Awal
- [ ] Siapkan monorepo (`apps/web`, `apps/worker`, `apps/demo-store`) & repo GitHub publik.
- [ ] Setup Supabase (PostgreSQL) & Gemini API key (`@google/genai`).
- [ ] Setup Docker lokal untuk `apps/worker` (Node.js + TypeScript + Playwright + `@axe-core/playwright`).
- [ ] Buat **Toko Online Sintetis (`apps/demo-store`)** dengan **3 jebakan WCAG nyata**:
  1. Modal promo dengan *keyboard trap* (tidak bisa ditutup `Esc` & fokus `Tab` terkunci).
  2. Tombol ikon keranjang `<div onClick>` tanpa `aria-label` & tidak bisa ditekan `Enter`.
  3. Foto produk batik dengan `alt="DSC001.jpg"` + tombol kontras rendah.

---

## Fase 2 — Core Agentic Engine & Sandbox Proof-Gate (11 – 21 Des 2026)

- [ ] **Tool 1 (`run_axe_audit`):** Scan WCAG 2.2 statis dengan `@axe-core/playwright`.
- [ ] **Tool 2 (`run_headless_keyboard_sim`):** Simulasi `Tab`, `Shift+Tab`, `Enter`, `Esc` di Chromium untuk mendeteksi *keyboard trap* & elemen non-interaktif, plus capture screenshot titik fokus.
- [ ] **Tool 3 (`inspect_accessibility_tree`):** Ekstrak Accessibility Tree via CDP persis seperti yang dibaca screen reader.
- [ ] **Tool 4 (`analyze_visual_context`):** Gemini Vision mengevaluasi kualitas semantik `alt` / `aria-label` terhadap tampilan visual & menulis teks perbaikan Bahasa Indonesia yang akurat.
- [ ] **Planner & Coder Agent (Task Decomposition):** Memecah tujuan menjadi sub-tugas dan menghasilkan patch kode minimal (HTML/JSX/CSS) sesuai WCAG 2.2.
- [ ] **Tool 5 (`verify_sandbox_patch` — Proof-Gate):** Terapkan patch di salinan sandbox worker → jalankan ulang `axe-core` & `Tab` probe dalam < 5 detik untuk membuktikan **error turun & 0 regresi** *sebelum* gerbang persetujuan manusia.

---

## Fase 3 — 4-Panel UI, "Feel the Fix", & GitHub PR (22 – 29 Des 2026)

- [ ] Bangun **4-Panel Inspector UI** di Next.js (`apps/web`):
  - Header input URL / Repo GitHub + metrik skor (*Before → Verified After*).
  - Viewport visual dengan pin pelanggaran + toggle **Simulasi Buta Warna (Deuteranopia)** & **Focus-Ring Overlay**.
  - **Live Agent Trace Panel** (menampilkan log *tool calling* real-time di layar).
  - **Side-by-Side Code Diff** + tombol edit manual `alt`/`aria-label`.
- [ ] Implementasikan **"Feel the Fix" Screen Reader Audio** (Web Speech API) untuk membandingkan pembacaan suara *Before* vs *After*.
- [ ] **Tool 6 (`create_github_pr` — HITL Gate):** Tombol **"Approve & Create Pull Request"** membuat branch `fix/tilara-patch-*`, commit perbaikan terverifikasi, dan membuka PR GitHub dengan laporan audit WCAG.
- [ ] Deploy `apps/web` & `apps/demo-store` ke **Vercel**, serta `apps/worker` ke **Railway / Render / VPS (Docker)**.

---

## Fase 4 — Polish, Uji Stabilitas, & 7 Berkas Preliminary (30 Des 2026 – 4 Jan 2027)

*Target selesai **4 Jan 2027** agar ada buffer 2 hari sebelum kunci otomatis **6 Jan, 23:59 WIB**.*

- [ ] **1. Proposal Teknis PDF** (`SoftDev_[NamaTim]_[NamaKetuaTim]_Proposal.pdf`, maks 10 MB):
  - Bahasa Indonesia, A4, margin kiri 4 cm / atas-kanan-bawah 3 cm, spasi 1,5.
  - Cover resmi (`[link cover proposal]` dari panitia/dashboard).
  - Maks **10 halaman isi** (urutan wajib: *Latar Belakang Masalah → Solusi yang Ditawarkan → Rancangan Teknis → Rencana Pengerjaan → Dampak & Keberlanjutan → Kesimpulan & Saran*).
  - Maks **1 halaman Daftar Pustaka** (IEEE) + maks **5 halaman Lampiran** (wajib **3–6 screenshot UI berjalan** + keterangan 1 baris; potongan kode maks 10 baris/blok Courier New 10 pt).
- [ ] **2. Poster Karya** (`SoftDev_[NamaTim]_[NamaKetuaTim]_Poster.png` atau `.jpg`, maks 5 MB):
  - Portrait **4:5**, minimal **1080 × 1350 px**.
  - Memuat identitas tim, judul, arsitektur/fitur utama, visual UI, dan **QR Code** ke preview tanpa login (aktif min. s.d. **19 Jan 2027**).
- [ ] **3. Surat Orisinalitas PDF** (`SoftDev_[NamaTim]_[NamaKetuaTim]_Orisinalitas.pdf`, maks 2 MB):
  - Pakai template resmi panitia, tanda tangan elektronik ketua tim, dan **deklarasi penggunaan AI** (Gemini, Claude/Copilot, dll.).
- [ ] **4. Repo Publik GitHub (`README.md` 9 Section Wajib):**
  - `project header`, `key feature`, `tech stack`, `system prerequisites`, `variabel lingkungan`, `getting started`, `usage example`, `demo credential`, `license & acknowledgments`.
- [ ] **5. Live Application Link:** Aktif tanpa hambatan login (atau sediakan akun demo) minimal sampai **19 Jan 2027** (disarankan s.d. **30 Jan 2027**).
- [ ] **6. Video Demonstrasi (90 detik – 3 menit, min. 720p):**
  - **Continuous single-take screen recording** (tanpa cut menyembunyikan error), pakai data sintetis/dummy.
  - Urutan wajib: alur user end-to-end → log *tool calling* agen nyata → gerbang HITL Approve & GitHub PR → bukti verifikasi ulang.
  - Upload YouTube (*Unlisted*) atau GDrive (*Anyone with the link can view*).
- [ ] **7. Data Identitas Tim** terisi lengkap di Dashboard Peserta & submit semua berkas sebelum **6 Jan 2027, 23:59 WIB**.

---

## Fase 5 — Final & Awarding (11 – 30 Jan 2027)

- [ ] **11 Jan:** Cek pengumuman Top 5 & konfirmasi kehadiran sebelum **23:59 WIB**.
- [ ] **11–19 Jan:** Promosikan Poster + QR Code untuk **Voting Juara Favorit** di `@gdgoc.ipb`.
- [ ] **12 Jan:** Ikuti **Technical Meeting** via Zoom.
- [ ] **12–16 Jan:** Susun **Pitch Deck Final (PDF/PPTX)** untuk presentasi 10 menit — wajib sertakan **daftar library/dependency + lisensinya** dan **deklarasi penggunaan AI** — lalu unggah sebelum **16 Jan, 23:59 WIB**.
- [ ] **17 Jan:** **Live Demo & Q&A Final (Zoom)** (10 menit demo + 10 menit Q&A; siapkan video cadangan jika terjadi kendala teknis > 2 menit).
- [ ] **30 Jan:** Hadiri **Awarding Offline** (minimal 1 perwakilan tim).
