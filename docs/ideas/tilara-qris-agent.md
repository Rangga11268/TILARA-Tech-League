# Rencana Kandidat #5: TILARA QRIS — Autonomous 3-Way Reconciliation, Tiered-MDR Auditor & Dispute Shield Agent

**Tim:** RiksaKarsa — Tech League GDGoC IPB 2026/2027  
**Target Code Freeze:** 6 Januari 2027, 23:59 WIB  
**Data Acuan 2026:** 71,91 juta pengguna & 51,31 juta merchant QRIS (96,7% UMKM) per Okt 2026; Aturan MDR Bertingkat BI efektif 1 Okt 2026 (`0%` untuk transaksi ≤ Rp 100.000 vs `0,3%–0,7%` > Rp 100.000).

---

## 1. Masalah Nyata & Satu Pelanggan Utama
* **Satu Pelanggan Utama:** Pemilik UMKM multi-kasir / multi-PJP (kedai kopi, rumah makan, ritel harian) yang menerima pembayaran QRIS setiap hari.
* **Masalah Nyata (yang Gagal Ditutup QRIS Soundbox & Kasir Biasa):**
  1. **Rekonsiliasi 3 Arah Kacau:** Total POS kasir jarang cocok dengan dashboard PJP (GoPay, DANA, BCA, dll.) dan mutasi bank T+1/T+2. Sejak **aturan MDR bertingkat BI 1 Okt 2026**, rumus potongan *flat* lama tidak lagi akurat sehingga UMKM sering tidak sadar ada dana *settlement* tertahan atau salah potong MDR.
  2. **Penipuan Senyap & Kolusi Kasir:** QRIS Soundbox tidak punya *Order-ID binding* pada QR statis dan tidak bisa mendeteksi **stiker QRIS ditimpa (*quishing*)**, **struk editan AI** yang lolos di jam sibuk, atau **refund tunai fiktif** oleh kasir.
  3. **Sengketa & Dana Beku:** Ketika terjadi *double-debit*, *settlement* nyangkut T+2, atau pembekuan dana merchant, UMKM kebingungan menyusun bukti kronologis RRN, Payment-ID, dan mutasi bank untuk eskalasi ke PJP/BI/OJK.
* **Kenapa Tidak Bisa Diganti ChatGPT:** Membutuhkan pencocokan deterministik 3 sumber data (`pos_orders` ↔ `pjp_settlements` ↔ `bank_mutations`), kalkulasi aturan MDR BI Okt 2026 bebas halusinasi, deteksi anomali statistik lintas-shift (*quishing drop* & *refund* kasir), dan HITL tutup buku shift + ekspor paket bukti sengketa siap kirim.

---

## 2. Arsitektur 4 Pilar Wajib Tech League
1. **Event-Driven Trigger (Beyond Text):**
   * Dipicu otomatis saat tutup shift (unggah/sinkronisasi 3 sumber data) atau saat terdeteksi anomali *unpaid QRIS spike* di jam sibuk (indikasi stiker ditimpa).
2. **Reasoning & Task Decomposition (Gemini Function Calling):**
   * Memecah audit shift menjadi 4 sub-tugas: Pencocokan 3 Arah (POS ↔ PJP ↔ Mutasi Bank) → Audit MDR Bertingkat BI Okt 2026 → Deteksi Anomali Penipuan (Struk Palsu, Quishing, Fake Refund) → Penyusunan Rencana Tutup Buku & Paket Sengketa (`PENDING_APPROVAL`).
3. **Tool Calling & Action Execution (Backend Nyata):**
   * `reconcile_3way_qris(pos_logs, pjp_csv, bank_mutations)` — pencocokan deterministik Order-ID ↔ RRN ↔ Mutasi Bank lintas *cut-off* hari.
   * `audit_tiered_mdr_oct2026(transactions, merchant_tier)` — validasi kode deterministik untuk batas `0% ≤ Rp 100.000` vs `0,3%/0,7% > Rp 100.000`.
   * `detect_qris_anomalies(shift_logs, cash_refunds)` — mendeteksi *unpaid spike* (indikasi *quishing*), struk tanpa jejak PJP, dan anomali *cash refund* kasir.
   * `stage_closing_and_dispute_plan(payload)` — simpan draf keputusan ke status `PENDING_APPROVAL`.
   * *(Pasca-Approve)* `commit_shift_closing()` & `export_dispute_packet()` & `dispatch_pjp_escalation_webhook()` — kunci buku besar shift, hasilkan berkas bukti sengketa (RRN + mutasi + dasar aturan MDR BI), dan kirim notifikasi eskalasi.
4. **Human-in-the-Loop (HITL) Financial Gate:**
   * Menuduh kasir melakukan *fake refund*, membatalkan transaksi, atau mengirim komplain resmi ke PJP/OJK adalah tindakan finansial & hukum yang wajib diverifikasi pemilik usaha.
   * Pemilik UMKM mencentang tindakan yang disetujui (eskalasi dana nyangkut, kunci laporan struk palsu, tahan *cash refund* untuk cek CCTV) lalu klik **Approve Tutup Shift & Buat Paket Bukti**.

---

## 3. Kesesuaian Brand & Strategi Menang
* **100% Cocok dengan Brand & Logo TILARA:** *Tilik + Aksara — Transparan & Terukur* langsung menyatu tanpa perlu ganti nama atau logo.
* **Sangat Up-to-Date:** Mengangkat aturan **MDR Bertingkat BI 1 Oktober 2026** dan fenomena *quishing*/struk AI 2026 yang baru terjadi — bukti riset lapangan yang kuat di depan juri.

---

## 4. Batasan MVP (Sebelum 6 Jan 2027)
* **Dikerjakan:** Persistent DB (`pos_orders`, `pjp_settlements`, `bank_mutations`, `disputes`, `audit_logs`), Deterministic 3-Way Reconciliation & MDR Oct 2026 Engine, Gemini Function Calling, Simulator Tutup Shift & Quishing Alert, Ekspor Berkas Bukti Sengketa siap kirim, Webhook eskalasi log.
* **Tidak Dikerjakan:** Integrasi API privat bank/PJP produksi (GoPay/BCA/DANA memerlukan kontrak merchant korporasi; menggunakan impor CSV + webhook simulasi realistis sesuai ketentuan data sintetis Guidebook).
