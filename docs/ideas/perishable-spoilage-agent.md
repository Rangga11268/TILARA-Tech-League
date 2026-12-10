# Rencana Kandidat #2: Perishable Spoilage-Prevention & Cold-Chain Agent

**Tim:** RiksaKarsa — Tech League GDGoC IPB 2026/2027  
**Target Code Freeze:** 6 Januari 2027, 23:59 WIB  
**Inspirasi Juara:** `SafeTrip` (Juara 1 Garuda Hacks 7.0 — *Control-Room Anomaly + HITL*) & `NABUNG.AI` (Juara 3 Garuda Hacks 6.0 — *Forecasting & ROI Rupiah*)

---

## 1. Masalah Nyata & Satu Pelanggan Utama
* **Satu Pelanggan Utama:** Manajer Gudang / Distributor Pangan Segar & Agribisnis (sayur, buah, daging, produk susu) yang memasok restoran, katering, dan supermarket di kota besar.
* **Masalah:** 30–50% hasil tani dan pangan segar di Indonesia hilang di rantai distribusi (BRIN/Bapanas). Saat suhu *cold-storage/chiller* naik mendadak atau umur simpan (*shelf-life*) suatu *batch* tersisa <24 jam sementara permintaan cabang sepi, stok terlanjur membusuk sebelum sempat direlokasi atau dijual cepat.
* **Nilai Strategis di Tech League IPB:** Langsung menyentuh DNA IPB University (ekonomi digital + rantai pasok pangan/agribisnis) dengan dampak ekonomi & lingkungan yang terukur.
* **Kenapa Tidak Bisa Diganti ChatGPT:** Tidak ada kotak chat; pemicu bersifat *event-driven* (anomali suhu + umur *batch* di DB), agen menghitung *spoilage clock* & kerugian Rupiah secara deterministik, mengevaluasi kapasitas gudang cabang & pembeli B2B terdekat, lalu mengeksekusi perubahan harga/stok dan broadcast penawaran pasca-approval.

---

## 2. Arsitektur 4 Pilar Wajib Tech League
1. **Event-Driven Trigger (Beyond Text):**
   * Deteksi otomatis saat suhu *chiller* melewati ambang batas (misal `temp_c > 8°C` untuk sayur/susu) atau `remaining_shelf_life_hours <= 18` dengan rasio terjual `< 40%`.
   * Dilengkapi tombol **Simulator Anomali Chiller / Batch Kritis** untuk *smoke test* juri + *live* suhu lingkungan via Open-Meteo API.
2. **Reasoning & Task Decomposition (Gemini Function Calling):**
   * Memecah insiden menjadi 4 sub-tugas: Audit Batch & Suhu Gudang → Cek Permintaan Gudang Cabang & Daftar Pembeli B2B Terdekat → Simulasi 3 Skenario Penyelamatan (Relokasi Cabang / Flash-Sale Katering / Alihkan ke Mitra Olahan) → Susun *Action Payload* berstatus `PENDING_APPROVAL`.
3. **Tool Calling & Action Execution (Backend Nyata):**
   * `get_coldchain_telemetry(warehouse_id)` — baca suhu *chiller*, kelembapan, & status batch.
   * `query_inventory_and_buyers_db(warehouse_id)` — query SQL nyata (`warehouses`, `stock_batches`, `b2b_buyers`).
   * `calculate_spoilage_and_roi(batch, temp_c, discount_pct, transfer_cost)` — **kode deterministik** (menghitung jam tersisa sebelum busuk, potensi kerugian 100%, vs margin bersih jika di-flash-sale/relokasi).
   * `stage_rescue_plan(payload)` — simpan rencana ke status `PENDING_APPROVAL`.
   * *(Pasca-Approve)* `execute_inventory_repricing()` & `dispatch_b2b_flash_offer_webhook()` — ubah harga/alokasi stok di DB + kirim penawaran ke webhook pembeli B2B + catat `audit_logs`.
4. **Human-in-the-Loop (HITL) Financial Gate:**
   * Menjual stok dengan diskon 35–50% atau memindahkannya antar-gudang berdampak langsung ke margin dan ongkos kirim.
   * Manajer melihat perbandingan **Tanpa Tindakan** (misal: *180 kg tomat & selada busuk dalam 14 jam → rugi Rp 4.500.000*) vs **Rekomendasi Agen** (*Flash-sale B2B diskon 30% ke 4 katering radius 5 km → terselamatkan Rp 3.150.000*), bisa geser *slider* diskon, lalu klik **Approve & Execute Rescue**.

---

## 3. Tampilan UI (Anti-"Chat Wrapper")
* **70% Layar Utama:** Peta/Diagram 3–4 Gudang Cabang + *Spoilage Clock* tiap *batch* (hijau/kuning/merah) + Tabel `stock_batches` & suhu *chiller* *live*.
* **30% Panel Samping:** Tombol Simulator Anomali Chiller, Jejak Tool Calling Agen, Kartu Persetujuan HITL (dengan perbandingan Rupiah), dan Audit Log Eksekusi.

---

## 4. Batasan MVP (Sebelum 6 Jan 2027)
* **Dikerjakan:** Persistent DB (gudang, batch, pembeli B2B, audit log), Deterministic Spoilage & ROI Engine, Gemini Function Calling, Simulator Chiller + Live Open-Meteo, Webhook Penawaran B2B, Dashboard Operasional.
* **Tidak Dikerjakan:** Integrasi sensor IoT fisik (pakai telemetri simulasi + API cuaca live), integrasi ERP/SAP perusahaan besar, atau sistem pembayaran langsung.
