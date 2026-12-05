import { formatINR, formatNumber, formatPercent } from "../../format";
import {
  calculateProfitMetrics,
  type ProfitIntelligenceInput,
  type ProfitMetrics,
} from "../profit-intelligence-engine";

export type ProfitDecisionGoal =
  | "maximize_net_profit"
  | "lower_breakeven"
  | "improve_margin_pct"
  | "eliminate_discount_leakage";

export interface ProfitDecisionConstraints {
  maxPriceIncreasePct: number; // e.g., 10%
  maxDiscountReductionPts: number; // e.g., 10 percentage points
  maxUnitCostReductionPct: number; // e.g., 8%
  maxFixedOpexReductionPct: number; // e.g., 10%
  maxVolumeExpansionPct: number; // e.g., 15% (for target-setting only)
}

export const DEFAULT_PROFIT_CONSTRAINTS: ProfitDecisionConstraints = {
  maxPriceIncreasePct: 8,
  maxDiscountReductionPts: 10,
  maxUnitCostReductionPct: 8,
  maxFixedOpexReductionPct: 10,
  maxVolumeExpansionPct: 15,
};

export interface RankedProfitScenario {
  id: string;
  rank: number;
  title: string;
  leverType:
    | "pricing_alternative"
    | "discount_discipline"
    | "cost_efficiency"
    | "expense_reduction"
    | "volume_requirement"
    | "combined_plan";
  feasibleUnderConstraints: boolean;
  infeasibilityReason: string | null;
  projectedMetrics: ProfitMetrics;
  monthlyProfitDelta: number;
  annualizedProfitDelta: number;
  breakEvenUnitsDelta: number | null;
  marginDeltaPctPoints: number;
  requiredVolumeToMatchBaselineProfit: number | null;
  requiredVolumeRetentionPct: number | null;
  supportingEvidence: string[];
  assumptions: string[];
  limitations: string[];
}

export interface ProfitDecisionSupportResult {
  goal: ProfitDecisionGoal;
  constraints: ProfitDecisionConstraints;
  unitEconomicsHealthy: boolean;
  rankedScenarios: RankedProfitScenario[];
  rejectedOrConstrainedScenarios: RankedProfitScenario[];
  demandPredictionMade: false;
  disclaimer: string;
}

function scoreScenarioByGoal(
  goal: ProfitDecisionGoal,
  baseline: ProfitMetrics,
  candidate: ProfitMetrics
): number {
  const profitDelta = candidate.netOperatingProfit - baseline.netOperatingProfit;
  const marginDelta = candidate.netProfitMarginPct - baseline.netProfitMarginPct;
  const beDelta =
    baseline.breakEvenUnits !== null && candidate.breakEvenUnits !== null
      ? baseline.breakEvenUnits - candidate.breakEvenUnits
      : 0;
  const discountSaved =
    baseline.discountLeakageMonthly - candidate.discountLeakageMonthly;

  switch (goal) {
    case "lower_breakeven":
      return beDelta * 1000 + profitDelta * 0.01;
    case "improve_margin_pct":
      return marginDelta * 10000 + profitDelta * 0.01;
    case "eliminate_discount_leakage":
      return discountSaved * 2 + profitDelta;
    case "maximize_net_profit":
    default:
      return profitDelta;
  }
}

export function evaluateAndRankProfitScenarios(
  input: ProfitIntelligenceInput,
  goal: ProfitDecisionGoal,
  constraints: ProfitDecisionConstraints
): ProfitDecisionSupportResult {
  const baseline = calculateProfitMetrics(input);

  const buildCandidate = (params: {
    id: string;
    title: string;
    leverType: RankedProfitScenario["leverType"];
    sellingPrice: number;
    discountPercent: number;
    unitCost: number;
    monthlyFixedExpenses: number;
    monthlySalesVolume: number;
    feasible: boolean;
    infeasibilityReason?: string;
    evidence: string[];
    assumptions: string[];
    limitations: string[];
  }): RankedProfitScenario => {
    const projected = calculateProfitMetrics({
      unitCost: params.unitCost,
      fulfillmentCostPerUnit: input.fulfillmentCostPerUnit,
      sellingPrice: params.sellingPrice,
      discountPercent: params.discountPercent,
      monthlyFixedExpenses: params.monthlyFixedExpenses,
      monthlySalesVolume: params.monthlySalesVolume,
    });

    const monthlyProfitDelta =
      projected.netOperatingProfit - baseline.netOperatingProfit;
    const breakEvenUnitsDelta =
      projected.breakEvenUnits !== null && baseline.breakEvenUnits !== null
        ? projected.breakEvenUnits - baseline.breakEvenUnits
        : null;

    // Exact volume needed under candidate unit margin to match baseline profit (deterministic, NOT demand prediction)
    const baselineRequiredContribution =
      baseline.netOperatingProfit + params.monthlyFixedExpenses;
    const requiredVolumeToMatchBaselineProfit =
      projected.unitContributionMargin > 0 && baselineRequiredContribution >= 0
        ? Math.ceil(
            baselineRequiredContribution / projected.unitContributionMargin
          )
        : null;

    const requiredVolumeRetentionPct =
      requiredVolumeToMatchBaselineProfit !== null &&
      input.monthlySalesVolume > 0
        ? (requiredVolumeToMatchBaselineProfit / input.monthlySalesVolume) * 100
        : null;

    return {
      id: params.id,
      rank: 0,
      title: params.title,
      leverType: params.leverType,
      feasibleUnderConstraints: params.feasible,
      infeasibilityReason: params.infeasibilityReason ?? null,
      projectedMetrics: projected,
      monthlyProfitDelta,
      annualizedProfitDelta: monthlyProfitDelta * 12,
      breakEvenUnitsDelta,
      marginDeltaPctPoints:
        projected.netProfitMarginPct - baseline.netProfitMarginPct,
      requiredVolumeToMatchBaselineProfit,
      requiredVolumeRetentionPct,
      supportingEvidence: params.evidence,
      assumptions: params.assumptions,
      limitations: params.limitations,
    };
  };

  const candidates: RankedProfitScenario[] = [];

  // 1. Discount Discipline Scenario
  if (input.discountPercent > 0) {
    const cutPts = Math.min(
      input.discountPercent,
      constraints.maxDiscountReductionPts
    );
    const newDiscount = Math.max(0, input.discountPercent - cutPts);
    const feasible = cutPts > 0;
    candidates.push(
      buildCandidate({
        id: "scenario-cut-discount",
        title: `Reduce average discount from ${formatPercent(input.discountPercent, 1)} to ${formatPercent(newDiscount, 1)}`,
        leverType: "discount_discipline",
        sellingPrice: input.sellingPrice,
        discountPercent: newDiscount,
        unitCost: input.unitCost,
        monthlyFixedExpenses: input.monthlyFixedExpenses,
        monthlySalesVolume: input.monthlySalesVolume,
        feasible,
        infeasibilityReason: feasible
          ? undefined
          : "Constraint sets max discount reduction to 0 percentage points.",
        evidence: [
          `Current discount leakage is ${formatINR(baseline.discountLeakageMonthly)}/month across ${formatNumber(input.monthlySalesVolume)} units.`,
        ],
        assumptions: [
          "Shows exact arithmetic at current unit volume; replaces flat markdowns with selective perks or bundles.",
        ],
        limitations: [
          "Does NOT predict how many discount-sensitive buyers might churn; check required volume retention before rolling out.",
        ],
      })
    );
  }

  // 2. Pricing Alternative (+price within constraint)
  const priceStep = Math.min(5, constraints.maxPriceIncreasePct);
  const targetPrice =
    priceStep > 0
      ? input.sellingPrice * (1 + priceStep / 100)
      : input.sellingPrice;
  candidates.push(
    buildCandidate({
      id: "scenario-price-adjustment",
      title:
        priceStep > 0
          ? `Raise list selling price by +${priceStep}% (${formatINR(input.sellingPrice)} -> ${formatINR(targetPrice)})`
          : "List price increase constrained to 0%",
      leverType: "pricing_alternative",
      sellingPrice: targetPrice,
      discountPercent: input.discountPercent,
      unitCost: input.unitCost,
      monthlyFixedExpenses: input.monthlyFixedExpenses,
      monthlySalesVolume: input.monthlySalesVolume,
      feasible: priceStep > 0 && input.sellingPrice > 0,
      infeasibilityReason:
        input.sellingPrice <= 0
          ? "Selling price must be greater than ₹0."
          : priceStep <= 0
          ? "Price increase constraint is set to 0%."
          : undefined,
      evidence: [
        `Current effective selling price is ${formatINR(baseline.effectiveSellingPrice, { decimals: 2 })} with ${formatPercent(baseline.contributionMarginRatioPct)} contribution margin.`,
      ],
      assumptions: [
        "Evaluated at constant monthly volume for arithmetic baseline comparison.",
      ],
      limitations: [
        "Customer price elasticity is NOT predicted without historical sales-vs-price data.",
      ],
    })
  );

  // 3. Unit Cost Efficiency Scenario
  const costCutPct = Math.min(5, constraints.maxUnitCostReductionPct);
  const targetUnitCost = input.unitCost * (1 - costCutPct / 100);
  candidates.push(
    buildCandidate({
      id: "scenario-unit-cost-cut",
      title: `Negotiate ${costCutPct}% lower product / material cost per unit`,
      leverType: "cost_efficiency",
      sellingPrice: input.sellingPrice,
      discountPercent: input.discountPercent,
      unitCost: targetUnitCost,
      monthlyFixedExpenses: input.monthlyFixedExpenses,
      monthlySalesVolume: input.monthlySalesVolume,
      feasible: costCutPct > 0 && input.unitCost > 0,
      infeasibilityReason:
        input.unitCost <= 0
          ? "Product cost per unit is ₹0."
          : costCutPct <= 0
          ? "Unit cost reduction constraint is 0%."
          : undefined,
      evidence: [
        `Current unit product cost is ${formatINR(input.unitCost)} (${formatINR(input.unitCost * input.monthlySalesVolume)}/month total COGS).`,
      ],
      assumptions: [
        "Achieved via supplier rate negotiation, bulk pack sizing, or wastage reduction without lowering quality.",
      ],
      limitations: [
        "Requires supplier commitment or batch minimum quantities.",
      ],
    })
  );

  // 4. Fixed Operating Expense Reduction Scenario
  const opexCutPct = Math.min(8, constraints.maxFixedOpexReductionPct);
  const targetOpex = input.monthlyFixedExpenses * (1 - opexCutPct / 100);
  candidates.push(
    buildCandidate({
      id: "scenario-fixed-opex-cut",
      title: `Trim monthly fixed operating bills by ${opexCutPct}% (${formatINR(input.monthlyFixedExpenses)} -> ${formatINR(targetOpex)})`,
      leverType: "expense_reduction",
      sellingPrice: input.sellingPrice,
      discountPercent: input.discountPercent,
      unitCost: input.unitCost,
      monthlyFixedExpenses: targetOpex,
      monthlySalesVolume: input.monthlySalesVolume,
      feasible: opexCutPct > 0 && input.monthlyFixedExpenses > 0,
      infeasibilityReason:
        input.monthlyFixedExpenses <= 0
          ? "Fixed operating expenses are ₹0."
          : opexCutPct <= 0
          ? "Fixed expense reduction constraint is 0%."
          : undefined,
      evidence: [
        `Fixed monthly overhead is ${formatINR(input.monthlyFixedExpenses)}, requiring ${
          baseline.breakEvenUnits !== null
            ? `${formatNumber(baseline.breakEvenUnits)} units`
            : "positive unit margin"
        } to break even.`,
      ],
      assumptions: [
        "Savings come from power efficiency, non-essential bills, or renegotiated overhead without hurting service delivery.",
      ],
      limitations: [
        "Fixed shop rent is typically contract-locked in the short term.",
      ],
    })
  );

  // 5. Sales Volume Expansion Target (only feasible when unit contribution > 0!)
  const volLiftPct = Math.min(12, constraints.maxVolumeExpansionPct);
  const targetVolume = Math.round(
    input.monthlySalesVolume * (1 + volLiftPct / 100)
  );
  const volumeFeasible =
    baseline.isUnitProfitable && volLiftPct > 0 && input.monthlySalesVolume > 0;
  candidates.push(
    buildCandidate({
      id: "scenario-volume-target",
      title: `Grow monthly sales volume by +${volLiftPct}% (+${formatNumber(
        targetVolume - input.monthlySalesVolume
      )} units)`,
      leverType: "volume_requirement",
      sellingPrice: input.sellingPrice,
      discountPercent: input.discountPercent,
      unitCost: input.unitCost,
      monthlyFixedExpenses: input.monthlyFixedExpenses,
      monthlySalesVolume: targetVolume,
      feasible: volumeFeasible,
      infeasibilityReason: !baseline.isUnitProfitable
        ? "Rejected: unit contribution margin is negative or zero—selling more units would increase losses."
        : input.monthlySalesVolume <= 0
        ? "Monthly sales volume must be above 0 units to model percentage volume expansion."
        : volLiftPct <= 0
        ? "Max volume expansion constraint is 0%."
        : undefined,
      evidence: [
        `Unit contribution margin is ${formatINR(baseline.unitContributionMargin, { decimals: 2 })} across ${formatNumber(input.monthlySalesVolume)} units/month.`,
      ],
      assumptions: [
        "Assumes existing fixed overhead can absorb the extra units without hiring additional staff or renting more space.",
      ],
      limitations: [
        "Target calculation only—does NOT predict whether customer demand exists at current pricing.",
      ],
    })
  );

  // 6. Combined Balanced Plan within Constraints
  const combPrice =
    input.sellingPrice * (1 + Math.min(3, constraints.maxPriceIncreasePct) / 100);
  const combDiscount = Math.max(
    0,
    input.discountPercent - Math.min(4, constraints.maxDiscountReductionPts)
  );
  const combUnitCost =
    input.unitCost * (1 - Math.min(3, constraints.maxUnitCostReductionPct) / 100);
  const combOpex =
    input.monthlyFixedExpenses *
    (1 - Math.min(4, constraints.maxFixedOpexReductionPct) / 100);
  const combFeasible =
    input.sellingPrice > 0 &&
    (combPrice !== input.sellingPrice ||
      combDiscount !== input.discountPercent ||
      combUnitCost !== input.unitCost ||
      combOpex !== input.monthlyFixedExpenses);

  candidates.push(
    buildCandidate({
      id: "scenario-combined-balanced",
      title: "Balanced multi-lever plan (modest price + discount + cost + overhead discipline)",
      leverType: "combined_plan",
      sellingPrice: combPrice,
      discountPercent: combDiscount,
      unitCost: combUnitCost,
      monthlyFixedExpenses: combOpex,
      monthlySalesVolume: input.monthlySalesVolume,
      feasible: combFeasible,
      infeasibilityReason: combFeasible
        ? undefined
        : "Cannot build combined plan when selling price is ₹0 or all constraints are 0.",
      evidence: [
        `Combines up to +3% price, -4 pts discount, -3% unit cost, and -4% fixed bills (capped by your constraints) at constant ${formatNumber(input.monthlySalesVolume)} units.`,
      ],
      assumptions: [
        "Smaller coordinated adjustments spread execution risk across pricing, purchasing, and overhead instead of relying on a single drastic change.",
      ],
      limitations: [
        "Does not forecast demand reaction; monitor weekly unit volume after implementing price/discount adjustments.",
      ],
    })
  );

  const feasible = candidates.filter((c) => c.feasibleUnderConstraints);
  const rejected = candidates.filter((c) => !c.feasibleUnderConstraints);

  feasible.sort(
    (a, b) =>
      scoreScenarioByGoal(goal, baseline, b.projectedMetrics) -
      scoreScenarioByGoal(goal, baseline, a.projectedMetrics)
  );

  const rankedScenarios = feasible.map((item, idx) => ({
    ...item,
    rank: idx + 1,
  }));

  return {
    goal,
    constraints,
    unitEconomicsHealthy: baseline.isUnitProfitable,
    rankedScenarios,
    rejectedOrConstrainedScenarios: rejected,
    demandPredictionMade: false,
    disclaimer:
      "All ranked scenarios use exact deterministic financial formulas within your stated constraints. Customer demand changes are NOT predicted without historical transaction time series and a validated ML model.",
  };
}
