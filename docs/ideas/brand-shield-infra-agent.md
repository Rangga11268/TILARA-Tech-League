# Rencana Kandidat #3: Brand-Shield Infra Agent (Pemburu Klaster Toko Palsu UMKM)

**Tim:** RiksaKarsa — Tech League GDGoC IPB 2026/2027  
**Target Code Freeze:** 6 Januari 2027, 23:59 WIB  
**Inspirasi Juara:** `PRIME` (Juara 2 Garuda Hacks 7.0 — *Gemini Vision + Infrastructure Fingerprinting + Auto-Cluster Blocking*)

---

## 1. Masalah Nyata & Satu Pelanggan Utama
* **Satu Pelanggan Utama:** Pemilik *Brand* Lokal / UMKM D2C Indonesia (fashion, batik, skincare, kopi, kerajinan) yang foto produk, nama merek, dan testimoninya dibajak oleh situs *phishing* COD atau toko palsu di media sosial/web.
* **Masalah:** Begitu 1 situs palsu dilaporkan, komplotan penipu langsung membuat 5–10 domain baru di server/registrar yang sama dalam hitungan jam. Pemilik UMKM kehilangan penjualan, reputasi merek rusak akibat barang palsu/penipuan COD, dan tidak punya tim IT untuk melacak infrastruktur penipu.
* **Kenapa Tidak Bisa Diganti ChatGPT:** ChatGPT tidak bisa melakukan *live* DNS lookup, cek WHOIS umur domain, melacak IP/ASN & *redirect chain*, atau mencocokkan sidik jari infrastruktur lintas-domain terhadap database klaster penipu bersama.

---

## 2. Arsitektur 4 Pilar Wajib Tech League
1. **Trigger & Multimodal Input (Beyond Text):**
   * Pemilik UMKM cukup memasukkan 1 URL mencurigakan (atau unggah tangkapan layar iklan palsu) + katalog referensi mereknya.
   * Sistem langsung memicu investigasi otomatis tanpa perlu menulis prompt.
2. **Reasoning & Task Decomposition (Gemini Function Calling + Vision):**
   * Memecah investigasi menjadi 4 sub-tugas: Inspeksi Jaringan & Redirect URL → Audit Visual Halaman vs Katalog Asli (Gemini Vision) → Pencocokan Sidik Jari Infrastruktur (IP/Nameserver/Registrar) ke Database Klaster → Penyusunan Paket Bukti & Draf *Takedown Notice* (`PENDING_APPROVAL`).
3. **Tool Calling & Action Execution (Backend Nyata):**
   * `inspect_url_infrastructure(url)` — **tool jaringan nyata** di Node.js (`dns.resolve`, `fetch` redirect chain, WHOIS/RDAP umur domain, SSL issuer).
   * `compare_brand_visual(screenshot, brand_assets)` — Gemini Vision memverifikasi apakah foto produk/logo asli UMKM dicuri dan mendeteksi diskon tidak wajar (misal 80% + COD paksa).
   * `query_scam_cluster_db(ip, nameserver, registrar)` — query SQL mencari domain kembaran lain di infrastruktur yang sama (efek *compounding* seperti `PRIME`).
   * `stage_takedown_packet(payload)` — simpan paket bukti berstatus `PENDING_APPROVAL`.
   * *(Pasca-Approve)* `generate_evidence_pdf()` & `dispatch_takedown_webhook()` — ekspor PDF Bukti Pelanggaran bertanda waktu (hash SHA-256) + kirim *takedown notice* ke kontak *abuse* registrar/hosting & publikasikan ke daftar blokir komunitas UMKM.
4. **Human-in-the-Loop (HITL) Legal/Reputation Gate:**
   * Melaporkan domain palsu (*takedown* & *blacklist*) adalah aksi hukum/reputasi permanen; salah lapor terhadap *reseller* resmi bisa merugikan bisnis sendiri.
   * Pemilik UMKM memeriksa perbandingan bukti visual + data WHOIS + daftar domain kembaran, menandai apakah itu **Penipu** atau **Reseller Resmi (Whitelist)**, lalu klik **Approve & Kirim Takedown**.

---

## 3. Tampilan UI (Anti-"Chat Wrapper")
* **70% Layar Utama:** Peta Graf Klaster Infrastruktur (Domain Target ↔ IP/Nameserver ↔ Domain Kembaran), panel perbandingan visual (Produk Asli vs Situs Palsu), dan tabel metadata DNS/WHOIS *live*.
* **30% Panel Samping:** Input URL/Screenshot + Kasus Demo, Jejak Tool Calling Jaringan, Kartu Keputusan HITL (*Takedown* vs *Whitelist Reseller*), dan tombol unduh **PDF Bukti Pelanggaran**.

---

## 4. Batasan MVP (Sebelum 6 Jan 2027)
* **Dikerjakan:** Live Node.js DNS/RDAP/Redirect inspector, Gemini Vision brand comparison, Persistent DB klaster domain + *whitelist* reseller, Generator PDF bukti + hash, Webhook simulasi pengiriman *abuse report*.
* **Tidak Dikerjakan:** Crawling massal seluruh internet/Instagram secara otomatis, integrasi API resmi Komdigi/HAKI (pakai ekspor PDF siap unggah + email/webhook *abuse* registrar).
