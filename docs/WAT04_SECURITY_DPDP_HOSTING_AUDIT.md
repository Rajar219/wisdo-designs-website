# WISDO AI Tools — Security, Privacy (DPDP Act), License & Hosting Audit

## 1. Security Threat Controls & Validation Summary

### Client-Side Processing Guarantees (Batch A)
- **Zero Server File Retention**: All 10 Batch A utilities (`pdf-processor.ts`, `image-processor.ts`) execute 100% inside the visitor's browser tab. No file bytes are uploaded to Next.js API routes, object storage, or external AI endpoints.
- **Magic-Byte Signature Verification (`file-validator.ts`)**:
  - PDFs are checked for `%PDF-` header bytes (`0x25 0x50 0x44 0x46 0x2D`) regardless of filename extension.
  - Images verify PNG, JPEG (`FFD8FF`), WEBP (`RIFF...WEBP`), GIF, and BMP magic signatures before `createImageBitmap` decoding.
- **Filename & Path-Traversal Sanitization**: `sanitizeFilename()` strips Windows/POSIX separators, `..`, control characters, and reserved characters before constructing ZIP entries or download names.
- **Resource & Zip-Bomb / Pixel-Bomb Guards**:
  - `FILE_SECURITY_LIMITS`: `25 MB` max single file, `80 MB` max total batch, `20` files max per batch, `250` max PDF pages, `10000px` max side dimension, `40 MP` (`40_000_000` px) max decoded pixel area.
- **Memory & Object URL Cleanup**: Both `PdfBatchWorkspace.tsx` and `ImageBatchWorkspace.tsx` register every `URL.createObjectURL()` handle and revoke them on clear/reset/unmount, plus support `AbortController` cancellation mid-batch.
- **EXIF Metadata Stripping**: Re-rendering images via HTML5 Canvas drops embedded GPS coordinates, camera serial numbers, and EXIF tags on export.

### Future Multi-User Security Boundaries (Designed, Inactive Until DB/Auth Activation)
- Server authorization checks (`auth-rbac.ts`) reject client-side `localStorage` flags for entitlements or roles; production enforcement requires signed server sessions (`sessions` table) and PostgreSQL atomic credit ledger updates (`credit_ledgers`).
- Worker gateway configuration (`gateway-contract.ts`) enforces `15_000 ms` timeouts, `Idempotency-Key` deduplication, `private, no-store` response headers, and Redis sliding-window rate limits per role (`20` req/min anonymous free up to `300` req/min business organization).

---

## 2. Digital Personal Data Protection (DPDP) Act 2023 Alignment

| Requirement | Current Implementation Status | Production Activation Requirement |
| --- | --- | --- |
| Purpose Limitation & Data Minimization | Batch A processes files locally; zero user files or financial inputs are transmitted to servers. | Keep ephemeral uploaded worker files strictly time-bounded (`<= 15 min` auto-delete) when Batch B/C server tools are introduced. |
| Consent Notice | Utility workspace header includes `Browser-Local` privacy disclosure popover; Business Doctor & Profit Intelligence require explicit session consent toggle before analysis. | Record `dpdp_consent_version` and `dpdp_consent_at` timestamps in PostgreSQL `users` table upon account registration. |
| Right to Erasure & Grievance Officer | No PII stored today on `/ai-tools`. | Add `/ai-tools/privacy` grievance contact workflow and hard-delete cascade across `users`, `sessions`, and `usage_events` anonymization (`ON DELETE SET NULL`). |

---

## 3. Commercial License Audit (Installed Dependencies)

All production dependencies inspected in `package.json`:

| Package | Version Spec | License | Commercial SaaS Permitted? | Notes |
| --- | --- | --- | --- | --- |
| `next` | `^16.1.6` | MIT | Yes | Framework core |
| `react` / `react-dom` | `^19.2.3` | MIT | Yes | UI runtime |
| `pdf-lib` | `^1.17.1` | MIT | Yes (verified via `npm view pdf-lib license`) | Client-side PDF merge, split, rotate, organize, image-to-PDF |
| `fflate` | `^0.8.3` | MIT | Yes (verified via `npm view fflate license`) | Client-side ZIP archiving for split PDFs and batch images |
| `lucide-react` | `^0.577.0` | ISC | Yes | Permissive attribution notice in bundled license |
| `zod` | `^4.4.3` | MIT | Yes | Schema validation |
| `@emailjs/browser` | `^4.4.1` | BSD-3-Clause / Commercial SaaS SDK | Yes | Existing contact form integration |
| `nodemailer` | `^9.0.5` | MIT-0 | Yes | Existing email transport |
| `sharp` | `^0.35.3` (devDep) | Apache-2.0 | Yes | Next.js build-time image optimization |

No GPL, AGPL, or restrictive source-available packages exist in the dependency tree.

---

## 4. Advertisement & Hosting Cost Assessment

### Advertisement Readiness
- `NEXT_PUBLIC_WISDO_ADS_ENABLED` defaults to `false`; `<AdSlotPlaceholder />` renders `null` until enabled by the founder.
- Strictly prohibited on `/ai-tools/*/app`, `/ai-tools/business-doctor/app`, `/ai-tools/profit-intelligence/app`, and `/ai-tools/admin`.
- **Policy Requirement**: Google AdSense requires original informational content, privacy disclosures, clean navigation, and prohibited-placement compliance. Public landing pages (`/ai-tools` and the 10 live `/ai-tools/[slug]` pages) provide editorial descriptions and FAQs rather than bare utility frames, keeping workspaces ad-free.

### Hosting & Scaling Cost Analysis (Batch A)
- **Batch A Compute Cost = ₹0 variable server CPU**: Because PDF and image transformations run inside client browsers (`browser_local`), Vercel only serves static HTML/JS chunks and tiny health/route responses.
- **Vercel Hobby vs. Vercel Pro (Commercial Reality Check)**:
  - **Vercel Hobby (Free)** prohibits commercial SaaS monetization / paid business operations under Vercel Terms of Service, provides 100 GB Fast Data Transfer/month, and is strictly suitable for non-commercial preview validation only.
  - **Vercel Pro ($20/seat/month base)** is required prior to launching paid subscriptions, ad monetization, or commercial SaaS traffic, providing 1 TB Fast Data Transfer/month and team access.
- **Future Batch B–E Cost Controls**:
  - When server-side OCR or AI vision workers launch in Batches C–E, they should run on dedicated GPU/CPU containers behind `gateway-contract.ts` with Redis rate limits and strict server-verified credit deduction rather than Vercel Serverless Functions (which have payload size `4.5 MB` limits and execution cost sensitivity for large binary streams).
