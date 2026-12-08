# Arsitektur Teknis & Referensi Starter Pack — TILARA

Dokumen ini merinci arsitektur sistem, daftar *tool* agen AI, skema database, struktur folder proyek modern (2026), serta referensi *starter pack* untuk **TILARA**.

---

## 1. Diagram Arsitektur Sistem

> **Catatan Deployment Kritis:** Playwright + headless Chromium membutuhkan binary & RAM (~300MB+) yang **tidak dapat berjalan di Vercel Serverless Functions**. Oleh karena itu, Frontend (`apps/web`) dan Browser Agent Worker (`apps/worker`) dipisah secara bersih.

```mermaid
flowchart LR
    U["Developer / Juri (Browser)"] -->|1. Input URL / GitHub Repo| WEB["apps/web (Next.js + Tailwind @ Vercel)"]
    WEB -->|2. Create Audit Job| DB[("Supabase PostgreSQL")]
    WEB -->|3. Trigger Job + Stream Trace| WORKER["apps/worker (Node.js + TS @ Docker/Railway)"]

    subgraph AGENT["Agentic Loop (Gemini API + Playwright)"]
        direction TB
        P["Planner Agent (Task Decomposition)"] --> T1["Tool 1: run_axe_audit (axe-core)"]
        P --> T2["Tool 2: run_headless_keyboard_sim (Playwright Tab/Esc)"]
        P --> T3["Tool 3: inspect_accessibility_tree (CDP)"]
        P --> T4["Tool 4: analyze_visual_context (Gemini Vision)"]
        T1 & T2 & T3 & T4 --> CODER["Coder Agent (Patch Generator)"]
        CODER --> T5["Tool 5: verify_sandbox_patch (Re-run Probe < 5s)"]
    end

    WORKER --> AGENT
    AGENT -->|4. Save Findings, Diff, & Proof| DB
    WEB -->|5. Feel the Fix Audio + Diff UI| U
    U -->|6. HITL: Approve & Create PR| WEB
    WEB -->|7. Tool 6: create_github_pr| GH["GitHub REST API"]
```

---

## 2. Tech Stack & Pembagian Layanan

| Komponen | Teknologi & Library Utama | Lokasi Hosting |
| :--- | :--- | :--- |
| **Frontend Workspace (`apps/web`)** | Next.js (App Router), React, TypeScript, Tailwind CSS, `diff` / Monaco Diff Viewer, Web Speech API | **Vercel** |
| **Target Demo Store (`apps/demo-store`)** | Next.js / Static HTML+Tailwind (Toko Online Batik Sintetis dengan 3 jebakan WCAG) | **Vercel** |
| **Browser & Agent Worker (`apps/worker`)** | Node.js 22+, TypeScript, Fastify/Hono HTTP API, `playwright`, `@axe-core/playwright`, `@google/genai` | **Railway / Render / VPS (Docker)** |
| **Database & Realtime Trace** | Supabase (PostgreSQL + Realtime / Polling untuk live trace agen) | **Supabase Cloud** |
| **GitOps Integration** | GitHub REST API (`@octokit/rest`) untuk `fetch_repo_source` & `create_github_pr` | **GitHub** |

---

## 3. Spesifikasi Tool Agen (`@google/genai` Function Calling)

| Nama Tool | Input | Output / Efek Samping |
| :--- | :--- | :--- |
| `run_axe_audit` | `url` | Daftar pelanggaran WCAG 2.2 (id, impact, selector, html snippet). |
| `run_headless_keyboard_sim` | `url`, `maxTabs` | Sequence elemen fokus (`Tab`/`Shift+Tab`), deteksi *keyboard trap* saat modal terbuka, status `Esc`, & screenshot titik fokus. |
| `inspect_accessibility_tree` | `url`, `selectors[]` | Snapshot Accessibility Tree (role, accessible name) persis seperti yang dibaca screen reader. |
| `analyze_visual_context` | `screenshotBase64`, `domContext` | Penilaian apakah `alt` / `aria-label` bermakna secara visual + usulan teks Bahasa Indonesia yang akurat. |
| `fetch_repo_source` | `repoUrl`, `selectorOrText` | Mencari file komponen terkait (`CartModal.tsx`, `ProductCard.tsx`) dan mengembalikan isi file sumber. |
| `verify_sandbox_patch` | `originalHtmlOrDom`, `patch` | Menerapkan patch di sandbox terisolasi, menjalankan ulang `axe-core` + `Tab` probe, mengembalikan skor baru (`Before → After`) & status regresi. |
| `create_github_pr` | `repoUrl`, `branchName`, `files[]`, `auditSummary` | **Hanya dipanggil setelah klik Approve (HITL).** Membuat branch, commit perubahan, dan membuka Pull Request di GitHub. |

---

## 4. Skema Database Inti (Supabase PostgreSQL)

- **`audits`**: `id`, `target_url`, `repo_url`, `status` (`queued` | `running` | `awaiting_approval` | `pr_created` | `failed`), `score_before`, `score_after`, `pr_url`, `created_at`
- **`agent_traces`**: `id`, `audit_id`, `step_order`, `phase` (`plan` | `tool_call` | `sandbox_verify` | `hitl`), `tool_name`, `message`, `payload_json`, `created_at`
- **`findings`**: `id`, `audit_id`, `layer` (`axe_core` | `keyboard_sim` | `vision_semantic`), `severity`, `selector`, `wcag_rule`, `sr_text_before`, `sr_text_after`, `patch_diff`, `approved` (`boolean`)

---

## 5. Struktur Folder Proyek Modern (Era 2026 Monorepo)

Menggunakan **pnpm Workspaces + Turborepo** agar tipe data (*shared types*) antara `apps/web` dan `apps/worker` sinkron dan rapi:

```text
tilara/
├── apps/
│   ├── web/                        # Next.js App Router (Dashboard, 4-Panel UI, Feel the Fix)
│   │   ├── src/
│   │   │   ├── app/                # App Router pages & API routes (GitHub PR trigger)
│   │   │   ├── components/         # VisualCanvas, AgentTracePanel, DiffApprovalGate, AudioSim
│   │   │   └── lib/                # Supabase client, Web Speech helper
│   │   └── package.json
│   ├── worker/                     # Node.js + Playwright + @axe-core/playwright + Gemini Agent
│   │   ├── src/
│   │   │   ├── agent/              # Planner, Coder, & Gemini Function Calling loop
│   │   │   ├── tools/              # axeAudit.ts, keyboardProbe.ts, cdpTree.ts, visionAudit.ts
│   │   │   ├── sandbox/            # Patch applier & re-verification runner
│   │   │   └── server.ts           # HTTP endpoint (Hono/Fastify)
│   │   ├── Dockerfile              # mcr.microsoft.com/playwright base image
│   │   └── package.json
│   └── demo-store/                 # Toko Online Batik Sintetis (Target demo 3 jebakan WCAG)
│       └── ...
├── packages/
│   └── shared/                     # Shared TypeScript interfaces (AuditJob, Finding, AgentTrace)
├── docs/
│   └── software-development.pdf    # Guidebook resmi Tech League 2026
├── PLAN.md
├── PRD.md
├── ARCHITECTURE.md
├── turbo.json
├── pnpm-workspace.yaml
└── README.md                       # Wajib memuat 9 section sesuai Guidebook hal. 17
```

---

## 6. Referensi Starter Pack (Untuk Acuan Setup, Tidak Wajib Dipakai Mentah)

Jika ingin melihat pola *monorepo* Next.js + TypeScript + Background Worker / Playwright era 2025–2026 sebagai referensi struktur:

1. **`monqdz/tokyo-monorepo`** (`https://github.com/monqdz/tokyo-monorepo`)  
   - *Stack:* Turborepo + Next.js + Supabase + Tailwind + `apps/workers` terpisah. Sangat mirip dengan pemisahan `apps/web` + `apps/worker` kita.
2. **`t3-oss/create-t3-turbo`** (`https://github.com/t3-oss/create-t3-turbo`)  
   - *Stack:* Standar komunitas untuk Turborepo + Next.js + TypeScript + shared packages (`packages/`).
3. **`nrwl/nextjs-template`** (`https://github.com/nrwl/nextjs-template`)  
   - *Stack:* Template resmi Nx dengan Next.js App Router + Tailwind + konfigurasi Playwright terintegrasi.
4. **`faizkhairi/next-boilerplate`** (`https://github.com/faizkhairi/next-boilerplate`)  
   - *Stack:* Turborepo + pnpm Workspaces + Next.js + Tailwind + Playwright.

> **Saran Praktis:** Untuk kecepatan 30 hari tanpa *boilerplate bloat*, cukup inisialisasi manual dengan `pnpm init` + `pnpm-workspace.yaml` + `npx create-next-app@latest apps/web` (lalu tambah `apps/worker` berisi `playwright`, `@axe-core/playwright`, dan `@google/genai`), sembari mencontoh struktur folder di atas.
