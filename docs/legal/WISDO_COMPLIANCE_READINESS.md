# WISDO TECH — Platform Release & Compliance Readiness Report

**Report Date:** 2026-12-05  
**Target Release:** WISDO Tools (`/tools`, 22 free browser-local utilities) + WISDO AI Tools (`/ai-tools`, 2 deterministic SMB financial previews + 12 `coming_soon` roadmap items) + 9 dedicated legal & privacy routes (`https://www.wisdotech.in`)  
**Commercial Status:** Free Public Release — Advertisements (`NEXT_PUBLIC_WISDO_ADS_ENABLED` unset/`false`), Paid Subscriptions (`paymentsActive` disabled / `BillingActivationState = "preview_disabled"`), and Unverified AI Modules remain **OFF**.

---

## 1. Executive Release Determination

- **Permitted for Free Public Preview Release (`https://www.wisdotech.in`):**
  - **22 WISDO Tools** (`merge-pdf`, `split-pdf`, `rotate-pdf`, `organize-pdf`, `image-to-pdf`, `image-converter`, `image-compressor`, `image-resizer`, `image-cropper`, `image-watermark`, `pdf-editor`, `compress-pdf`, `protect-pdf`, `unlock-pdf`, `pdf-to-word`, `pdf-to-excel`, `pdf-to-image`, `word-to-pdf`, `csv-to-excel`, `excel-to-csv`, `json-to-csv`, `xml-to-json`) running deterministically inside visitor browsers.
  - **2 Deterministic Financial Preview Workspaces** (`business-doctor`, `profit-intelligence`) marked clearly as illustrative / deterministic arithmetic without ML forecasts.
  - **9 Legal & Governance Pages** (`/privacy-policy`, `/terms-of-service`, `/cookie-policy`, `/ai-disclaimer`, `/acceptable-use`, `/data-privacy`, `/third-party-licenses`, `/grievance-support`, `/refund-cancellation`), updated footer links, and XML sitemap.
- **Strictly Disabled (`coming_soon`, `indexable: false`):**
  - All 12 ML / OCR / Generative AI roadmap modules (`sales-forecast-ai`, `inventory-ai`, `ai-pdf-chat`, `ai-pdf-summarizer`, `document-ocr`, `document-translator`, `smart-pdf-redactor`, `ai-background-eraser`, `ai-object-eraser`, `ai-image-enhancer`, `ai-product-studio`, `ai-document-cleaner`).
- **Advertisements & Paid Billing:** Strictly disabled (`shouldRenderAdSlot` returns disabled; zero ad scripts loaded; zero payment gateways active).
- **Important Caution:** Technical verification checks do **not** constitute legal certification. Review and complete Section 7 (Pending Founder Legal & Platform Actions) with legal counsel before activating commercial monetization or upgrading from free preview.

---

## 2. Dependency, License & SBOM Verification

- **Audited Artifact Inventory:** [LICENSE_AUDIT.md](./LICENSE_AUDIT.md), [THIRD_PARTY_INVENTORY.json](./THIRD_PARTY_INVENTORY.json), [sbom.cyclonedx.json](./sbom.cyclonedx.json) (CycloneDX 1.5 JSON), and [../../THIRD_PARTY_NOTICES.txt](../../THIRD_PARTY_NOTICES.txt).
- **Total Lockfile Packages Audited (Direct + Transitive):** **508**
  - **GPL-only / AGPL / SSPL Packages:** **0**
  - **UNKNOWN License Packages:** **0** *(Legacy `exceljs` + `buffers@0.1.1` `[UNKNOWN]` + `jszip` dual-license transitive chain were cleanly removed and replaced with a pure TypeScript OOXML `.xlsx` codec built on MIT `fflate` in `app/lib/ai-tools/batch-b/xlsx-codec.ts`.)*
  - **Permissive Breakdown:** MIT (`377`), Apache-2.0 (`45`), ISC (`21`), MPL-2.0 (`13`), BSD-2-Clause (`11`), BSD-3-Clause (`4`), BSD (`1`), MIT-0 (`1`), CC0-1.0 (`1`), CC-BY-4.0 (`1`), Python-2.0 (`1`), dual permissive-or-LGPL/GPL choices (`(MIT OR GPL-3.0-or-later): 1`, etc.).
  - **Conditional Binary Components:** **29** (`LGPL-3.0-or-later` `sharp-libvips-*` dynamic optimization binaries bundled under Next.js / `sharp` for server image optimization only — unmodified and never bundled into browser JS).
- **Model & Weight Audit ([MODEL_LICENSE_REGISTER.md](./MODEL_LICENSE_REGISTER.md)):**
  - Repository scans confirmed **zero** `.safetensors`, `.onnx`, `.pt`, `.pth`, `.bin`, `.h5`, `.parquet`, `.ipynb`, or `.env*` secret artifacts.
  - `tesseract.js` was evaluated and **uninstalled** because default worker execution fetches ~15–20 MB traineddata from an external CDN at runtime.
  - `@imgly/background-removal` was **rejected / blocked** due to restrictive commercial/AGPL licensing terms.
- **Asset & Font Audit ([ASSET_RIGHTS_REGISTER.md](./ASSET_RIGHTS_REGISTER.md)):**
  - Fonts (`Outfit`, `Orbitron`, `Inter`, `Playfair Display`, `Mukta Malar`) via `next/font/google`: **OFL-1.1**.
  - Icons (`lucide-react@^0.577.0`): **ISC**. `Sparkles` UI icon references completely removed across navigation, search modal, and tool registry.
  - AI-generated editorial SMB portraits (`public/ai-tools/smb-*.webp`): **Conditional** — approved as non-endorsing editorial imagery; recommended for founder/counsel sign-off prior to paid advertising campaigns.

---

## 3. Build, Security & Vulnerability Summary

- **TypeScript & Lint (`tsc --noEmit`, `npm run lint`):** Passed cleanly with `0` errors and `0` warnings after all WAT 05A & legal edits.
- **Production Next.js Build (`npm run build`):** Passed cleanly (`142/142` static/app routes generated, `0` errors; `productionBrowserSourceMaps` disabled).
- **Spreadsheet & XML Security Fixes:** Verified in headless TS harness (`scratch/verify-wat04c.ts` compiled & executed cleanly via `tsc` + Node v26.13.1):
  - `=`, `+`, `-`, `@` formula prefix cells escaped with leading `'` in `csvTextToXlsxBuffer` / `inspectAndConvertXlsxToCsv`.
  - XXE `<!DOCTYPE` / `<!ENTITY` payloads explicitly rejected by `xmlTextToJson`.
  - PDF password protection verified to refuse unauthenticated `PDFDocument.load(..., { ignoreEncryption: false })`.
  - Zip-bomb / pixel-bomb / magic-byte / path-traversal validators verified (`FILE_SECURITY_LIMITS`: 25 MB/file, 80 MB/batch, 250 max pages, 10,000px max dimension, 40 MP max pixels).
- **Remaining `npm audit --omit=dev` Findings (Unresolved Upstream):**
  - Reported **4 vulnerabilities (3 high, 1 critical)** inside upstream `next@16.1.6` (plus nested `postcss` and `sharp`) and `nodemailer@9.1.1`. Remediation requires breaking upgrades (`next@16.5.0`, `nodemailer@10.6.3`) and remains tracked for scheduled platform maintenance.
  - **0 vulnerabilities** across all browser utility libraries (`fflate`, `zod@4.6.7`, `pdf-lib`, `pdfjs-dist`, `docx`, `mammoth`, `@pdfsmaller/pdf-encrypt-lite`).

---

## 4. Browser Privacy & Network Audit (Verified vs. Incomplete Scope)

### Verified Live Browser Evidence (`http://localhost:3067`)
Monitored real Playwright Chromium network requests, `POST` `/api/*` calls, DOM elements, and console errors:
- **Zero External Network Requests (`externalRequests: []`)** and **Zero Server File Uploads (`apiUploads: []`)** while uploading & processing fixtures in `/tools/merge-pdf` (PDF merge) and `/tools/csv-to-excel` (OOXML generation), and while executing sample sessions in `/ai-tools/business-doctor/app` and `/ai-tools/profit-intelligence/app`.
- **Zero Console Errors (`consoleErrors: []`)**.
- **GENESIS AI Gating:** Confirmed `0` GENESIS DOM elements across `/tools`, `/tools/merge-pdf`, `/tools/csv-to-excel`, `/ai-tools`, `/ai-tools/business-doctor/app`, and `/ai-tools/profit-intelligence/app`.
- **Navigation Badges:** Confirmed blue `NEW` badge on `Tools` and emerald green `NEW` badge on `AI Tools`; zero `PREVIEW` badge text; zero `Sparkles` icons rendered.
- **Consent & Legal Pages:** Verified `/cookie-policy` interactive toggle persists `{"essentialLocal":true,"optionalAnalytics":true,"optionalAds":false,...}` in `wisdo_privacy_prefs_v1` (with `optionalAds` locked `false`), and verified HTTP `200` responses for all 9 dedicated legal routes.

### Explicitly Marked Incomplete Browser Checks
1. **Remaining 20 Live `/tools/*` Workspaces:** Only `/tools/merge-pdf` and `/tools/csv-to-excel` were exercised end-to-end with live file uploads in Chromium during the WAT 05A network privacy audit. The remaining 20 live utilities share the same browser-local processor modules (`batch-a/*`, `batch-b/*`, `pdf.worker.min.mjs`) verified in TypeScript unit checks and earlier UI passes, but were not individually uploaded/clicked in Chromium under network logging.
2. **GENESIS Visibility on Non-Tool Pages:** On local `npx next start`, `/services` showed `servicesGenesis: 0` because `app/lib/genesis-config.ts` disables the chatbot by default outside development unless `NEXT_PUBLIC_GENESIS_CHATBOT_ENABLED=true` is configured in the hosting environment (Vercel). Should be spot-checked on live `www.wisdotech.in/` if GENESIS env var is active in production.

---

## 5. Regulatory & Platform Compliance Alignment

- **India DPDP Act 2023 & DPDP Rules 2025 (G.S.R. 846(E), notified 2025-11-13):**
  - Staggered enforcement milestones documented accurately across `/privacy-policy`, `/data-privacy`, and `/grievance-support` (Rules 1–2, 17–21 active Nov 2025; Rule 4 Consent Managers Nov 2026; Rules 3, 5–16, 22–23 Consent Notices / Erasure / Breach Notification full enforcement May 13, 2027).
  - Current release minimizes personal data collection: browser-local utilities and stateless financial calculators transmit **zero** file bytes or business figures to WISDO servers.
- **Vercel Hosting Eligibility:**
  - Deployment account uses Vercel **Hobby** plan (`wisdo-designs-s-projects/wisdo-designs-website`). Under Vercel Fair Use Guidelines, Hobby tier strictly prohibits monetization, advertisements, and commercial SaaS revenue. **Upgrading to Vercel Pro is mandatory before activating ads or paid plans.**
- **Google AdSense & EEA Consent Readiness:**
  - Advertisements remain strictly off (`NEXT_PUBLIC_WISDO_ADS_ENABLED` disabled; `<AdSlotPlaceholder />` suppressed on all workspaces and admin paths). Enabling AdSense later requires: Vercel Pro plan, approved publisher review on informational pages, and integration of a Google-certified IAB TCF v2.2+ CMP for EEA/UK/Switzerland traffic.

---

## 6. Tool-by-Tool Release Classification (36 Catalogue Items)

| Group | Tool Slug | Status | Security / Privacy / License Notes |
| --- | --- | --- | --- |
| **VERIFIED FOR TECHNICAL RELEASE REVIEW (Live Utilities)** | `merge-pdf`, `csv-to-excel` | Live (`browser_local`) | Permissive OSS + Playwright zero-network upload test passed |
| **CONDITIONAL (Live Utilities — Shared Browser Architecture Verified, Individual Browser Privacy Spot-Check Pending)** | `split-pdf`, `rotate-pdf`, `organize-pdf`, `image-to-pdf`, `image-converter`, `image-compressor`, `image-resizer`, `image-cropper`, `image-watermark`, `pdf-editor`, `compress-pdf`, `protect-pdf`, `unlock-pdf`, `pdf-to-word`, `pdf-to-excel`, `pdf-to-image`, `word-to-pdf`, `excel-to-csv`, `json-to-csv`, `xml-to-json` | Live (`browser_local`) | Verified MIT/Apache/BSD libs + TS functional/security suite (`verify-wat04c`); individual live-Chrome upload pass remains partial |
| **VERIFIED FOR TECHNICAL RELEASE REVIEW (AI Previews — Deterministic Only)** | `business-doctor`, `profit-intelligence` | Preview (`session_local`) | Pure WISDO TS math + deterministic rules; Playwright network audit passed (0 uploads); disclaimers linked |
| **BLOCKED — Licensing / External Model Dependency** | `ai-background-eraser`, `document-ocr` | `coming_soon` (`disabled`) | Restrictive `@imgly/background-removal` license / CDN model fetch (`tesseract.js`) |
| **DISABLED — Server ML / Infra Pending** | `sales-forecast-ai`, `inventory-ai`, `ai-pdf-chat`, `ai-pdf-summarizer`, `document-translator`, `smart-pdf-redactor`, `ai-object-eraser`, `ai-image-enhancer`, `ai-product-studio`, `ai-document-cleaner` | `coming_soon` (`disabled`) | Require server AI APIs, dataset validation, commercial model licenses & Vercel Pro |

---

## 7. Remaining Open Compliance & Founder Actions

1. **Founder Legal Disclosures:** Populate official entity registration type/name, GSTIN/CIN (if registered), physical postal address for formal notices, and designated Grievance Officer name/contact hours on `/grievance-support`, `/privacy-policy`, and `/terms-of-service` (currently discloses `wisdotech1@gmail.com` / Chennai location).
2. **Vercel Plan Upgrade Before Monetization:** Upgrade `wisdo-designs-s-projects` from Vercel Hobby to **Vercel Pro** prior to activating AdSense, subscriptions, or commercial client SaaS billing.
3. **Counsel Review:** Legal review of DPDP Rules 2025 compliance, Consumer Protection (E-Commerce) Rules (before paid plans), and AI-generated SMB imagery rights (`public/ai-tools/smb-*.webp`) before paid marketing campaigns.
4. **Upstream Dependency Maintenance:** Plan Next.js (`16.1.6` -> `16.5+`) and Nodemailer (`9.1.1` -> `10.6.3+`) major upgrades when ready to resolve the remaining 4 `npm audit` items.
5. **Remaining Spot-Checks:** Optional quick spot-check of remaining 20 `/tools/*` browser file-upload runs and GENESIS widget state on live `www.wisdotech.in/` (if `NEXT_PUBLIC_GENESIS_CHATBOT_ENABLED=true` is configured in Vercel environment settings).
