# WISDO Business Intelligence Engine — Private `wisdo-ai` Integration Specification

## 1. Repository & Security Boundary
- **Public repository (`wisdo-designs-website`)**:
  - Hosts UI workspaces, deterministic financial calculators, explainable knowledge-based SMB rule prototypes, localization (`en`, `ta`, `tanglish`), and typed `IntelligenceAdapter` contracts (`app/lib/ai-tools/intelligence/types.ts`).
  - **Must never contain**: trained model weights (`.pkl`, `.onnx`, `.safetensors`, `.bin`), raw customer financial records, proprietary training datasets, or inference service secrets.
- **Private repository (`wisdo-ai`)**:
  - Hosts model training pipelines, feature calibration artifacts, dataset validation tests, and FastAPI inference endpoints for `wisdo-business-doctor-v1` and `wisdo-profit-intel-v1`.
  - Completely independent of GENESIS Lite and GENESIS Core.

## 2. Server-to-Server Transport Contract
1. Browser submits session-local or authenticated workspace inputs **only after explicit user consent** (`consentAccepted === true`) to a Next.js server route (`/api/ai-tools/[engineId]`).
2. Next.js server route:
   - Verifies user authentication & server-side entitlement (`EntitlementVerifier.verifyAccess`).
   - Validates and sanitizes payload with Zod.
   - Signs request with short-lived HMAC-SHA256 header (`X-Wisdo-Signature`, `X-Wisdo-Timestamp`) or mTLS/OIDC service token stored in server-only environment variables (`WISDO_AI_SERVICE_URL`, `WISDO_AI_HMAC_SECRET` — never `NEXT_PUBLIC_*`).
3. Private `wisdo-ai` FastAPI service:
   - `GET /health` -> maps to `EngineHealthCheck`
   - `POST /v1/engines/wisdo-business-doctor-v1/analyze` -> returns `IntelligenceResponse`
   - `POST /v1/engines/wisdo-profit-intel-v1/analyze` -> returns `IntelligenceResponse`
4. Fallback guarantee: If `wisdo-ai` is unreachable or unconfigured, the website adapter gracefully falls back to local deterministic + explainable rule output (`isLiveAiOutput: false`) and never fabricates ML scores.

## 3. Lightweight, Explainable ML Blueprint & Minimum Data Gates

| Module | Model Family | Explainability Mechanism | Minimum Data Required |
| :--- | :--- | :--- | :--- |
| Expense Anomaly Detection | Modified Z-Score (MAD) + Isolation Forest | Per-bucket % deviation from merchant rolling median | 6–12 consecutive monthly ledgers per business; 200+ anonymized cohort priors per vertical |
| Business Risk Classification | L2 Logistic Regression / Monotonic LightGBM | TreeSHAP / linear coefficient feature attributions | 3–6 months P&L + cash/receivable snapshots; 500+ labeled SMB outcome trajectories |
| Recommendation Ranking | Contextual Bandit / Pairwise Logistic Reranker | Auditable uplift weights over rule-valid playbooks | 1,000+ recommendation impression → adoption → 60/90-day outcome tuples |
| Historical Sales & Demand Forecasting | Seasonal ETS / Ridge AR + Indian festive regressors | Decomposed trend, seasonality & festival lift + prediction intervals | Minimum 12 consecutive monthly observations (24 months / 52+ weekly POS points recommended) |

**Strict Data Ethics Rule**: Models must never be trained on arbitrary fabricated synthetic financial datasets. Forecasting and ML anomaly layers remain disabled until real, consented, validated datasets meet the thresholds above.

## 4. Zero-Cost Development vs. Commercial Production Hosting

### Zero-Cost Local Development Stack
- **Runtime**: Local Python 3.11+ FastAPI + `scikit-learn` / `statsmodels` / `numpy` / `pydantic` running on `http://127.0.0.1:8085`.
- **Storage & Artifacts**: Local SQLite + local disk Parquet/ONNX files inside private `wisdo-ai` workspace (gitignored weights).
- **Testing**: `pytest` + contract JSON schema tests against `2026.1-preview`.
- **Cost**: ₹0/month.

### Commercially Suitable Production Hosting (Evaluated Separately — Not Provisioned Yet)
- **Stateless Inference API**: Containerized FastAPI on Google Cloud Run (scale-to-zero / min-instances=1 in `asia-south1` Mumbai for low Indian latency) or dedicated EU/India VPS (e.g., Hetzner / Railway).
- **Encrypted Persistence**: Managed PostgreSQL (with row-level tenant isolation and encryption at rest) for authenticated usage ledgers, consent audit logs, and merchant history.
- **Model Registry**: Private encrypted object storage (GCS / S3-compatible) with signed artifact checksums.
- **Observability**: Structured latency/error logging with **PII/financial payload scrubbing** (zero raw customer amounts in plain logs).
