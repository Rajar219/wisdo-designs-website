import { z } from "zod";
import { sanitizePlainText } from "../../security";
import type {
  EngineHealthCheck,
  IntelligenceAdapter,
  IntelligenceRequest,
  IntelligenceResponse,
} from "./types";
import {
  classifyBusinessCategory,
  type BusinessCategoryProfile,
} from "./engine/business-classifier";
import {
  computeFinancialIntelligence,
  type FinancialIntelligenceSnapshot,
} from "./engine/financial-intelligence";
import {
  assessExpenseConcentrations,
  type ExpenseAnomalyAssessment,
} from "./engine/expense-anomaly-engine";
import {
  assessBusinessRisks,
  type RiskAssessmentResult,
} from "./engine/risk-assessment-engine";
import {
  generateGroundedRecommendations,
  type RecommendationEngineOutput,
} from "./engine/recommendation-engine";
import {
  evaluateForecastingReadiness,
  type ForecastingReadinessResult,
} from "./engine/forecasting-contract";

export const BUSINESS_CATEGORIES = [
  "Retail & Clothing Shops",
  "Salons & Beauty Businesses",
  "Restaurants & Bakeries",
  "Grocery & Kirana Stores",
  "Wholesalers & Distributors",
  "Small Manufacturers & Workshops",
  "Service Businesses & Agencies",
  "Other Small / Medium Business",
] as const;

export const CHALLENGE_PRESETS = [
  "Rising operating or vendor costs",
  "Thin or unpredictable profit margins",
  "Slow-moving or excess inventory",
  "High payroll-to-revenue pressure",
  "Customer acquisition & retention",
  "Cash flow timing gaps",
  "Heavy discounting reducing profits",
  "Manual reporting & operational bottlenecks",
] as const;

export const GOAL_PRESETS = [
  "Improve net profit margin",
  "Optimize pricing & reduce discounting",
  "Control operating & vendor expenses",
  "Accelerate inventory turnover",
  "Stabilize monthly cash reserves",
  "Scale revenue sustainably",
] as const;

export const businessDoctorInputSchema = z.object({
  businessCategory: z.string().max(120),
  monthlyRevenue: z.number().min(0).max(1_000_000_000).nullable(),
  productOrServiceCosts: z.number().min(0).max(1_000_000_000).nullable(),
  operatingExpenses: z.number().min(0).max(1_000_000_000).nullable(),
  employeeExpenses: z.number().min(0).max(1_000_000_000).nullable(),
  inventoryValue: z.number().min(0).max(1_000_000_000).nullable(),
  inventoryTurnoverDays: z.number().min(0).max(3650).nullable(),
  slowMovingInventoryPct: z.number().min(0).max(100).nullable(),
  inventoryNotes: z.string().max(500),
  cashOnHand: z.number().min(0).max(1_000_000_000).nullable().optional(),
  monthlyLoanEmi: z.number().min(0).max(1_000_000_000).nullable().optional(),
  receivableDays: z.number().min(0).max(365).nullable().optional(),
  selectedChallenges: z.array(z.string().max(120)).max(12),
  customChallenges: z.string().max(1000),
  selectedGoals: z.array(z.string().max(120)).max(12),
  customGoals: z.string().max(1000),
});

export type BusinessDoctorInput = z.infer<typeof businessDoctorInputSchema>;

export interface BusinessDoctorDeterministicBaseline
  extends FinancialIntelligenceSnapshot {
  inputCompletenessPct: number;
  enteredSectionsCount: number;
  totalSectionsCount: 8;
  challengesCount: number;
  goalsCount: number;
  categoryProfile: BusinessCategoryProfile;
  expenseAssessment: ExpenseAnomalyAssessment;
  riskAssessment: RiskAssessmentResult;
  recommendationOutput: RecommendationEngineOutput;
  forecastingReadiness: ForecastingReadinessResult;
}

export interface BusinessDoctorDemoSectionItem {
  title: string;
  detail: string;
  statusTag: string;
}

export interface BusinessDoctorDemonstrationTemplate {
  isDemonstration: true;
  demonstrationBadge: "TRAINED ML LAYER PENDING — SHOWING EXPLAINABLE RULE DIAGNOSTIC + PLANNED ML CONTRACT";
  notice: string;
  plannedMlModels: {
    module: string;
    approach: string;
    minimumData: string;
  }[];
}

export function sanitizeBusinessDoctorInput(
  raw: BusinessDoctorInput
): BusinessDoctorInput {
  return {
    businessCategory: sanitizePlainText(raw.businessCategory, 120),
    monthlyRevenue: raw.monthlyRevenue,
    productOrServiceCosts: raw.productOrServiceCosts,
    operatingExpenses: raw.operatingExpenses,
    employeeExpenses: raw.employeeExpenses,
    inventoryValue: raw.inventoryValue,
    inventoryTurnoverDays: raw.inventoryTurnoverDays,
    slowMovingInventoryPct: raw.slowMovingInventoryPct,
    inventoryNotes: sanitizePlainText(raw.inventoryNotes, 500),
    cashOnHand: raw.cashOnHand ?? null,
    monthlyLoanEmi: raw.monthlyLoanEmi ?? null,
    receivableDays: raw.receivableDays ?? null,
    selectedChallenges: raw.selectedChallenges.map((c) => sanitizePlainText(c, 120)),
    customChallenges: sanitizePlainText(raw.customChallenges, 1000),
    selectedGoals: raw.selectedGoals.map((g) => sanitizePlainText(g, 120)),
    customGoals: sanitizePlainText(raw.customGoals, 1000),
  };
}

/**
 * Computes exact deterministic ratios AND runs the explainable knowledge-based
 * SMB diagnostic prototype (zero fabricated AI health scores or ML predictions).
 */
export function computeBusinessDoctorBaseline(
  input: BusinessDoctorInput
): BusinessDoctorDeterministicBaseline {
  const sanitized = sanitizeBusinessDoctorInput(input);
  const categoryProfile = classifyBusinessCategory(sanitized.businessCategory);

  const finance = computeFinancialIntelligence({
    monthlyRevenue: sanitized.monthlyRevenue,
    productOrServiceCosts: sanitized.productOrServiceCosts,
    operatingExpenses: sanitized.operatingExpenses,
    employeeExpenses: sanitized.employeeExpenses,
    inventoryValue: sanitized.inventoryValue,
    inventoryTurnoverDays: sanitized.inventoryTurnoverDays,
    slowMovingInventoryPct: sanitized.slowMovingInventoryPct,
    cashOnHand: sanitized.cashOnHand ?? null,
    monthlyLoanEmi: sanitized.monthlyLoanEmi ?? null,
    receivableDays: sanitized.receivableDays ?? null,
  });

  const expenseAssessment = assessExpenseConcentrations(
    finance,
    categoryProfile
  );

  const riskAssessment = assessBusinessRisks({
    finance,
    category: categoryProfile,
    expenseAssessment,
    hasCategorySelected: sanitized.businessCategory.trim().length > 0,
    hasChallengesOrGoals:
      sanitized.selectedChallenges.length > 0 ||
      sanitized.selectedGoals.length > 0,
  });

  const recommendationOutput = generateGroundedRecommendations({
    finance,
    category: categoryProfile,
    risks: riskAssessment,
    selectedGoals: sanitized.selectedGoals,
    customGoals: sanitized.customGoals,
    selectedChallenges: sanitized.selectedChallenges,
  });

  const forecastingReadiness = evaluateForecastingReadiness(null);

  const sectionsFilled = [
    sanitized.businessCategory.trim().length > 0,
    sanitized.monthlyRevenue !== null,
    sanitized.productOrServiceCosts !== null,
    sanitized.operatingExpenses !== null,
    sanitized.employeeExpenses !== null,
    sanitized.inventoryValue !== null ||
      sanitized.inventoryTurnoverDays !== null ||
      sanitized.inventoryNotes.trim().length > 0,
    sanitized.selectedChallenges.length > 0 ||
      sanitized.customChallenges.trim().length > 0,
    sanitized.selectedGoals.length > 0 ||
      sanitized.customGoals.trim().length > 0,
  ].filter(Boolean).length;

  return {
    ...finance,
    inputCompletenessPct: Math.round((sectionsFilled / 8) * 100),
    enteredSectionsCount: sectionsFilled,
    totalSectionsCount: 8,
    challengesCount:
      sanitized.selectedChallenges.length +
      (sanitized.customChallenges.trim() ? 1 : 0),
    goalsCount:
      sanitized.selectedGoals.length + (sanitized.customGoals.trim() ? 1 : 0),
    categoryProfile,
    expenseAssessment,
    riskAssessment,
    recommendationOutput,
    forecastingReadiness,
  };
}

export const BUSINESS_DOCTOR_DEMO_TEMPLATE: BusinessDoctorDemonstrationTemplate = {
  isDemonstration: true,
  demonstrationBadge:
    "TRAINED ML LAYER PENDING — SHOWING EXPLAINABLE RULE DIAGNOSTIC + PLANNED ML CONTRACT",
  notice:
    "All findings and recommendations shown are generated by deterministic accounting formulas and explainable Indian SMB domain rules grounded strictly in your entered inputs. Trained ML models will layer on top once historical datasets meet validation gates.",
  plannedMlModels: [
    {
      module: "Expense Anomaly Detection",
      approach: "Modified Z-Score (MAD) + Isolation Forest",
      minimumData: "6–12 consecutive monthly ledgers per business",
    },
    {
      module: "Business Risk Classification",
      approach: "L2 Logistic Regression / LightGBM + TreeSHAP",
      minimumData: "500+ verified SMB outcome trajectories across India verticals",
    },
    {
      module: "Recommendation Ranking",
      approach: "Contextual Bandit / Pairwise Reranker",
      minimumData: "1,000+ action adoption & post-action outcome tuples",
    },
  ],
};

export function createBusinessDoctorAdapter(): IntelligenceAdapter<
  BusinessDoctorInput,
  BusinessDoctorDeterministicBaseline,
  BusinessDoctorDemonstrationTemplate
> {
  const engineId = "wisdo-business-doctor-v1" as const;

  return {
    engineId,

    async checkAvailability(): Promise<EngineHealthCheck> {
      return {
        engineId,
        status: "unavailable_preview",
        connected: false,
        deterministicLayerActive: true,
        mlInferenceActive: false,
        checkedAtIso: new Date().toISOString(),
        message:
          "Explainable deterministic & knowledge-based diagnostic prototype is active locally. Trained ML inference (private wisdo-ai service) is pending historical dataset validation.",
      };
    },

    async execute(
      request: IntelligenceRequest<BusinessDoctorInput>
    ): Promise<
      IntelligenceResponse<
        BusinessDoctorDeterministicBaseline,
        BusinessDoctorDemonstrationTemplate
      >
    > {
      const start = performance.now();
      const sanitized = sanitizeBusinessDoctorInput(request.input);
      const parsed = businessDoctorInputSchema.parse(sanitized);
      const baseline = computeBusinessDoctorBaseline(parsed);
      const elapsed = Math.max(1, Math.round(performance.now() - start));

      return {
        contractVersion: "2026.1-preview",
        requestId: request.requestId,
        engineId,
        status: "unavailable_preview",
        isLiveAiOutput: false,
        disclaimer: request.consentAccepted
          ? "Explainable Diagnostic Prototype: Findings and recommendations are produced by exact financial calculations and grounded Indian SMB domain rules—NOT trained ML models."
          : "Consent not granted for diagnostic preview execution.",
        deterministicBaseline: baseline,
        demonstrationPreview: BUSINESS_DOCTOR_DEMO_TEMPLATE,
        telemetry: {
          executionMode: "local_deterministic_only",
          latencyMs: elapsed,
          dataTransmittedToServer: false,
        },
      };
    },
  };
}
