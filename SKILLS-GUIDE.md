# Panduan AGY Skills Terpilih untuk Proyek TILARA

Dokumen ini merangkum **Antigravity (AGY) Skills** yang sudah diaudit dan dipilih secara selektif dari ekosistem lokal untuk memastikan kualitas desain, kode, aksesibilitas, dan presentasi **`TILARA`** tetap tinggi tanpa *bloat*.

---

## 1. Desain, UI/UX, & Branding
| Nama Skill | Path Lokasi | Kapan & Kenapa Dipakai |
| :--- | :--- | :--- |
| **`design`** | `/home/darellrangga/.gemini/config/skills/design/SKILL.md` | Panduan terpadu token desain, UI styling, dan aset visual. |
| **`design-system`** | `/home/darellrangga/.gemini/config/skills/design-system/SKILL.md` | Menjaga konsistensi token warna (`#0B1120`, `#00D492`, `#059669`) & tipografi. |
| **`logo-design`** | `/home/darellrangga/.gemini/config/skills/logo-design/SKILL.md` | Audit SVG (`svg_audit.py`), ekspor favicon/app-icon, & lembar uji visual. |
| **`antislop-ui`** & **`antislop-human`** | `/home/darellrangga/.gemini/config/skills/antislop-ui/SKILL.md` | Mencegah UI terlihat generik (*AI slop*) dan memastikan kontras & fokus keyboard aplikasi `TILARA` sendiri lolos WCAG. |
| **`web-design-guidelines`** | `/home/darellrangga/.gemini/config/skills/web-design-guidelines/SKILL.md` | Review akhir antarmuka web terhadap standar aksesibilitas & UX modern. |

---

## 2. Pengembangan Frontend, Playwright, & Kualitas Kode
| Nama Skill | Path Lokasi | Kapan & Kenapa Dipakai |
| :--- | :--- | :--- |
| **`playwright-testing`** | `/home/darellrangga/.gemini/config/skills/playwright-testing/SKILL.md` | Referensi terbaik untuk membangun `run_headless_keyboard_sim` & *sandbox verification* yang stabil tanpa *flaky*. |
| **`a11y-debugging`** | `/home/darellrangga/.gemini/config/plugins/chrome-devtools-plugin/skills/a11y-debugging/SKILL.md` | Panduan audit ARIA, *focus states*, navigasi keyboard, dan kontras via Chrome DevTools. |
| **`api-and-interface-design`** | `/home/darellrangga/.gemini/config/skills/api-and-interface-design/SKILL.md` | Menjaga kontrak tipe data (`packages/shared`) antara `apps/web` (Next.js) dan `apps/worker` (Node/Playwright). |
| **`security-and-hardening`** | `/home/darellrangga/.gemini/config/skills/security-and-hardening/SKILL.md` | Mengamankan input URL (mencegah SSRF pada Playwright worker) dan token GitHub OAuth. |
| **`debugging-and-error-recovery`** | `/home/darellrangga/.gemini/config/skills/debugging-and-error-recovery/SKILL.md` | Penanganan error sistematis agar demo *single-take* tidak macet jika target URL timeout. |

---

## 3. Riset, Dokumentasi, & Presentasi Final
| Nama Skill | Path Lokasi | Kapan & Kenapa Dipakai |
| :--- | :--- | :--- |
| **`deep-research`** | `/home/darellrangga/.gemini/config/skills/deep-research/SKILL.md` | Validasi fakta & sitasi data (Susenas BPS, Deque 57% Ceiling, studi 41 portal) untuk Proposal Teknis. |
| **`slides`** | `/home/darellrangga/.gemini/config/skills/slides/SKILL.md` | Menyusun *pitch deck* interaktif & terstruktur untuk Final Zoom (17 Jan 2027). |
| **`humanizer-indonesia`** | `/home/darellrangga/.gemini/config/skills/humanizer-indonesia/SKILL.md` | Merapikan bahasa Proposal Teknis (10 halaman) agar mengalir alami dalam Bahasa Indonesia, tidak kaku seperti terjemahan AI. |

---

## Catatan Penggunaan
- **Jangan aktifkan semua skill sekaligus** agar konteks tetap ringan. Panggil hanya skill yang sesuai dengan fase kerja saat itu (misalnya: `design-system` + `antislop-ui` saat mendesain UI di FigCraft/Next.js; `playwright-testing` + `security-and-hardening` saat membangun `apps/worker`; `humanizer-indonesia` saat menulis Proposal Teknis).
