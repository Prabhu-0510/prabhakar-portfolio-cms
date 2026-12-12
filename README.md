# Prabhakar A — Developer & AI/ML Portfolio

Portfolio website for **Prabhakar A** — M.E. Computer Science & Engineering student at Meenakshi Sundharajan Engineering College, AI/ML practitioner, and founder of **VISWASHIBΛ LΛBS**.

---

## Tech Stack

- **Core:** React 18 + TypeScript (Strict Mode) + Vite 6
- **Styling:** Tailwind CSS (`#07080C` background, `#11131A` surface, `#7C3AED` violet, `#22D3EE` cyan, Inter & JetBrains Mono)
- **3D Visuals:** Three.js + React Three Fiber + Drei (`DeveloperCore`, `SkillsConstellation`)
- **Animations:** GSAP + `@gsap/react` (with `prefers-reduced-motion` support)
- **Document Viewer:** PDF.js (`pdfjs-dist`) canvas-based view-only document & image viewer
- **CMS & Storage (`/admin` & `api/`):** Vercel Serverless Functions, Supabase PostgreSQL (RLS-locked), Vercel Blob Storage
- **Icons:** Lucide React

---

## Architecture Highlights

- `src/App.tsx` — 11-section single-page portfolio (`hero`, `about`, `education`, `experience`, `work`, `achievements`, `skills`, `process`, `viswashiba-labs`, `insights`, `contact`) plus lazy-loaded `/admin` route.
- `src/data/portfolioData.ts` — Centralized portfolio profile, internships, NEWSCAT, academic awards, VISWASHIBΛ LΛBS initiatives, skills, and technical insights.
- `src/data/educationDocuments.ts` — Chronological 5-stage academic qualification config and document slot mapping.
- `src/sections/AcademicAchievementsSection.tsx` — Dedicated **Academic Achievements & Awards** section (`NEWSCAT — Best Project Award`), separated from research publications and technical insights.
- `src/components/AcademicDocumentViewer.tsx` & `src/utils/pdfViewerScaling.ts` — Portal-mounted PDF.js canvas viewer with dynamic header-offset measurement, `ResizeObserver` responsive scaling (`Fit Page` default, `Fit Width`, zoom, reset), multi-page vertical scrolling, fullscreen, keyboard/focus management, and missing/corrupt document fallbacks.
- `src/pages/AdminDashboard.tsx` & `api/` — Protected administrator dashboard for uploading, previewing, publishing/unpublishing, replacing, restoring version history, and deleting PDF documents.

---

## Local Development

```bash
npm install
npm run dev
```

> **Note:** `npm run dev` runs Vite for static portfolio routes on `http://localhost:3000`. To test `/admin` and `/api/*` serverless functions locally, configure `.env.local` and run `vercel dev`.

---

## Environment Configuration, Supabase & Vercel Blob Setup

Copy `.env.example` to `.env.local` (never commit secrets to Git) and configure the same variables in your Vercel Project Settings:

1. **Supabase PostgreSQL Setup:**
   - Open the Supabase SQL Editor and run `supabase/schema.sql` to create the 6 RLS-locked tables (`portfolio_documents`, `document_versions`, `document_activity_logs`, `admin_login_attempts`, `admin_password_resets`, `admin_credentials`).
   - Set `SUPABASE_URL` and `SUPABASE_SECRET_KEY` (Supabase Secret API key, server-side only; never prefix with `VITE_`).
2. **Vercel Blob Storage Setup:**
   - Link a Vercel Blob store to the project and set `BLOB_READ_WRITE_TOKEN`.
3. **Admin Authentication Setup:**
   - Run `node scripts/hash-admin-password.mjs` to generate `ADMIN_PASSWORD_HASH` (scrypt) and `ADMIN_SESSION_SECRET` (minimum 32 characters).
   - Set `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, and `ADMIN_SESSION_SECRET`.
4. **Optional Password Reset Email (Resend):**
   - Set `RESEND_API_KEY` and `RESEND_FROM_EMAIL`.

---

## Document Upload Workflows

- **Dynamic CMS (`/admin`):** Sign in with the configured admin credentials, upload `.pdf` files (up to 15 MB, validated client- and server-side), preview via `AcademicDocumentViewer`, assign a `portfolio_target` (e.g., `resume`, `education:btech`, `experience:gradtwin-ml-intern`, `experience:pearl-thoughts-frontend-intern`, `project:newscat-framework`), publish/unpublish, replace files with automatic version preservation, or restore prior versions.
- **Static Fallback (`public/documents/`):** Place genuine files matching paths in `src/data/educationDocuments.ts` or `src/data/portfolioData.ts` and set `uploaded: true` only when the file is present.

---

## Build & QA Commands

```bash
npm run lint
npx tsc -b
npm run build
node verify_final_qa.cjs
```
