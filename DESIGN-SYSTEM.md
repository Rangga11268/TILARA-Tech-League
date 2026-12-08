# Design System & Rencana Desain UI — TILARA

**Tim:** `RiksaKarsa` | **Produk:** `TILARA` (*Inspeksi • Perbaikan • Bukti*)  
**Standar Acuan:** Vercel Geist, GitHub Primer, & IBM Carbon (WCAG 2.2 Level AA/AAA).

---

## 1. Arsitektur Token 3 Lapis (*Primitive → Semantic → Component*)

### Lapis 1 — Primitive Tokens (Nilai Mentah)
- **Neutrals:** `--ink-950: #0B1120`, `--ink-900: #0F172A`, `--ink-800: #1E293B`, `--ink-700: #334155`, `--ink-400: #94A3B8`, `--ink-50: #F8FAFC`, `--white: #FFFFFF`
- **Brand (Electric Mint-Jade):** `--mint-400: #00D492`, `--teal-600: #059669`, `--teal-700: #047857`
- **Status:** `--rose-400: #FB7185`, `--rose-600: #E11D48`, `--amber-400: #FBBF24`, `--sky-400: #38BDF8`

### Lapis 2 — Semantic Tokens (Dark Mode Default + Light Mode)
| Semantic Token | Dark Mode (`[data-theme="dark"]`) | Light Mode (`[data-theme="light"]`) | Peran |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#0B1120` | `#F8FAFC` | Background utama halaman |
| `--layer-01` | `#0F172A` | `#FFFFFF` | Panel 3-kolom, kartu utama |
| `--layer-02` | `#1E293B` | `#F1F5F9` | Nested card, input field, code header |
| `--border-subtle` | `rgba(255,255,255,0.08)` | `rgba(15,23,42,0.10)` | Garis pemisah panel |
| `--fg-default` | `#F8FAFC` (17.8:1 AAA) | `#0F172A` (17.8:1 AAA) | Teks & judul utama |
| `--fg-muted` | `#94A3B8` (6.4:1 AA) | `#475569` (7.5:1 AAA) | Metadata, label sekunder |
| `--accent-primary` | `#00D492` (10.6:1 AAA) | `#059669` (4.6:1 AA) | Sorotan aktif, focus ring, skor lolos |
| `--status-critical` | `#FB7185` (7.1:1 AA) | `#E11D48` (5.0:1 AA) | *Keyboard trap*, pelanggaran kritis |
| `--status-warning` | `#FBBF24` (11.4:1 AAA) | `#B45309` (5.0:1 AA) | Peringatan semantik (`alt` teks) |

### Lapis 3 — Component Tokens (Contoh Cakupan)
- `--button-primary-bg-rest: #059669`, `--button-primary-bg-hover: #047857`, `--button-primary-fg: #FFFFFF`
- `--focus-ring-outer: #00D492`, `--focus-ring-inner: #0B1120` (*dual-ring* agar selalu kontras di background terang maupun gelap).

---

## 2. State Interaktif & Aksesibilitas Wajib
- **Focus-Visible:** Dual-ring `2px solid var(--focus-ring-outer)` + `2px` offset di seluruh tombol, input, tab, dan pin viewport.
- **Disabled vs Loading (Primer/Geist):** Hindari atribut HTML `disabled` pada tombol saat *loading* agar tidak hilang dari fokus keyboard/screen reader—gunakan `aria-disabled="true"` + spinner *in-place* tanpa menggeser layout.
- **Validasi Form:** Validasi dilakukan **on blur** (bukan setiap ketikan); gunakan `aria-invalid="true"` + `aria-describedby` (jangan hanya warna border).
- **Reduced Motion:** Bungkus transisi dalam `@media (prefers-reduced-motion: no-preference)`; animasi perhatian maksimal **5 detik** tanpa kedipan > 3x/detik.

---

## 3. Elevation, Motion, & Layout Grid
- **Layering (Carbon Model):** Di Dark Mode, setiap lapisan bertumpuk naik 1 tingkat lebih terang (`#0B1120` → `#0F172A` → `#1E293B`), tidak menumpuk *drop-shadow* berat.
- **Motion Timing:** `fast-01` (`70ms` tombol/toggle), `fast-02` (`110ms` fade), `moderate-01` (`150ms` ekspansi kecil), `moderate-02` (`240ms` panel/toast). Easing standar: `cubic-bezier(0.2, 0, 0.38, 0.9)`.
- **Grid & Breakpoints:** Mini-unit `4px`/`8px`; 5 breakpoint (`320px`, `672px`, `1056px`, `1312px`, `1584px`), target klik minimal `24×24 CSS px` (ideal `40–44px`).

---

## 4. Spesifikasi Komponen Inti
1. **Button:** Maksimal 1 *Primary CTA* per layar (`Approve & Create PR`); tombol ikon wajib punya `aria-label` + tooltip; dukung `Space` & `Enter`.
2. **Input:** Wajib punya `<label>` terlihat (bukan placeholder sebagai label) + `aria-describedby`; dukung mode monospace untuk URL/Repo & `Esc` untuk bersihkan cepat.
3. **Badge / StateLabel:** Tidak hanya mengandalkan warna—sertakan teks/ikon (`Critical`, `Verified 0-Regression`).
4. **Dialog / Modal (HITL Confirmation):** `role="dialog"`, `aria-modal="true"`, kunci scroll body, *trap* `Tab`, tutup via `Esc`, dan fokus awal pada tombol **Batal** untuk aksi destruktif.
5. **Diff / Code Block:** Gunakan baris `added`/`removed` khusus (bukan komentar `// added` agar copy-paste tidak rusak) + tombol salin + nomor baris.

---

## 5. Urutan Frame di FigCraft
1. **Frame 1 — `Design System`:** 3-tier color tokens, dual-ring focus states, tipografi (`Inter` + `JetBrains Mono`), & komponen inti.
2. **Frame 2 — `/` (Landing & Instant Audit):** Form URL/Repo tanpa login + tombol `⚡ Coba pada BatikNusa Store`.
3. **Frame 3 — `/audit/[id]` (3-Panel Inspector):** Visual Viewport + *Feel the Fix* Audio (5 kol) | Live Agent Trace (3 kol) | Issue List + Diff + HITL Approve (4 kol).
4. **Frame 4 — `/history`:** Tabel riwayat skor & tombol ekspor PDF/JSON.
5. **Frame 5 — `Poster 4:5 (1080×1350 px)`:** Visual *Before vs After* + alur agen + **QR Code** preview karya.
