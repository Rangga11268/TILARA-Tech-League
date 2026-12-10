# Rencana Kandidat #4: Invoice-to-Cash & AR Reconciliation Agent (Supplier UMKM)

**Tim:** RiksaKarsa — Tech League GDGoC IPB 2026/2027  
**Target Code Freeze:** 6 Januari 2027, 23:59 WIB  
**Inspirasi Juara:** `SalesShortcut` (Grand Prize Google ADK 2025 — *Multi-Agent B2B Execution*) & `NABUNG.AI` (Juara 3 Garuda Hacks 6.0 — *Cashflow Ops UMKM*)

---

## 1. Masalah Nyata & Satu Pelanggan Utama
* **Satu Pelanggan Utama:** Pemilik Supplier/Distributor UMKM B2B (pemasok biji kopi, daging, kemasan, bahan baku ke puluhan kafe, restoran, dan toko kelontong) yang berjualan dengan sistem tempo (*Net-14 / Net-30*).
* **Masalah:** Arus kas macet karena 30–40% faktur tempo telat dibayar, sementara transfer bank yang masuk sering berupa pembayaran parsial/cicilan dengan berita transfer acak (misal: *"byr kopi"* tanpa nomor faktur). Admin kewalahan mencocokkan mutasi bank terhadap puluhan faktur dan sering telat menagih.
* **Kenapa Tidak Bisa Diganti ChatGPT:** Membutuhkan *state* buku besar permanen (`invoices`, `clients`, `bank_mutations`), rekonsiliasi angka 100% deterministik (tanpa halusinasi nominal Rupiah), deteksi pembayaran parsial/selisih bayar lintas-minggu, dan eksekusi pengiriman tagihan + pembaruan status piutang pasca-persetujuan pemilik usaha.

---

## 2. Arsitektur 4 Pilar Wajib Tech League
1. **Event-Driven Trigger (Beyond Text):**
   * Dipicu otomatis saat file mutasi bank (`CSV`) diunggah, mutasi simulasi masuk, atau *daily aging check* menemukan faktur melewati jatuh tempo (`overdue_days > 0`).
2. **Reasoning & Task Decomposition (Gemini Function Calling):**
   * Memecah alur menjadi 4 sub-tugas: Rekonsiliasi Mutasi Bank vs Faktur Terbuka → Klasifikasi Umur Piutang (*Aging Buckets*: H-3, Telat 1–7 hari, Telat >14 hari) → Evaluasi Risiko Klien & Pilih Nada Penagihan (Ramah / Tegas / Tawarkan Cicilan) → Susun *Batch Action Payload* (`PENDING_APPROVAL`).
3. **Tool Calling & Action Execution (Backend Nyata):**
   * `parse_bank_mutations(csv_or_payload)` — ekstrak baris mutasi bank terstruktur.
   * `reconcile_invoices_deterministic(mutations, open_invoices)` — **kode deterministik + fuzzy nama pengirim** untuk mencocokkan lunas penuh, bayar parsial, atau transfer tak dikenal (0% halusinasi matematika).
   * `calculate_cashflow_at_risk()` — menghitung total piutang macet, rasio kolektibilitas, dan proyeksi kas masuk 14 hari ke depan.
   * `stage_collection_batch(payload)` — simpan daftar aksi rekonsiliasi & draf penagihan ke `PENDING_APPROVAL`.
   * *(Pasca-Approve)* `commit_ledger_updates()` & `dispatch_reminder_webhooks()` — kunci status faktur di DB (`PAID` / `PARTIAL` / `REMINDED`), kirim pengingat WA/Email resmi via webhook, dan ekspor PDF Rekap Piutang.
4. **Human-in-the-Loop (HITL) Relationship & Financial Gate:**
   * Salah menagih klien VIP yang sebenarnya sudah transfer (tapi beda nama rekening) bisa merusak hubungan bisnis; begitu pula mengonfirmasi pelunasan palsu merugikan kas.
   * Pemilik usaha melihat hasil pencocokan mutasi (termasuk transaksi meragukan yang ditandai kuning), mengedit nada pesan atau mencentang klien VIP yang ingin ditunda penagihannya, lalu klik **Approve & Eksekusi Buku Besar + Penagihan**.

---

## 3. Tampilan UI (Anti-"Chat Wrapper")
* **70% Layar Utama:** Ringkasan *Cashflow at Risk* (Piutang Aktif, Jatuh Tempo, Terrekonsiliasi Hari Ini), tabel **Rekonsiliasi Mutasi ↔ Faktur** berdampingan, dan daftar *Aging Piutang* per klien.
* **30% Panel Samping:** Tombol Unggah/Simulasi Mutasi Bank Hari Ini, Jejak Tool Calling Agen, Kartu Persetujuan HITL (pilih klien & edit pesan), serta Audit Log Mutasi Buku Besar.

---

## 4. Batasan MVP (Sebelum 6 Jan 2027)
* **Dikerjakan:** Persistent DB (`clients`, `invoices`, `bank_mutations`, `audit_logs`), Deterministic Reconciliation & Aging Engine, Gemini Function Calling (penyusunan strategi & nada penagihan kontekstual), Impor CSV + Simulator Mutasi, Webhook WA/Email log, Ekspor PDF Rekap Piutang.
* **Tidak Dikerjakan:** Integrasi Open Banking / mutasi bank BCA/Mandiri produksi (memerlukan izin BI/korporasi), integrasi pajak e-Faktur, atau payment gateway produksi.
