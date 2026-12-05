import { formatINR, formatPercent } from "../../format";
import type { BusinessCategoryProfile } from "./business-classifier";
import type { FinancialIntelligenceSnapshot } from "./financial-intelligence";

export interface ExpenseDiagnosticSignal {
  id: string;
  title: string;
  severity: "critical" | "high" | "moderate";
  categoryName: string;
  detectionLayer: "deterministic_concentration_rule";
  supportingEvidence: string[];
  assumptions: string[];
  limitations: string[];
}

export interface ExpenseAnomalyAssessment {
  detectionLayer: "deterministic_concentration_rule";
  mlAnomalyStatus: "pending_trained_model";
  mlMinimumDataRequirement: string;
  signals: ExpenseDiagnosticSignal[];
}

export function assessExpenseConcentrations(
  finance: FinancialIntelligenceSnapshot,
  category: BusinessCategoryProfile
): ExpenseAnomalyAssessment {
  const signals: ExpenseDiagnosticSignal[] = [];

  const rev = finance.monthlyRevenue;
  const totalCosts = finance.totalTrackedCosts;

  // 1. Total tracked costs exceeding revenue
  if (rev !== null && rev > 0 && totalCosts !== null && totalCosts > rev) {
    const deficit = totalCosts - rev;
    signals.push({
      id: "costs-exceed-revenue",
      title: "Total monthly expenses exceed monthly revenue",
      severity: "critical",
      categoryName: category.displayName,
      detectionLayer: "deterministic_concentration_rule",
      supportingEvidence: [
        `Total tracked costs (${formatINR(totalCosts)}) exceed monthly revenue (${formatINR(rev)}) by ${formatINR(deficit)}.`,
      ],
      assumptions: [
        "Entered monthly revenue and expense figures represent a typical operating month.",
      ],
      limitations: [
        "Single-month snapshot cannot separate one-time purchases from recurring monthly overhead without multi-month history.",
      ],
    });
  }

  // 2. Fixed Overhead + Payroll exceeding Gross Profit
  if (
    finance.grossProfit !== null &&
    finance.operatingExpenses !== null &&
    finance.employeeExpenses !== null &&
    rev !== null &&
    rev > 0
  ) {
    const fixedPlusPayroll =
      finance.operatingExpenses + finance.employeeExpenses;
    if (fixedPlusPayroll > finance.grossProfit) {
      signals.push({
        id: "fixed-payroll-exceeds-gross-profit",
        title: "Rent, utilities & payroll consume more than 100% of gross profit",
        severity: "critical",
        categoryName: category.displayName,
        detectionLayer: "deterministic_concentration_rule",
        supportingEvidence: [
          `Operating expenses (${formatINR(finance.operatingExpenses)}) + employee expenses (${formatINR(finance.employeeExpenses)}) = ${formatINR(fixedPlusPayroll)}, while gross profit is ${formatINR(finance.grossProfit)}.`,
        ],
        assumptions: [
          "Operating expenses and employee wages entered are fixed or semi-fixed monthly commitments.",
        ],
        limitations: [
          "Does not split owner drawings vs. salaried staff unless separated by user.",
        ],
      });
    }
  }

  // 3. Operating Expense (Rent/Utilities/Other) concentration
  if (
    finance.opexRatioPct !== null &&
    finance.opexShareOfCostPct !== null &&
    finance.opexRatioPct >= 28
  ) {
    signals.push({
      id: "high-opex-share",
      title: "High operating overhead ratio relative to sales",
      severity: finance.opexRatioPct >= 40 ? "high" : "moderate",
      categoryName: category.displayName,
      detectionLayer: "deterministic_concentration_rule",
      supportingEvidence: [
        `Operating expenses (${formatINR(finance.operatingExpenses)}) equal ${formatPercent(finance.opexRatioPct)} of revenue and ${formatPercent(finance.opexShareOfCostPct)} of tracked costs.`,
      ],
      assumptions: [
        "Includes shop rent, electricity, commissions, marketing, and utility bills.",
      ],
      limitations: [
        "Category-normalized benchmark anomalies cannot be confirmed without historical peer distribution data.",
      ],
    });
  }

  // 4. Payroll concentration (category-aware framing)
  if (
    finance.payrollRatioPct !== null &&
    finance.payrollShareOfCostPct !== null
  ) {
    const highPayrollThreshold =
      category.laborSensitivity === "high" ? 45 : 25;
    if (finance.payrollRatioPct >= highPayrollThreshold) {
      signals.push({
        id: "payroll-concentration",
        title:
          category.laborSensitivity === "high"
            ? "Elevated staff payroll load even for a labor-intensive business"
            : "Payroll concentration is high for a stock-driven business",
        severity:
          finance.netOperatingSurplus !== null && finance.netOperatingSurplus <= 0
            ? "high"
            : "moderate",
        categoryName: category.displayName,
        detectionLayer: "deterministic_concentration_rule",
        supportingEvidence: [
          `Employee expenses (${formatINR(finance.employeeExpenses)}) represent ${formatPercent(finance.payrollRatioPct)} of monthly revenue (${formatPercent(finance.payrollShareOfCostPct)} of total costs).`,
        ],
        assumptions: [
          "All staff salaries, commissions, and contract labor are captured in Employee Expenses.",
        ],
        limitations: [
          "Staff headcount and per-employee revenue productivity are not yet collected.",
        ],
      });
    }
  }

  // 5. COGS concentration (for low-margin / high-COGS stress)
  if (
    finance.cogsRatioPct !== null &&
    finance.cogsRatioPct >= 75 &&
    finance.netOperatingMarginPct !== null &&
    finance.netOperatingMarginPct < 10
  ) {
    signals.push({
      id: "high-cogs-squeeze",
      title: "Direct product / material costs leave minimal margin buffer",
      severity: finance.cogsRatioPct >= 85 ? "high" : "moderate",
      categoryName: category.displayName,
      detectionLayer: "deterministic_concentration_rule",
      supportingEvidence: [
        `Product/service costs consume ${formatPercent(finance.cogsRatioPct)} of revenue (${formatINR(finance.productOrServiceCosts)}), leaving ${formatPercent(finance.grossMarginPct)} gross margin.`,
      ],
      assumptions: [
        "Product/service costs reflect true landed purchase or raw-material costs.",
      ],
      limitations: [
        "SKU-level margin variance is not visible from aggregate monthly totals.",
      ],
    });
  }

  return {
    detectionLayer: "deterministic_concentration_rule",
    mlAnomalyStatus: "pending_trained_model",
    mlMinimumDataRequirement:
      "Requires at least 6–12 consecutive monthly expense line-item ledgers per business (plus anonymized category cohort variance) before statistical/ML anomaly detection can activate.",
    signals,
  };
}
