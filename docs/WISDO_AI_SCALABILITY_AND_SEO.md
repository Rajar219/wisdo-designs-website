# WISDO AI Tools — Scalability, Load Balancing & Google Indexing Guide

## 1. SEO, Indexing & Structured Data Architecture
- **Indexable Public Landing Pages (Server Components, in `app/sitemap.ts`)**:
  - `https://wisdodesigns.com/ai-tools`
  - `https://wisdodesigns.com/ai-tools/business-doctor` (`Business Doctor AI – Small Business Analysis Tool | WISDO`)
  - `https://wisdodesigns.com/ai-tools/profit-intelligence` (`Profit Intelligence AI – Profit & Pricing Analysis | WISDO`)
- **Non-Indexable Private/Interactive App Workspaces (`robots: { index: false, follow: false }` + `app/robots.ts` disallow)**:
  - `/ai-tools/business-doctor/app`
  - `/ai-tools/profit-intelligence/app`
  - `/api/`
- **JSON-LD Schemas**:
  - `Organization` & `WebSite` (root layout), `BreadcrumbList` & `ItemList` (`/ai-tools`), `SoftwareApplication` + `BreadcrumbList` + `FAQPage` (individual product pages).
  - **Eligibility Note**: Neither `aggregateRating` nor `offers` with fabricated pricing are emitted until real verified reviews and active billing launch; Google Search Console rich-result enhancements for price/rating snippets will remain ineligible until then by design.

### Google Search Console Submission Steps (Post-Deployment)
1. Ensure the production domain (`https://wisdodesigns.com`, or canonical `www.wisdotech.in` if migrated) is verified via DNS TXT or HTML verification file in Google Search Console.
2. Submit `https://wisdodesigns.com/sitemap.xml` under **Indexing → Sitemaps**.
3. Run **URL Inspection → Test Live URL** on:
   - `/ai-tools`
   - `/ai-tools/business-doctor`
   - `/ai-tools/profit-intelligence`
4. Confirm `/ai-tools/*/app` routes return `noindex` via **URL Inspection** and are blocked in `/robots.txt`.

---

## 2. Scalability, Caching & Private Inference Readiness
- **Current Execution Model**: Static marketing pages served via Vercel Edge CDN; deterministic financial calculations and local rule diagnostics run inside the user's browser with zero server compute or database cost.
- **Route Code-Splitting**: Heavy interactive SVG chart components (`ExpenseDonutChart`, `BreakEvenChart`) are dynamically imported (`next/dynamic` with `ssr: false`) exclusively on `/app` routes—landing pages ship zero chart runtime.
- **Future Production Inference Requirements (Before Activating Private `wisdo-ai`)**:
  1. **Stateless API Handlers (`/api/ai-tools/[engineId]`)**: Always emit `Cache-Control: private, no-store` so customer financial payloads are never cached in shared CDN layers.
  2. **Server-Side Auth & Distributed Rate Limiting**: Replace in-memory `rate-limiter.ts` with a distributed store (e.g., Upstash Redis / Vercel KV) keyed by authenticated user/organization ID and IP, paired with server-side `EntitlementVerifier` quota checks.
  3. **Concurrency, Timeouts & Idempotency**: Enforce per-request timeouts (e.g., 10s), bounded retries (max 1 retry on idempotent network errors with `Idempotency-Key` header), and semaphore/queue backpressure for heavy batch analyses.
  4. **Health Checks & Graceful Degradation**: Probe `wisdo-ai` `/health`; if degraded or timed out, return deterministic math + rule output with explicit `isLiveAiOutput: false` status.
