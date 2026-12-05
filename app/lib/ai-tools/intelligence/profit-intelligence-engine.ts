import { z } from "zod";
import { sanitizePlainText } from "../../security";
import type {
  EngineHealthCheck,
  IntelligenceAdapter,
  IntelligenceRequest,
  IntelligenceResponse,
} from "./types";
import {
  DEFAULT_PROFIT_CONSTRAINTS,
  evaluateAndRankProfitScenarios,
  type ProfitDecisionConstraints,
  type ProfitDecisionGoal,
  type ProfitDecisionSupportResult,
} from "./engine/scenario-ranking-engine";
import {
  evaluateForecastingReadiness,
  type ForecastingReadinessResult,
} from "./engine/forecasting-contract";

export const profitScenarioAdjustmentsSchema = z.object({
  priceDeltaPct: z.number().min(-50).max(100),
  discountReductionPctPoints: z.number().min(-30).max(50),
  unitCostDeltaPct: z.number().min(-50).max(100),
  volumeDeltaPct: z.number().min(-80).max(300),
  fixedOpexDeltaPct: z.number().min(-50).max(100),
});

export const profitDecisionGoalSchema = z.enum([
  "maximize_net_profit",
  "lower_breakeven",
  "improve_margin_pct",
  "eliminate_discount_leakage",
]);

export const profitDecisionConstraintsSchema = z.object({
  maxPriceIncreasePct: z.number().min(0).max(50),
  maxDiscountReductionPts: z.number().min(0).max(99),
  maxUnitCostReductionPct: z.number().min(0).max(50),
  maxFixedOpexReductionPct: z.number().min(0).max(50),
  maxVolumeExpansionPct: z.number().min(0).max(100),
});

export const profitIntelligenceInputSchema = z.object({
  productName: z.string().max(120),
  unitCost: z.number().min(0).max(100_000_000),
  fulfillmentCostPerUnit: z.number().min(0).max(100_000_000),
  sellingPrice: z.number().min(0).max(100_000_000),
  discountPercent: z.number().min(0).max(99),
  monthlyFixedExpenses: z.number().min(0).max(1_000_000_000),
  monthlySalesVolume: z.number().min(0).max(100_000_000),
  scenarioAdjustments: profitScenarioAdjustmentsSchema,
  decisionGoal: profitDecisionGoalSchema.optional(),
  decisionConstraints: profitDecisionConstraintsSchema.optional(),
});

export type ProfitScenarioAdjustments = z.infer<
  typeof profitScenarioAdjustmentsSchema
>;
export type ProfitIntelligenceInput = z.infer<
  typeof profitIntelligenceInputSchema
>;

export interface ProfitMetrics {
  effectiveSellingPrice: number;
  discountPerUnit: number;
  totalVariableCostPerUnit: number;
  unitContributionMargin: number;
  contributionMarginRatioPct: number;
  grossListRevenue: number;
  discountLeakageMonthly: number;
  netRevenue: number;
  totalVariableCosts: number;
  grossContributionTotal: number;
  netOperatingProfit: number;
  netProfitMarginPct: number;
  isUnitProfitable: boolean;
  breakEvenUnits: number | null;
  breakEvenUnitsExact: number | null;
  breakEvenRevenue: number | null;
  marginOfSafetyUnits: number | null;
  marginOfSafetyPct: number | null;
}

export interface PricingSensitivityPoint {
  priceDeltaPct: number;
  adjustedSellingPrice: number;
  effectivePriceAfterDiscount: number;
  unitContributionMargin: number;
  contributionMarginRatioPct: number;
  breakEvenUnits: number | null;
  netProfitAtCurrentVolume: number;
  volumeToMatchCurrentProfit: number | null;
}

export interface DiscountSensitivityPoint {
  discountPercent: number;
  effectivePrice: number;
  unitContributionMargin: number;
  discountLeakageMonthly: number;
  netProfitAtCurrentVolume: number;
  breakEvenUnits: number | null;
}

export interface ProfitScenarioComparison {
  baseline: ProfitMetrics;
  simulated: ProfitMetrics;
  deltas: {
    netProfitDelta: number;
    annualizedProfitDelta: number;
    netMarginDeltaPctPoints: number;
    unitContributionDelta: number;
    breakEvenUnitsDelta: number | null;
  };
}

export interface ProfitIntelligenceDeterministicResult {
  computedAtIso: string;
  isDeterministicMathOnly: true;
  baseline: ProfitMetrics;
  pricingMatrix: PricingSensitivityPoint[];
  discountMatrix: DiscountSensitivityPoint[];
  scenarioComparison: ProfitScenarioComparison;
  decisionSupport: ProfitDecisionSupportResult;
  forecastingReadiness: ForecastingReadinessResult;
}

export interface ProfitElasticityDemoTemplate {
  isDemonstration: true;
  demonstrationBadge: "ML DEMAND ELASTICITY ENGINE PENDING — PREVIEW ONLY";
  notice: string;
  plannedCapabilities: string[];
}

export function sanitizeProfitInput(
  raw: ProfitIntelligenceInput
): ProfitIntelligenceInput {
  return {
    ...raw,
    productName: sanitizePlainText(raw.productName, 120) || "Primary Product / SKU",
  };
}

function clampNonNegative(value: number): number {
  return Number.isFinite(value) ? Math.max(0, value) : 0;
}

/**
 * Pure deterministic financial formulas for unit economics, margin, and break-even analysis.
 */
export function calculateProfitMetrics(params: {
  unitCost: number;
  fulfillmentCostPerUnit: number;
  sellingPrice: number;
  discountPercent: number;
  monthlyFixedExpenses: number;
  monthlySalesVolume: number;
}): ProfitMetrics {
  const unitCost = clampNonNegative(params.unitCost);
  const fulfillment = clampNonNegative(params.fulfillmentCostPerUnit);
  const sellingPrice = clampNonNegative(params.sellingPrice);
  const discountPercent = Math.min(99, clampNonNegative(params.discountPercent));
  const fixedExpenses = clampNonNegative(params.monthlyFixedExpenses);
  const volume = clampNonNegative(params.monthlySalesVolume);

  const effectiveSellingPrice = sellingPrice * (1 - discountPercent / 100);
  const discountPerUnit = sellingPrice - effectiveSellingPrice;
  const totalVariableCostPerUnit = unitCost + fulfillment;
  const unitContributionMargin = effectiveSellingPrice - totalVariableCostPerUnit;

  const contributionMarginRatioPct =
    effectiveSellingPrice > 0
      ? (unitContributionMargin / effectiveSellingPrice) * 100
      : 0;

  const grossListRevenue = sellingPrice * volume;
  const discountLeakageMonthly = discountPerUnit * volume;
  const netRevenue = effectiveSellingPrice * volume;
  const totalVariableCosts = totalVariableCostPerUnit * volume;
  const grossContributionTotal = unitContributionMargin * volume;
  const netOperatingProfit = grossContributionTotal - fixedExpenses;

  const netProfitMarginPct =
    netRevenue > 0 ? (netOperatingProfit / netRevenue) * 100 : 0;

  const isUnitProfitable = unitContributionMargin > 0;
  const breakEvenUnitsExact = isUnitProfitable
    ? fixedExpenses / unitContributionMargin
    : null;
  const breakEvenUnits =
    breakEvenUnitsExact !== null ? Math.ceil(breakEvenUnitsExact) : null;
  const breakEvenRevenue =
    isUnitProfitable && contributionMarginRatioPct > 0
      ? fixedExpenses / (contributionMarginRatioPct / 100)
      : null;

  const marginOfSafetyUnits =
    breakEvenUnitsExact !== null ? volume - breakEvenUnitsExact : null;
  const marginOfSafetyPct =
    marginOfSafetyUnits !== null && volume > 0
      ? (marginOfSafetyUnits / volume) * 100
      : null;

  return {
    effectiveSellingPrice,
    discountPerUnit,
    totalVariableCostPerUnit,
    unitContributionMargin,
    contributionMarginRatioPct,
    grossListRevenue,
    discountLeakageMonthly,
    netRevenue,
    totalVariableCosts,
    grossContributionTotal,
    netOperatingProfit,
    netProfitMarginPct,
    isUnitProfitable,
    breakEvenUnits,
    breakEvenUnitsExact,
    breakEvenRevenue,
    marginOfSafetyUnits,
    marginOfSafetyPct,
  };
}

export function computePricingOptimizationMatrix(
  input: ProfitIntelligenceInput,
  baseline: ProfitMetrics
): PricingSensitivityPoint[] {
  const deltas = [-10, -5, 0, 5, 10, 15];
  return deltas.map((priceDeltaPct) => {
    const adjustedSellingPrice = clampNonNegative(
      input.sellingPrice * (1 + priceDeltaPct / 100)
    );
    const metrics = calculateProfitMetrics({
      unitCost: input.unitCost,
      fulfillmentCostPerUnit: input.fulfillmentCostPerUnit,
      sellingPrice: adjustedSellingPrice,
      discountPercent: input.discountPercent,
      monthlyFixedExpenses: input.monthlyFixedExpenses,
      monthlySalesVolume: input.monthlySalesVolume,
    });

    const requiredTotalContribution =
      baseline.netOperatingProfit + input.monthlyFixedExpenses;
    const volumeToMatchCurrentProfit =
      metrics.unitContributionMargin > 0 && requiredTotalContribution >= 0
        ? Math.ceil(requiredTotalContribution / metrics.unitContributionMargin)
        : null;

    return {
      priceDeltaPct,
      adjustedSellingPrice,
      effectivePriceAfterDiscount: metrics.effectiveSellingPrice,
      unitContributionMargin: metrics.unitContributionMargin,
      contributionMarginRatioPct: metrics.contributionMarginRatioPct,
      breakEvenUnits: metrics.breakEvenUnits,
      netProfitAtCurrentVolume: metrics.netOperatingProfit,
      volumeToMatchCurrentProfit,
    };
  });
}

export function computeDiscountSensitivityMatrix(
  input: ProfitIntelligenceInput
): DiscountSensitivityPoint[] {
  const discountSteps = [0, 5, 10, 15, 20, 25];
  return discountSteps.map((discountPercent) => {
    const metrics = calculateProfitMetrics({
      unitCost: input.unitCost,
      fulfillmentCostPerUnit: input.fulfillmentCostPerUnit,
      sellingPrice: input.sellingPrice,
      discountPercent,
      monthlyFixedExpenses: input.monthlyFixedExpenses,
      monthlySalesVolume: input.monthlySalesVolume,
    });

    return {
      discountPercent,
      effectivePrice: metrics.effectiveSellingPrice,
      unitContributionMargin: metrics.unitContributionMargin,
      discountLeakageMonthly: metrics.discountLeakageMonthly,
      netProfitAtCurrentVolume: metrics.netOperatingProfit,
      breakEvenUnits: metrics.breakEvenUnits,
    };
  });
}

export function computeProfitScenarioComparison(
  input: ProfitIntelligenceInput
): ProfitScenarioComparison {
  const baseline = calculateProfitMetrics(input);
  const adj = input.scenarioAdjustments;

  const simulatedSellingPrice = clampNonNegative(
    input.sellingPrice * (1 + adj.priceDeltaPct / 100)
  );
  const simulatedDiscount = Math.min(
    99,
    clampNonNegative(input.discountPercent - adj.discountReductionPctPoints)
  );
  const simulatedUnitCost = clampNonNegative(
    input.unitCost * (1 + adj.unitCostDeltaPct / 100)
  );
  const simulatedVolume = clampNonNegative(
    input.monthlySalesVolume * (1 + adj.volumeDeltaPct / 100)
  );
  const simulatedFixedOpex = clampNonNegative(
    input.monthlyFixedExpenses * (1 + adj.fixedOpexDeltaPct / 100)
  );

  const simulated = calculateProfitMetrics({
    unitCost: simulatedUnitCost,
    fulfillmentCostPerUnit: input.fulfillmentCostPerUnit,
    sellingPrice: simulatedSellingPrice,
    discountPercent: simulatedDiscount,
    monthlyFixedExpenses: simulatedFixedOpex,
    monthlySalesVolume: simulatedVolume,
  });

  const netProfitDelta = simulated.netOperatingProfit - baseline.netOperatingProfit;
  const breakEvenUnitsDelta =
    simulated.breakEvenUnits !== null && baseline.breakEvenUnits !== null
      ? simulated.breakEvenUnits - baseline.breakEvenUnits
      : null;

  return {
    baseline,
    simulated,
    deltas: {
      netProfitDelta,
      annualizedProfitDelta: netProfitDelta * 12,
      netMarginDeltaPctPoints:
        simulated.netProfitMarginPct - baseline.netProfitMarginPct,
      unitContributionDelta:
        simulated.unitContributionMargin - baseline.unitContributionMargin,
      breakEvenUnitsDelta,
    },
  };
}

export function evaluateProfitIntelligence(
  input: ProfitIntelligenceInput
): ProfitIntelligenceDeterministicResult {
  const sanitized = sanitizeProfitInput(input);
  const parsed = profitIntelligenceInputSchema.parse(sanitized);
  const scenarioComparison = computeProfitScenarioComparison(parsed);
  const pricingMatrix = computePricingOptimizationMatrix(
    parsed,
    scenarioComparison.baseline
  );
  const discountMatrix = computeDiscountSensitivityMatrix(parsed);
  const goal: ProfitDecisionGoal =
    parsed.decisionGoal ?? "maximize_net_profit";
  const constraints: ProfitDecisionConstraints =
    parsed.decisionConstraints ?? DEFAULT_PROFIT_CONSTRAINTS;
  const decisionSupport = evaluateAndRankProfitScenarios(
    parsed,
    goal,
    constraints
  );
  const forecastingReadiness = evaluateForecastingReadiness(null);

  return {
    computedAtIso: new Date().toISOString(),
    isDeterministicMathOnly: true,
    baseline: scenarioComparison.baseline,
    pricingMatrix,
    discountMatrix,
    scenarioComparison,
    decisionSupport,
    forecastingReadiness,
  };
}

export const PROFIT_ELASTICITY_DEMO_TEMPLATE: ProfitElasticityDemoTemplate = {
  isDemonstration: true,
  demonstrationBadge: "ML DEMAND ELASTICITY ENGINE PENDING — PREVIEW ONLY",
  notice:
    "All financial calculations shown on this dashboard are exact deterministic formulas. Predictive ML demand elasticity (how customer volume responds to price changes) will activate once the private WISDO Profit ML Engine is connected.",
  plannedCapabilities: [
    "Historical POS / invoice price-volume elasticity estimation",
    "Bundle & tiered-discount cannibalization modeling",
    "Seasonal demand curve forecasting by product category",
  ],
};

export function createProfitIntelligenceAdapter(): IntelligenceAdapter<
  ProfitIntelligenceInput,
  ProfitIntelligenceDeterministicResult,
  ProfitElasticityDemoTemplate
> {
  const engineId = "wisdo-profit-intel-v1" as const;

  return {
    engineId,

    async checkAvailability(): Promise<EngineHealthCheck> {
      return {
        engineId,
        status: "deterministic_active_ml_pending",
        connected: false,
        deterministicLayerActive: true,
        mlInferenceActive: false,
        checkedAtIso: new Date().toISOString(),
        message:
          "Deterministic financial calculation engine is active locally. Predictive ML demand elasticity model is pending private engine integration.",
      };
    },

    async execute(
      request: IntelligenceRequest<ProfitIntelligenceInput>
    ): Promise<
      IntelligenceResponse<
        ProfitIntelligenceDeterministicResult,
        ProfitElasticityDemoTemplate
      >
    > {
      const start = performance.now();
      const deterministicResult = evaluateProfitIntelligence(request.input);
      const elapsed = Math.max(1, Math.round(performance.now() - start));

      return {
        contractVersion: "2026.1-preview",
        requestId: request.requestId,
        engineId,
        status: "deterministic_active_ml_pending",
        isLiveAiOutput: false,
        disclaimer:
          "Financial metrics, break-even thresholds, and sensitivity tables are 100% deterministic math computed from your session-local inputs. ML demand elasticity predictions are not yet active.",
        deterministicBaseline: deterministicResult,
        demonstrationPreview: PROFIT_ELASTICITY_DEMO_TEMPLATE,
        telemetry: {
          executionMode: "local_deterministic_only",
          latencyMs: elapsed,
          dataTransmittedToServer: false,
        },
      };
    },
  };
}
