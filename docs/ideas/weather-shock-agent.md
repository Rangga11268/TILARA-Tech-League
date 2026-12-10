# Rencana Final Kandidat #1: Weather-Shock Dark Store Rebalancing Agent

**Tim:** RiksaKarsa — Tech League GDGoC IPB 2026/2027  
**Target Code Freeze:** 6 Januari 2027, 23:59 WIB  
**Status:** Tersimpan (Siap Eksekusi Backend & Agen Asli)

---

## 1. Masalah Nyata & Satu Pelanggan Utama
* **Satu Pelanggan Utama:** *City Operations Manager* pada layanan *quick-commerce* (pengiriman belanja harian 15–30 menit dari *dark store* dalam kota) atau layanan kurir instan di kota besar (contoh: Jakarta Selatan).
* **Masalah:** Hujan lokal mendadak di 1–2 kecamatan menyebabkan lonjakan pesanan bersamaan dengan menyusutnya kurir aktif (berteduh). Respons manual yang lambat membuat SLA 30 menit molor ke 60–90 menit, memicu pembatalan pesanan, hilangnya omzet, dan penumpukan kurir *idle* di zona tetangga.
* **Kenapa Tidak Bisa Diganti ChatGPT:** Tidak ada kotak chat; pemicu bersifat *event-driven* (cuaca + antrean), agen mengeksekusi query database nyata, menjalankan kalkulasi SLA deterministik, meminta persetujuan finansial manusia (*HITL*), lalu mengubah radius toko di database & menembak webhook insentif kurir.

---

## 2. Arsitektur 4 Pilar Wajib Tech League
1. **Event-Driven Trigger (Beyond Text):**
   * Mode **Live Weather API** (Open-Meteo untuk koordinat Kemang, Kebayoran Baru, Tebet, Cilandak) + tombol **Simulator Hujan Deras** untuk *smoke test* juri.
   * Ambang batas anomali: `rainfall_mm > 15 mm/jam` dan `order_to_rider_ratio > 3.5`.
2. **Reasoning & Task Decomposition (Gemini Function Calling):**
   * Memecah insiden menjadi 4 sub-tugas: Audit Kapasitas Toko → Audit Armada Kurir Sekitar (radius 3–5 km) → Simulasi Trade-Off 3 Skenario (Pangkas Radius / Insentif Kurir / Hybrid) → Penyusunan *Action Payload* berstatus `PENDING_APPROVAL`.
3. **Tool Calling & Action Execution (Backend Nyata):**
   * `get_weather_telemetry(zone_id)` — baca Open-Meteo / simulator.
   * `query_store_and_fleet_db(zone_id)` — query SQL nyata (`dark_stores`, `orders`, `riders`).
   * `calculate_sla_simulation(orders, riders, radius_km, bonus_idr)` — **kode deterministik** (queueing model + penalti hujan, bukan tebakan LLM).
   * `stage_rebalance_plan(payload)` — simpan rencana ke DB (`PENDING_APPROVAL`).
   * *(Pasca-Approve)* `execute_store_radius_update()` & `dispatch_rider_incentive_webhook()` — mutasi DB + kirim payload ke endpoint webhook nyata + catat `audit_logs`.
4. **Human-in-the-Loop (HITL) Financial Gate:**
   * Pangkas radius = menahan omzet baru; bonus kurir = memotong margin.
   * Manajer melihat perbandingan **Tanpa Tindakan** (SLA, risiko batal, potensi omzet hilang) vs **Rekomendasi Agen** (SLA baru, biaya insentif, ROI), dapat menggeser *slider* radius/bonus, lalu klik **Approve & Execute** atau **Tolak**.

---

## 3. Teknik Pemenang Lomba (2025–2026) yang Diadaptasi
* **Dari SafeTrip (Juara 1 Garuda Hacks 7.0):** *Temporal confirmation* (verifikasi kombinasi sinyal cuaca + rasio antrean) + *Investigation & Audit Timeline* yang bisa diaudit juri.
* **Dari SalesShortcut (Grand Prize Google ADK 2025):** Pemecahan sub-tugas terstruktur dengan *live execution trace* di UI operasional (tanpa kotak chat).
* **Dari NABUNG.AI (Juara 3 Garuda Hacks 6.0):** Proyeksi dampak 30–60 menit ke depan dalam **angka Rupiah** (omzet terselamatkan vs biaya bonus kurir).
* **Dari PRIME (Juara 2 Garuda Hacks 7.0):** Sinyal eksternal *live* (Open-Meteo API) + memori keputusan (*compounding preference* batas biaya manajer di DB).

---

## 4. Batasan MVP (Anti-Scope Creep Sebelum 6 Jan 2027)
* **Dikerjakan:** Persistent SQLite/JSON DB, Next.js API routes, Gemini Function Calling, Deterministic SLA Engine, Live Open-Meteo + Simulator, Webhook receiver log, Interactive Map + HITL Dashboard, Deployment Vercel.
* **Tidak Dikerjakan:** Login/Auth kompleks (Guidebook menyarankan *login-free* untuk juri), integrasi aplikasi kurir mobile asli, atau integrasi ERP pihak ketiga.
