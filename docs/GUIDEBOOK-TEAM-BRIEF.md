# Panduan Singkat Guidebook & Pemilihan Ide — Tim makan kripik asik
**Kompetisi:** Software Development Competition — Tech League GDGoC IPB University 2026/2027  
**Dokumen Resmi:** `docs/software-development.pdf` (27 halaman)

Dokumen ini disusun khusus untuk menyamakan pemahaman seluruh anggota tim tentang **syarat tema/ide wajib dari juri**, **aturan main yang tidak boleh dilanggar**, dan **Top 3 kandidat ide** agar kita bisa segera memilih 1 ide final dan mulai eksekusi.

---

## 1. Memahami Tema: Ide Kita Harus Seperti Apa?
**Tema Resmi:** *"Agentic Era: Human-AI Collaboration in the Digital Economy"*

Berdasarkan Guidebook (hal. 4 & 6), ide yang dicari juri **bukan** sekadar aplikasi web biasa atau chatbot LLM, melainkan harus memenuhi **5 syarat inti**:

1. **1 Masalah Utama + 1 Pelanggan Utama (Fokus, Jangan Palugada)**
   * Harus menyasar satu masalah nyata dalam **ekonomi digital** (*peningkatan produktivitas, model bisnis/layanan inklusif, atau akses ekonomi bagi pelaku usaha, profesional, maupun masyarakat luas*).
2. **Pilar 1 — Beyond Text Generation (Bukan Sekadar Chatbot)**
   * Aplikasi tidak boleh hanya berupa kotak chat tanya-jawab yang bisa digantikan dengan *"mending copy-paste ke ChatGPT"*.
   * Antarmuka harus berbentuk **ruang kerja operasional nyata** (*dashboard*, peta, tabel rekonsiliasi, pemicu data otomatis).
3. **Pilar 2 — Tool Calling / Action Execution**
   * AI Agent wajib memanggil **tool backend nyata** (query database, kalkulasi deterministik di kode, panggil API eksternal, ubah status data, kirim webhook, atau ekspor berkas bukti) — bukan cuma mengarang jawaban teks.
4. **Pilar 3 — Reasoning & Task Decomposition**
   * Agen harus mampu memecah 1 tujuan besar menjadi beberapa sub-tugas berurutan (misal: audit data → evaluasi opsi → simulasi dampak/biaya → susun rencana aksi), bukan sekadar aturan `if-else` statis.
5. **Pilar 4 — Human-in-the-Loop (HITL) Approval Gate**
   * Sebelum mengeksekusi aksi yang berdampak finansial, hukum, atau permanen, sistem **wajib berhenti dan meminta persetujuan manusia** (pengguna bisa meninjau angka, mengedit parameter, lalu klik *Approve* atau *Tolak*).

---

## 2. Aturan Main & Jebakan Fatal yang Wajib Diketahui Tim

| Aturan | Detail Kritis | Konsekuensi Jika Dilanggar |
| :--- | :--- | :--- |
| **Anggota Tim** | 2–4 orang (tidak boleh solo). | Tidak memenuhi syarat. |
| **Deadline & Code Freeze** | **6 Januari 2027, 23:59 WIB**. | Telat 1 menit = ditolak sistem. Setelah 6 Jan, kode/arsitektur/fitur inti **dikunci** sampai Final (17 Jan). |
| **7 Berkas Preliminary** | Proposal PDF (maks 10 hal isi), Poster 4:5 + QR, Surat Orisinalitas PDF, Repo Publik (README 9 bagian), Live App URL, Video Demo *single-take* (90 dtk–3 mnt), Data Tim. | Salah format penamaan file = **-5 poin**. Link privat/mati = **tidak dinilai**. |
| **Deklarasi AI** | Wajib mencatat semua AI yang dipakai (Gemini, coding assistant, dll.) di Surat Orisinalitas & Pitch Deck. | Tidak jujur/tidak deklarasi = **diskualifikasi**. |
| **Akses Live Demo & Data** | Live URL harus **tanpa hambatan login** (atau sediakan akun demo) aktif minimal sampai **19 Jan 2027**. Pakai **data sintetis/dummy realistis**. | Juri tidak bisa *smoke test* = nilai anjlok. |
| **Voting & Awarding** | Voting Juara Favorit: **11–19 Jan** (IG `@gdgoc.ipb` via Poster + QR). Awarding Offline: **30 Jan 2027**. | Absen di Awarding tanpa minimal 1 perwakilan = hadiah hangus. |

---

## 3. Top 3 Kandidat Ide Tim makan kripik asik (Semua Lolos Tes Anti-ChatGPT)

Ketiga kandidat di bawah sudah memiliki dokumen rancangan lengkap di folder `docs/ideas/`:

| # | Kandidat Ide | Target Pelanggan | Kenapa Kuat di Juri Tech League | Dokumen & Preview |
| :---: | :--- | :--- | :--- | :--- |
| **1** | **TILARA QRIS** *(3-Way Reconciliation, Tiered-MDR Okt 2026 & Dispute Shield)* | Pemilik UMKM multi-kasir / multi-PJP (51,3 juta merchant QRIS RI) | Mengangkat isu paling panas akhir 2026 (**aturan MDR Bertingkat BI 1 Okt 2026: 0% ≤ Rp100rb**), rekonsiliasi 3 arah (POS ↔ PJP ↔ Mutasi Bank) 100% deterministik, deteksi struk palsu/quishing/fake refund, + **100% cocok brand & logo TILARA**. | [tilara-qris-agent.md](./ideas/tilara-qris-agent.md) • `/preview/tilara-qris` |
| **2** | **Weather-Shock Dark Store Rebalancing Agent** | *City Operations Manager* layanan *quick-commerce* / kurir instan | **Paling visual di demo 10 menit** (peta zona + lingkaran radius menyusut *real-time*), *event-driven* tanpa kotak chat, kalkulasi SLA deterministik + ROI Rupiah, dan pola *Control-Room Ops* mirip Juara 1 hackathon 2025–2026. | [weather-shock-agent.md](./ideas/weather-shock-agent.md) • `/preview/weather-shock` |
| **3** | **Perishable Spoilage-Prevention & Cold-Chain Agent** | Manajer Gudang / Distributor Pangan Segar & Agribisnis | **Paling nyambung dengan DNA IPB University** (ekonomi digital + rantai pasok pangan), *spoilage clock* deterministik + penyelamatan kerugian Rupiah via relokasi atau *flash-sale* B2B. | [perishable-spoilage-agent.md](./ideas/perishable-spoilage-agent.md) |

*(Kandidat cadangan lain juga tersimpan di `docs/ideas/brand-shield-infra-agent.md` dan `docs/ideas/invoice-to-cash-agent.md`.)*

---

## 4. Saran Pembagian Peran Tim (Begitu 1 Ide Dikunci)
Agar selesai nyaman di target internal **4 Januari 2027** (buffer 2 hari sebelum *Code Freeze* 6 Jan):
1. **Backend & AI Agent Engineer:** Database + API + Modul Kalkulasi Deterministik + Gemini Function Calling + Webhook.
2. **Frontend & UI/UX Engineer:** Dashboard operasional (anti-chat wrapper), tampilan *Agent Trace*, HITL Approval Card, ekspor PDF/bukti, & Deploy Vercel.
3. **Product, Proposal & Visual (Poster/Video/Deck):** Proposal 10 halaman (format A4, IEEE, screenshot UI), Poster 4:5 + QR Code, Video Demo *single-take*, Surat Orisinalitas, & Pitch Deck Final.
