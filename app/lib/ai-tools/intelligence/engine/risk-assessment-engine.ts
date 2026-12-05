import { formatINR, formatNumber, formatPercent } from "../../format";
import type { BusinessCategoryProfile } from "./business-classifier";
import type { ExpenseAnomalyAssessment } from "./expense-anomaly-engine";
import type { FinancialIntelligenceSnapshot } from "./financial-intelligence";

export type RiskSeverity = "critical" | "high" | "moderate" | "info";

export type RiskDomain =
  | "negative_operating_profit"
  | "low_profitability"
  | "expense_concentration"
  | "cash_flow_risk"
  | "inventory_capital_risk"
  | "missing_information";

export interface RiskFinding {
  id: string;
  domain: RiskDomain;
  title: string;
  severity: RiskSeverity;
  summary: string;
  detectionLayer: "deterministic_rule";
  supportingEvidence: string[];
  assumptions: string[];
  limitations: string[];
}

export interface RiskAssessmentResult {
  detectionLayer: "deterministic_rule";
  mlRiskModelStatus: "pending_trained_model";
  numericHealthScoreGenerated: false;
  findings: RiskFinding[];
  cashFlowEvaluated: boolean;
  missingFields: string[];
}

export function assessBusinessRisks(params: {
  finance: FinancialIntelligenceSnapshot;
  category: BusinessCategoryProfile;
  expenseAssessment: ExpenseAnomalyAssessment;
  hasCategorySelected: boolean;
  hasChallengesOrGoals: boolean;
}): RiskAssessmentResult {
  const { finance, category, expenseAssessment } = params;
  const findings: RiskFinding[] = [];
  const missingFields: string[] = [];

  if (!params.hasCategorySelected) missingFields.push("Business category");
  if (finance.monthlyRevenue === null) missingFields.push("Monthly revenue");
  if (finance.productOrServiceCosts === null)
    missingFields.push("Product or service costs");
  if (finance.operatingExpenses === null)
    missingFields.push("Operating expenses (rent, bills)");
  if (finance.employeeExpenses === null)
    missingFields.push("Employee / staff expenses");
  if (
    category.inventoryRelevance !== "low" &&
    finance.inventoryValue === null
  ) {
    missingFields.push("Current inventory value");
  }
  if (!finance.cashFlow.hasSufficientCashData) {
    missingFields.push("Cash balance / monthly loan EMI / receivable days");
  }

  // Zero-revenue check
  if (finance.monthlyRevenue !== null && finance.monthlyRevenue === 0) {
    findings.push({
      id: "zero-monthly-revenue",
      domain: "negative_operating_profit",
      title: "Zero monthly revenue reported",
      severity:
        (finance.totalTrackedCosts ?? 0) > 0 ? "critical" : "high",
      summary:
        (finance.totalTrackedCosts ?? 0) > 0
          ? `Monthly revenue is ₹0 while tracked costs total ${formatINR(finance.totalTrackedCosts)}, creating an immediate monthly loss.`
          : "Monthly revenue is entered as ₹0, so margin and cost-share percentages cannot be computed.",
      detectionLayer: "deterministic_rule",
      supportingEvidence: [
        `Monthly revenue: ₹0`,
        `Total tracked costs: ${formatINR(finance.totalTrackedCosts)}`,
      ],
      assumptions: [
        "₹0 revenue indicates either pre-launch / closed period or missing sales entry.",
      ],
      limitations: [
        "Cannot evaluate profitability ratios when revenue denominator is zero.",
      ],
    });
  }

  // 1. Negative operating profit
  if (
    finance.netOperatingSurplus !== null &&
    finance.netOperatingSurplus < 0 &&
    (finance.monthlyRevenue ?? 0) > 0
  ) {
    findings.push({
      id: "negative-operating-profit",
      domain: "negative_operating_profit",
      title: "Business is operating at a monthly loss",
      severity: "critical",
      summary: `Monthly expenses exceed revenue by ${formatINR(Math.abs(finance.netOperatingSurplus))}, resulting in a ${formatPercent(finance.netOperatingMarginPct)} operating margin.`,
      detectionLayer: "deterministic_rule",
      supportingEvidence: [
        `Monthly revenue: ${formatINR(finance.monthlyRevenue)}`,
        `Total tracked costs (COGS + OpEx + Payroll): ${formatINR(finance.totalTrackedCosts)}`,
        `Net operating deficit: ${formatINR(finance.netOperatingSurplus)} (${formatPercent(finance.netOperatingMarginPct)})`,
      ],
      assumptions: [
        "All entered expenses recur monthly and exclude recoverable capital asset purchases.",
      ],
      limitations: [
        "Does not include non-cash depreciation or seasonal revenue spikes outside this month.",
      ],
    });
  } else if (
    // 2. Low profitability (internal cash-buffer heuristic: operating margin < 8%)
    finance.netOperatingSurplus !== null &&
    finance.netOperatingSurplus >= 0 &&
    finance.netOperatingMarginPct !== null &&
    finance.netOperatingMarginPct < 8 &&
    (finance.monthlyRevenue ?? 0) > 0
  ) {
    findings.push({
      id: "low-profitability",
      domain: "low_profitability",
      title: "Thin operating margin buffer leaves little cushion for surprises",
      severity: finance.netOperatingMarginPct < 4 ? "high" : "moderate",
      summary: `Operating surplus is ${formatINR(finance.netOperatingSurplus)} (${formatPercent(finance.netOperatingMarginPct)} of sales). Under our internal 8% safety-buffer heuristic, a small sales dip or cost increase can quickly tighten cash.`,
      detectionLayer: "deterministic_rule",
      supportingEvidence: [
        `Monthly revenue: ${formatINR(finance.monthlyRevenue)}`,
        `Net operating surplus: ${formatINR(finance.netOperatingSurplus)} (${formatPercent(finance.netOperatingMarginPct)})`,
      ],
      assumptions: [
        "Uses an internal 8% operating-buffer heuristic to flag thin cash cushions; surplus must also cover taxes, repairs, and owner drawings if not already in payroll.",
      ],
      limitations: [
        "8% is an internal safety heuristic, NOT a validated industry benchmark—high-turnover grocery or wholesale businesses often operate profitably on thinner margins.",
      ],
    });
  }

  // 3. Expense concentration (derived from expense-anomaly-engine)
  for (const sig of expenseAssessment.signals) {
    if (sig.id === "costs-exceed-revenue") continue; // already covered in negative operating profit
    findings.push({
      id: `expense-${sig.id}`,
      domain: "expense_concentration",
      title: sig.title,
      severity: sig.severity,
      summary: sig.supportingEvidence[0] ?? sig.title,
      detectionLayer: "deterministic_rule",
      supportingEvidence: sig.supportingEvidence,
      assumptions: sig.assumptions,
      limitations: sig.limitations,
    });
  }

  // 4. Cash-flow risks — ONLY when sufficient cash-flow data exists
  const cf = finance.cashFlow;
  if (cf.hasSufficientCashData) {
    if (
      cf.netCashSurplusAfterEmi !== null &&
      cf.netCashSurplusAfterEmi < 0
    ) {
      const runwayText =
        cf.liquidCashRunwayMonths !== null
          ? ` At ${formatINR(cf.monthlyCashBurn)}/month net cash burn after EMI, available cash (${formatINR(cf.cashOnHand)}) covers roughly ${cf.liquidCashRunwayMonths.toFixed(1)} months.`
          : "";
      findings.push({
        id: "cash-flow-deficit-after-emi",
        domain: "cash_flow_risk",
        title: "Negative monthly cash flow after debt / EMI obligations",
        severity:
          cf.liquidCashRunwayMonths !== null && cf.liquidCashRunwayMonths < 2
            ? "critical"
            : "high",
        summary: `After subtracting monthly loan/EMI commitments (${formatINR(cf.monthlyLoanEmi ?? 0)}), net monthly cash position is ${formatINR(cf.netCashSurplusAfterEmi)}.${runwayText}`,
        detectionLayer: "deterministic_rule",
        supportingEvidence: [
          `Operating surplus: ${formatINR(finance.netOperatingSurplus)}`,
          `Monthly loan / EMI: ${formatINR(cf.monthlyLoanEmi ?? 0)}`,
          `Net cash after EMI: ${formatINR(cf.netCashSurplusAfterEmi)}`,
          ...(cf.cashOnHand !== null
            ? [`Cash / bank reserve entered: ${formatINR(cf.cashOnHand)}`]
            : []),
        ],
        assumptions: [
          "Assumes sales are collected in cash/UPI without multi-month delays and EMI payments are fixed.",
        ],
        limitations: [
          "Actual bank liquidity also depends on pending supplier payables and GST due dates not captured here.",
        ],
      });
    } else if (
      cf.cashOnHand !== null &&
      finance.totalTrackedCosts !== null &&
      finance.totalTrackedCosts > 0 &&
      cf.cashOnHand < finance.totalTrackedCosts * 0.5
    ) {
      findings.push({
        id: "thin-cash-reserve",
        domain: "cash_flow_risk",
        title: "Liquid cash reserve covers less than 15 days of operating costs",
        severity: "moderate",
        summary: `Entered cash/bank balance (${formatINR(cf.cashOnHand)}) is less than half of one month's tracked operating costs (${formatINR(finance.totalTrackedCosts)}).`,
        detectionLayer: "deterministic_rule",
        supportingEvidence: [
          `Cash reserve: ${formatINR(cf.cashOnHand)}`,
          `Monthly tracked costs: ${formatINR(finance.totalTrackedCosts)}`,
        ],
        assumptions: [
          "Cash reserve excludes personal savings or undrawn overdraft limits.",
        ],
        limitations: [
          "Daily cash inflow timing can offset low cash balances in fast cash-turn shops (e.g., grocery/cafes).",
        ],
      });
    }

    if (cf.receivableDays !== null && cf.receivableDays >= 45) {
      findings.push({
        id: "slow-receivables-cycle",
        domain: "cash_flow_risk",
        title: "Extended customer credit / receivable cycle locks up cash",
        severity: cf.receivableDays >= 60 ? "high" : "moderate",
        summary: `Customers take an average of ${formatNumber(cf.receivableDays)} days to pay invoices, delaying cash availability even when sales look profitable on paper.`,
        detectionLayer: "deterministic_rule",
        supportingEvidence: [
          `Average customer receivable period: ${formatNumber(cf.receivableDays)} days`,
        ],
        assumptions: [
          "Receivable days apply to a meaningful share of credit/B2B sales.",
        ],
        limitations: [
          "Percentage of sales sold on credit vs. immediate cash/UPI is not broken out.",
        ],
      });
    }
  } else {
    findings.push({
      id: "cash-flow-insufficient-data",
      domain: "missing_information",
      title: "Cash-flow risk check skipped — cash & EMI data not provided",
      severity: "info",
      summary:
        "Cash-flow runway and debt-service pressure cannot be assessed without your cash/bank balance, monthly loan EMI, or customer receivable days.",
      detectionLayer: "deterministic_rule",
      supportingEvidence: [
        "Cash balance, monthly EMI, and receivable days were all left blank.",
      ],
      assumptions: [],
      limitations: [
        "A business can show accounting profit while still facing a cash crunch if EMI or customer credit delays are high.",
      ],
    });
  }

  // 5. Inventory-related capital risks
  const coverMonths = finance.inventoryToMonthlyCogsMonths;
  const threshold = category.safeInventoryCoverThresholdMonths;
  if (
    finance.inventoryValue !== null &&
    finance.inventoryValue > 0 &&
    ((coverMonths !== null && threshold !== null && coverMonths > threshold) ||
      (finance.slowMovingInventoryPct !== null &&
        finance.slowMovingInventoryPct >= 15) ||
      (category.inventoryRelevance === "perishable" &&
        finance.inventoryTurnoverDays !== null &&
        finance.inventoryTurnoverDays > 21))
  ) {
    const evidence: string[] = [
      `Current inventory value: ${formatINR(finance.inventoryValue)}`,
    ];
    if (coverMonths !== null) {
      evidence.push(
        `Stock cover: ${coverMonths.toFixed(1)} months of monthly COGS (internal review heuristic for ${category.displayName}: > ${threshold} months)`
      );
    }
    if (finance.slowMovingInventoryPct !== null) {
      evidence.push(
        `Slow-moving / aged stock share: ${formatPercent(finance.slowMovingInventoryPct)}`
      );
    }
    if (finance.inventoryTurnoverDays !== null) {
      evidence.push(
        `Inventory turnover: ${formatNumber(finance.inventoryTurnoverDays)} days`
      );
    }

    findings.push({
      id: "inventory-capital-risk",
      domain: "inventory_capital_risk",
      title:
        category.inventoryRelevance === "perishable"
          ? "High spoilage / freshness & working-capital risk in stock"
          : "Significant working capital locked in unsold or slow-moving stock",
      severity:
        (finance.slowMovingInventoryPct ?? 0) >= 25 ||
        (coverMonths !== null && threshold !== null && coverMonths > threshold * 1.5)
          ? "high"
          : "moderate",
      summary:
        category.inventoryRelevance === "perishable"
          ? `For ${category.displayName}, carrying ${formatINR(finance.inventoryValue)} of stock increases wastage/expiry exposure and ties up cash.`
          : `${formatINR(finance.inventoryValue)} is tied up in inventory${
              coverMonths !== null ? ` (${coverMonths.toFixed(1)} months of cost cover)` : ""
            }${
              finance.slowMovingInventoryPct !== null
                ? `, with ${formatPercent(finance.slowMovingInventoryPct)} marked slow-moving`
                : ""
            }.`,
      detectionLayer: "deterministic_rule",
      supportingEvidence: evidence,
      assumptions: [
        "Inventory value is stated at cost rather than marked-up retail price, and the months-of-cover threshold is an internal working-capital review heuristic rather than an industry benchmark.",
      ],
      limitations: [
        "Does not distinguish intentional pre-festive stock buildup from genuine dead stock without SKU aging records.",
      ],
    });
  }

  // 6. Missing or insufficient information finding (when core financial inputs are absent)
  const missingCoreCount = [
    finance.monthlyRevenue === null,
    finance.productOrServiceCosts === null,
    finance.operatingExpenses === null,
    finance.employeeExpenses === null,
  ].filter(Boolean).length;

  if (missingCoreCount > 0) {
    findings.push({
      id: "missing-core-financials",
      domain: "missing_information",
      title: `Incomplete financial picture (${missingCoreCount} core field${missingCoreCount > 1 ? "s" : ""} missing)`,
      severity: missingCoreCount >= 2 ? "high" : "moderate",
      summary: `Missing ${missingFields.slice(0, 4).join(", ")} limits diagnostic accuracy. Add rough estimates in ₹ to unlock full ratio and profit-leak checks.`,
      detectionLayer: "deterministic_rule",
      supportingEvidence: missingFields.map((f) => `Not provided: ${f}`),
      assumptions: [],
      limitations: [
        "Omitted expense categories cause net operating surplus to appear artificially higher than reality.",
      ],
    });
  }

  return {
    detectionLayer: "deterministic_rule",
    mlRiskModelStatus: "pending_trained_model",
    numericHealthScoreGenerated: false,
    findings,
    cashFlowEvaluated: cf.hasSufficientCashData,
    missingFields,
  };
}
