# Pendalaman Kandidat Backup — Sektor Riil Indonesia (`RABGuard` & `DinginLink`)

Dokumen ini berisi pendalaman lengkap untuk **Backup Plan B (`RABGuard` — Sektor Konstruksi UMKM)** dan ringkasan **Backup Plan C (`DinginLink` — Sektor Cold-Chain / Pangan)** sebagai cadangan strategis apabila tim memutuskan bergeser dari **Plan A (`WaiProof`)**.

---

## Backup Plan B (Utama dari Sektor Riil): **`RABGuard`**
**Tagline:** *Agentic Cost-Variance, Receipt Auditor & Termin Executor untuk Kontraktor Skala UMKM.*  
**Kesesuaian Tema Guidebook:** *"Agentic Era: Human-AI Collaboration in the Digital Economy"* (meningkatkan produktivitas & *bankability* pelaku usaha mikro/kecil di sektor konstruksi).

---

### 1. Bedah Masalah Nyata di Indonesia (Bahan Proposal Bab 1)
- **1 Pelanggan Utama:** Kontraktor kecil, pemborong lokal, dan mandor proyek konstruksi/renovasi skala UMKM (yang menangani 2–10 proyek paralel dengan margin tipis).
- **1 Masalah Utama:** Operasional proyek konstruksi mikro di Indonesia masih sangat informal—nota belanja toko bangunan dikumpulkan via foto WhatsApp atau kertas, kesepakatan tanpa pencatatan rapi, dan minim pembukuan digital (*Pratama Institute*). Akibatnya, kontraktor sering mengalami **pembengkakan biaya (*cost overrun*) diam-diam** karena selisih harga/volume material terhadap Rencana Anggaran Biaya (RAB), serta **kesulitan mencairkan termin atau mengakses pembiayaan perbankan** karena tidak memiliki laporan kas proyek yang terverifikasi.
- **Kenapa Unik di Lomba:** Hampir **0% peserta lomba IT mahasiswa** menyentuh sektor konstruksi mikro/UMKM, padahal nilai perputaran uangnya sangat besar dan masalahnya konkret.

---

### 2. Pemenuhan 4 Pilar Wajib AI Agent (Guidebook Hal. 6)

| Pilar Wajib Guidebook | Implementasi Nyata di `RABGuard` |
| :--- | :--- |
| **1. Beyond Text Generation** | Bukan chatbot tanya-jawab RAB. Sistem mengekstrak nota fisik, menghitung varians anggaran secara deterministik, mendeteksi nota ganda, dan menerbitkan **PDF Berita Acara & Tagihan Termin**. |
| **2. Tool Calling / Action Execution** | Memanggil 5 tool terprogram: `extract_receipt_vision`, `inspect_progress_photo`, `calculate_rab_variance`, `check_material_price_index`, dan `generate_termin_invoice_pdf`. |
| **3. Reasoning & Task Decomposition** | Planner Agent memecah instruksi (*"Audit belanja minggu ke-3 Proyek Ruko Dramaga"*) → baca semua nota baru → normalisasi nama & satuan material → cocokkan dengan pos RAB di DB → cek kewajaran harga pasar → susun rekomendasi aksi. |
| **4. Human-in-the-Loop (HITL)** | Agen **dilarang** mengubah pagu RAB atau mengirim tagihan termin otomatis. Kontraktor memeriksa pos yang *over-budget* / nota meragukan, melakukan koreksi jika perlu, lalu klik **"Approve Penyesuaian & Terbitkan Termin"**. |

---

### 3. Spesifikasi Tool & Tantangan Teknis Terberat (Solusi Engineering)

#### A. Normalisasi Nama & Satuan Material Lokal
- **Masalah:** Di nota toko bangunan tertulis *"Semen Tiga Roda 50kg 20 zak"* atau *"Pasir 1 kol"*, sedangkan di RAB tertulis *"Portland Cement (PC) / kg"* atau *"Pasir Pasang / m³"*.
- **Solusi:** Gemini melakukan *semantic entity mapping* ke ID item kanonik di tabel `rab_items`, dipadukan dengan **tabel konversi satuan deterministik** di kode (`1 zak = 50 kg`, `1 truk engkel/kol = X m³`) sebelum perhitungan dilakukan.

#### B. Anti-Halusinasi Angka (*AI Extracts, Deterministic Code Calculates*)
- **Aturan Ketat:** Gemini **tidak boleh** menghitung total biaya, persentase deviasi, atau sisa anggaran. Gemini hanya mengembalikan JSON terstruktur `{ store_name, receipt_no, date, items: [{ raw_name, canonical_item_id, qty, unit, unit_price }] }`.
- Seluruh penjumlahan, deteksi *over-budget* (`actual > rab_budget`), dan perhitungan sisa pagu dieksekusi oleh fungsi TypeScript/SQL yang teruji.

#### C. Anti-Nota Ganda (*Duplicate Receipt Guard*)
- Tool deterministik memeriksa kombinasi hash/kesamaan `store_name + receipt_no + date + total_amount` di database agar nota yang difoto ulang via WhatsApp tidak pernah terhitung dua kali.

#### D. Foto Progres vs Milestone Termin
- Gemini Vision menganalisis foto kondisi lapangan terbaru (misal: *"Dinding bata sudah terpasang & diplester ~80%"*) dan mencocokkannya dengan syarat pencairan termin di kontrak proyek.

---

### 4. Alur Demo 90 Detik – 3 Menit (Anti-Gagal)
1. **00:00 – 00:25:** Buka dashboard proyek sintetis **"Renovasi Kafe Dramaga (RAB Rp150 Juta)"** dengan tabel pos RAB (*Pondasi, Struktur, Dinding, Finishing*).
2. **00:25 – 01:05:** Upload **2 foto nota toko bangunan** (1 nota normal, 1 nota dengan harga besi naik +18% & item di luar RAB) + **1 foto progres dinding**. Klik **Run Project Audit**.
3. **01:05 – 01:45:** Tampilkan **Live Agent Trace** (`extract_receipt_vision` → `check_duplicate` → `calculate_rab_variance` → `check_price_index`). UI menyorot kartu merah: *"Pos Besi Beton +18% dari RAB & 1 item tidak terdaftar di RAB"*.
4. **01:45 – 02:25 (HITL):** Kontraktor menandai item tambahan sebagai *Addendum Klien*, klik **"Approve & Generate Laporan Termin (PDF)"** → file PDF Laporan Kas + Tagihan Termin siap kirim ke pemilik proyek langsung terunduh.

---

### 5. Stack Teknis Ringkas `RABGuard`
- **Frontend:** Next.js + Tailwind CSS + PDF Generator (`jspdf` / `@react-pdf/renderer`) @ Vercel.
- **Backend / Agent:** Next.js API Routes atau Node.js Worker + `@google/genai` (Gemini Multimodal + Function Calling).
- **Database:** Supabase PostgreSQL (`projects`, `rab_items`, `receipts`, `price_index`, `agent_traces`).
*(Keunggulan teknis: Tidak butuh Playwright/Docker berat seperti `WaiProof`, seluruhnya bisa jalan di Next.js + Supabase + Vercel!)*

---

## Backup Plan C (Opsi Khusus DNA Agribisnis IPB): **`DinginLink`**
**Tagline:** *Agentic Cold-Chain Rerouting & Anti-Food-Loss Simulator.*

- **Data Masalah Nyata Indonesia:** Defisit kapasitas *cold storage* nasional **40%** (kebutuhan > 5 juta m³, tersedia ~3 juta m³; Kemenkop UKM & ARPI) dan *food loss* komoditas hortikultura/sayuran **29,4% – 35% (hingga 62,8%)**.
- **1 Pelanggan Utama:** Koperasi tani / distributor pangan segar antar-daerah.
- **Alur Agentic (Tanpa Hardware IoT):**
  1. Memantau jadwal pengiriman & API cuaca asli (**Open-Meteo / BMKG**).
  2. Ketika terjadi penundaan rute atau suhu ekstrem di jalur pengiriman, agen menghitung **sisa umur simpan komoditas secara deterministik**.
  3. Agen mencari **gudang dingin mitra terdekat** (dengan kapasitas kosong) atau **pembeli/UMKM pengolah lokal terdekat** untuk skenario *flash sale*.
  4. **HITL:** Pengelola koperasi melihat perbandingan rugi (*Biarkan rusak: -Rp12 jt* vs *Alihkan ke Gudang B: -Rp1,8 jt*) lalu klik **Approve Pengalihan Rute**.
- **Catatan Risiko:** Data kapasitas gudang dingin & armada di demo bersifat simulasi, sehingga butuh simulator peta yang sangat rapi agar meyakinkan saat Q&A.
