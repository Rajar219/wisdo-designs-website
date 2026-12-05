# WISDO AI Tools — Commercial Platform Architecture (WAT 04)

## 1. Platform Overview & Directory Structure

WISDO AI Tools expands WISDO TECH (`www.wisdotech.in`) into a modular multi-user utility and business intelligence platform under Next.js 16 App Router while preserving existing marketing routes and the GENESIS runtime without modification.

### Key Modules Implemented

| Layer | File Path | Responsibility |
| --- | --- | --- |
| Registry (36 Tools) | `app/lib/ai-tools/registry.ts` | Single source of truth for all 36 tools across 7 categories, status tracking (`live`, `interactive_preview`, `coming_soon`), batch assignments (`A`–`E`), indexability, and runtime flags. |
| Entitlements & Limits | `app/lib/ai-tools/entitlements.ts` | Plan limits (`maxFileSizeMb`, `maxBatchFiles`, `monthlyAiCredits`, `adFree`, `advancedToolsAccess`), inactive billing contract (`preview_disabled`), and usage ledger types. |
| Auth & RBAC Contract | `app/lib/ai-tools/platform/auth-rbac.ts` | Roles (`anonymous_free`, `registered_free`, `pro_subscriber`, `business_subscriber`, `admin`), `authorizeToolAccess()`, and `requireAdminSession()`. |
| API Gateway Contract | `app/lib/ai-tools/platform/gateway-contract.ts` | Distributed Redis sliding-window rate-limit policies, `15_000 ms` worker timeout, `Idempotency-Key` dispatch records, and `private, no-store` cache rules. |
| Advertisement Config | `app/lib/ai-tools/platform/ads-config.ts` | Global off switch (`NEXT_PUBLIC_WISDO_ADS_ENABLED`, default `false`), route exclusions (`ROUTE_AD_POLICIES`), and reserved slot dimensions (`AD_SLOT_RESERVATIONS`). |
| Database Reference DDL | `app/lib/ai-tools/platform/db-schema.sql` | PostgreSQL schema (`users`, `sessions`, `subscriptions`, `credit_ledgers`, `usage_events`, `tool_configs`, `ad_policies`, `audit_logs`). |
| Binary File Security | `app/lib/ai-tools/security/file-validator.ts` | Magic-byte header validation, path-traversal filename sanitization, `25 MB` single-file cap, `80 MB` batch cap, `250` PDF page cap, `10000px` side / `40 MP` pixel cap. |
| Batch A PDF Engine | `app/lib/ai-tools/batch-a/pdf-processor.ts` | Client-side `pdf-lib` + `fflate` execution for Merge, Split (range or ZIP), Rotate, Organize, and Image-to-PDF with `AbortSignal` cancellation. |
| Batch A Image Engine | `app/lib/ai-tools/batch-a/image-processor.ts` | Client-side Canvas + `createImageBitmap` + `fflate` execution for Converter, Compressor, Resizer, Cropper, and Watermark with EXIF stripping & ZIP export. |
| Health Endpoint | `app/api/ai-tools/health/route.ts` | Stateless `GET` health probe (`Cache-Control: private, no-store`). |
| Hub & Catalogue UI | `app/ai-tools/page.tsx` & `app/ai-tools/components/MarketplaceCatalogue.tsx` | Searchable, category-filterable 36-tool directory integrated beneath the Screen 01 Business Intelligence showcase. |
| Batch A Workspaces | `app/ai-tools/[slug]/page.tsx`, `app/ai-tools/[slug]/app/page.tsx`, `app/ai-tools/components/BatchAToolRouter.tsx` | SEO landing pages (`SoftwareApplication`, `BreadcrumbList`, `FAQPage` JSON-LD for live tools; `noindex` for unfinished tools) + lazy-loaded PDF/Image workspaces inside `UtilityWorkspaceShell`. |
| Admin Governance UI | `app/ai-tools/admin/page.tsx` & `AdminConsolePreview.tsx` | Read-only governance preview (`noindex, nofollow`) covering the 36-tool matrix, simulated kill-switch, tier limits, ad policies, and gateway config. |

---

## 2. Complete 36-Tool Catalogue & Batch Status

### Available Today (12 Modules)
- **Business Intelligence (2 Interactive Previews)**: `business-doctor`, `profit-intelligence`
- **Batch A PDF Utilities (5 Live Browser-Local)**: `merge-pdf`, `split-pdf`, `rotate-pdf`, `organize-pdf`, `image-to-pdf`
- **Batch A Image Utilities (5 Live Browser-Local)**: `image-converter`, `image-compressor`, `image-resizer`, `image-cropper`, `image-watermark`

### Locked Upcoming Batches (24 Modules — Marked `Coming Soon`, `noindex`)
- **Batch B (Document Viewing, Compression & Tabular Conversions — 8 tools)**:
  `pdf-editor` (viewer/annotations), `compress-pdf`, `pdf-to-image`, `csv-to-excel`, `excel-to-csv`, `json-to-csv`, `xml-to-json`, `protect-pdf`
- **Batch C (Verified Client/Server ML Document & Image — 4 tools)**:
  `unlock-pdf` (authorized password removal only), `document-ocr`, `ai-background-eraser`, `ai-document-cleaner`
- **Batch D (Business Intelligence Forecasting & Document Conversion — 7 tools)**:
  `sales-forecast-ai`, `inventory-ai`, `pdf-to-word`, `pdf-to-excel`, `word-to-pdf`, `ai-pdf-summarizer`, `smart-pdf-redactor`
- **Batch E (Generative & Multilingual AI Suite — 5 tools)**:
  `ai-pdf-chat`, `document-translator`, `ai-object-eraser`, `ai-image-enhancer`, `ai-product-studio`

---

## 3. SEO & Google Search Console Operations

1. **Dynamic XML Sitemap (`app/sitemap.ts`)**: Publishes public marketing pages, `/ai-tools`, plus the 12 tool routes returned by `getIndexableToolRoutes()` (the 2 BI landing pages and the 10 live Batch A landing pages — 13 AI Tools indexable URLs total). Unfinished `coming_soon` tools and all interactive `/app` workspaces are excluded.
2. **Robots Policy (`app/robots.ts`)**: Disallows `/private/`, `/api/`, `/ai-tools/*/app`, and `/ai-tools/admin`.
3. **Structured Data**: Each live Batch A landing page outputs valid `SoftwareApplication`, `BreadcrumbList`, and `FAQPage` schema.
4. **Search Console Submission**: After live deployment approval, submit `https://wisdotech.in/sitemap.xml` (or primary verified canonical domain) inside Google Search Console → **Indexing → Sitemaps** and verify URL Inspection on `/ai-tools/merge-pdf` and `/ai-tools/image-compressor`.
