export interface MLModelSpecification {
  id:
    | "expense_anomaly_detection"
    | "business_risk_classification"
    | "recommendation_ranking"
    | "historical_sales_forecasting";
  name: string;
  currentRuntimeStatus: "not_trained_yet_rule_fallback_active";
  recommendedApproach: string;
  whyExplainable: string;
  minimumDataRequirements: {
    perBusinessHistory: string;
    crossMerchantDataset: string;
    requiredFeatures: string[];
  };
  validationGate: string;
}

export const ML_MODEL_SPECIFICATIONS: MLModelSpecification[] = [
  {
    id: "expense_anomaly_detection",
    name: "Expense Anomaly Detection",
    currentRuntimeStatus: "not_trained_yet_rule_fallback_active",
    recommendedApproach:
      "Modified Z-Score (MAD) per expense category + Lightweight Isolation Forest for multivariate spend shifts",
    whyExplainable:
      "Outputs exact percentage deviation against the merchant's own rolling median and flags which expense bucket triggered the score.",
    minimumDataRequirements: {
      perBusinessHistory: "6–12 consecutive monthly expense ledgers per business",
      crossMerchantDataset:
        "200+ anonymized businesses per SMB vertical for seasonal prior calibration (no fabricated synthetic training data)",
      requiredFeatures: [
        "Monthly revenue",
        "COGS / purchases",
        "Rent, electricity & utilities",
        "Payroll & contractor payouts",
        "One-time vs. recurring spend tag",
      ],
    },
    validationGate:
      "Precision >= 85% on labeled merchant anomaly reviews before replacing deterministic concentration rules.",
  },
  {
    id: "business_risk_classification",
    name: "Business Risk Classification",
    currentRuntimeStatus: "not_trained_yet_rule_fallback_active",
    recommendedApproach:
      "L2-Regularized Logistic Regression or monotonic LightGBM with TreeSHAP feature contributions",
    whyExplainable:
      "Produces explicit positive/negative feature attributions (e.g., cash runway, receivable days, margin trend) rather than an opaque score.",
    minimumDataRequirements: {
      perBusinessHistory: "3–6 months of P&L + cash/receivable snapshots",
      crossMerchantDataset:
        "500+ verified SMB outcome trajectories (healthy vs. cash-stressed/distressed outcomes) across India verticals",
      requiredFeatures: [
        "Operating margin trend",
        "Fixed-cost + payroll coverage ratio",
        "Cash runway months & EMI burden",
        "Inventory cover & receivable aging days",
      ],
    },
    validationGate:
      "Calibrated Brier score + out-of-time cross-validation across all 7 SMB verticals; no arbitrary health scores until calibrated.",
  },
  {
    id: "recommendation_ranking",
    name: "Recommendation Ranking",
    currentRuntimeStatus: "not_trained_yet_rule_fallback_active",
    recommendedApproach:
      "Contextual Bandit / Pairwise Logistic Reranker trained on SMB action adoption and post-action margin outcomes",
    whyExplainable:
      "Learns which valid rule-generated playbooks owners actually execute and benefit from, keeping business-rule guardrails intact.",
    minimumDataRequirements: {
      perBusinessHistory: "Action completion & 60/90-day follow-up financial check-ins",
      crossMerchantDataset:
        "1,000+ anonymized recommendation-impression -> adopted -> outcome feedback tuples",
      requiredFeatures: [
        "SMB vertical & scale",
        "Active risk flags & stated owner goals",
        "Action adoption rate & post-action surplus delta",
      ],
    },
    validationGate:
      "Offline uplift / NDCG evaluation against current priority ordering with human-auditable rationale.",
  },
  {
    id: "historical_sales_forecasting",
    name: "Historical Sales & Demand Forecasting",
    currentRuntimeStatus: "not_trained_yet_rule_fallback_active",
    recommendedApproach:
      "Seasonal Exponential Smoothing (ETS) / Ridge Autoregressive model with Indian festive & weekend calendar regressors",
    whyExplainable:
      "Decomposes baseline trend, weekly/monthly seasonality, and festival/discount effects with explicit prediction intervals.",
    minimumDataRequirements: {
      perBusinessHistory:
        "Minimum 12 consecutive monthly observations (24 months or 52+ weekly POS totals recommended for Indian festive cycles)",
      crossMerchantDataset:
        "Optional hierarchical pooling across SKU categories only when individual SKU history is sparse",
      requiredFeatures: [
        "Historical net sales & unit volume",
        "Average selling price & discount %",
        "Stock-out / closed-day flags",
        "Diwali / Pongal / Eid / wedding-season flags",
      ],
    },
    validationGate:
      "Rolling-origin MAPE / WAPE beats seasonal naive baseline across holdout quarters; strictly disabled when history < 12 months.",
  },
];
