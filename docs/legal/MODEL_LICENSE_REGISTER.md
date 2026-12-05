# WISDO TECH — AI Model & Intelligence Component Register

Last Audited: 2026-12-05

## 1. Active Components in Production Codebase

| Component | Type | Runtime Location | Dependencies / Weights | Commercial License Status | Notes |
| --- | --- | --- | --- | --- | --- |
| **Business Doctor AI** | Deterministic financial calculation + structured SMB domain rules | Browser session (`app/lib/ai-tools/intelligence/business-doctor-engine.ts`) | None (pure WISDO proprietary TypeScript) | Proprietary WISDO Code | Does NOT execute any trained ML weights or LLMs. Plainly disclosed as deterministic math + grounded rule diagnostics. |
| **Profit Intelligence AI** | Deterministic unit economics, break-even & scenario comparison engine | Browser session (`app/lib/ai-tools/intelligence/profit-intelligence-engine.ts`) | None (pure WISDO proprietary TypeScript) | Proprietary WISDO Code | Does NOT predict demand without historical data; forecasts remain gated off (`readyForTrainedForecasting: false`). |
| **GENESIS AI Chatbot** | Branded agency conversational assistant | Mounted strictly on marketing site routes (`/` / `/services` / `/solutions` / etc.); hidden cleanly across `/tools*` and `/ai-tools*` | Internal deterministic KB & agency routing | Proprietary WISDO Code | Runtime preserved unmodified per governance rule. |
| **Browser Utility Engines (Batch A–D)** | PDF/Image/Spreadsheet/Data transformations (`pdf-lib`, `pdfjs-dist`, `fflate`, `docx`, `mammoth`, `@pdfsmaller/pdf-encrypt-lite`, Canvas API) | Browser tab & Web Worker (`/pdf.worker.min.mjs`) | Permissive OSS (MIT / Apache-2.0 / BSD-2-Clause) | Verified Permitted | Zero ML models; all processing deterministic on client files. |

## 2. Disabled / Blocked AI Modules (`Coming Soon` — Not Active in Build)

| Module ID | Planned Capability | Current Audit Finding | Release Status |
| --- | --- | --- | --- |
| `ai-background-eraser` | Subject segmentation & background removal | Inspected `@imgly/background-removal` carries restrictive commercial/AGPL licensing terms; zero ONNX weights bundled | **BLOCKED (License)** |
| `document-ocr` | Scanned document optical character recognition | Evaluated `tesseract.js` (`Apache-2.0`); blocked for offline-reliability because default worker downloads ~15–20 MB traineddata from external CDN at runtime | **BLOCKED (Model Hosting)** |
| `ai-document-cleaner`, `ai-image-enhancer`, `ai-object-eraser`, `ai-product-studio`, `ai-pdf-chat`, `ai-pdf-summarizer`, `document-translator`, `smart-pdf-redactor`, `sales-forecast-ai`, `inventory-ai` | Generative / LLM / Vision / Time-Series ML modules | Pending verified model licensing, self-hosted inference infrastructure, dataset validation, and privacy safeguards | **DISABLED (`coming_soon`)** |

## 3. Proprietary Repository Security Verification

- Scans across repository files confirmed **zero** `.safetensors`, `.onnx`, `.pt`, `.pth`, `.bin`, `.h5`, `.parquet`, `.ipynb`, or `.env*` secret artifacts committed in version control.
- Note on Browser Code: Client-side TypeScript files executed on `/tools` and `/ai-tools` compile to minified public JavaScript chunks served to visitor browsers (`productionBrowserSourceMaps` disabled by default in Next.js). Future high-value trained AI weights must execute exclusively behind authenticated server API workers—never shipped in browser bundles.
