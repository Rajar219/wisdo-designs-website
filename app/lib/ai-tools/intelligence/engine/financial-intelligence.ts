export interface FinancialBaselineInput {
  monthlyRevenue: number | null;
  productOrServiceCosts: number | null;
  operatingExpenses: number | null;
  employeeExpenses: number | null;
  inventoryValue: number | null;
  inventoryTurnoverDays: number | null;
  slowMovingInventoryPct: number | null;
  cashOnHand: number | null;
  monthlyLoanEmi: number | null;
  receivableDays: number | null;
}

export interface CashFlowSnapshot {
  hasSufficientCashData: boolean;
  cashOnHand: number | null;
  monthlyLoanEmi: number | null;
  receivableDays: number | null;
  netCashSurplusAfterEmi: number | null;
  monthlyCashBurn: number | null;
  liquidCashRunwayMonths: number | null;
}

export interface FinancialIntelligenceSnapshot {
  computedAtIso: string;
  isDeterministicMathOnly: true;
  monthlyRevenue: number | null;
  productOrServiceCosts: number | null;
  operatingExpenses: number | null;
  employeeExpenses: number | null;
  totalTrackedCosts: number | null;
  grossProfit: number | null;
  grossMarginPct: number | null;
  netOperatingSurplus: number | null;
  netOperatingMarginPct: number | null;
  cogsRatioPct: number | null;
  opexRatioPct: number | null;
  payrollRatioPct: number | null;
  cogsShareOfCostPct: number | null;
  opexShareOfCostPct: number | null;
  payrollShareOfCostPct: number | null;
  inventoryValue: number | null;
  inventoryToMonthlyCogsMonths: number | null;
  inventoryToMonthlyRevenueMonths: number | null;
  inventoryTurnoverDays: number | null;
  slowMovingInventoryPct: number | null;
  cashFlow: CashFlowSnapshot;
}

function ratioPct(part: number | null, whole: number | null): number | null {
  if (part === null || whole === null || whole <= 0) return null;
  return (part / whole) * 100;
}

export function computeFinancialIntelligence(
  input: FinancialBaselineInput
): FinancialIntelligenceSnapshot {
  const rev = input.monthlyRevenue;
  const cogs = input.productOrServiceCosts;
  const opex = input.operatingExpenses;
  const payroll = input.employeeExpenses;

  const hasAnyCost = cogs !== null || opex !== null || payroll !== null;
  const totalTrackedCosts = hasAnyCost
    ? (cogs ?? 0) + (opex ?? 0) + (payroll ?? 0)
    : null;

  const grossProfit = rev !== null && cogs !== null ? rev - cogs : null;
  const grossMarginPct = ratioPct(grossProfit, rev);

  const netOperatingSurplus =
    rev !== null && totalTrackedCosts !== null ? rev - totalTrackedCosts : null;
  const netOperatingMarginPct = ratioPct(netOperatingSurplus, rev);

  const inventoryToMonthlyCogsMonths =
    input.inventoryValue !== null && cogs !== null && cogs > 0
      ? input.inventoryValue / cogs
      : null;

  const inventoryToMonthlyRevenueMonths =
    input.inventoryValue !== null && rev !== null && rev > 0
      ? input.inventoryValue / rev
      : null;

  // Cash flow calculation ONLY when cash-on-hand or loan EMI is provided alongside operating surplus
  const emi = input.monthlyLoanEmi ?? 0;
  const hasCashReserveInput = input.cashOnHand !== null;
  const hasLoanOrCashSignal =
    input.cashOnHand !== null || input.monthlyLoanEmi !== null || input.receivableDays !== null;

  const netCashSurplusAfterEmi =
    netOperatingSurplus !== null && (input.cashOnHand !== null || input.monthlyLoanEmi !== null)
      ? netOperatingSurplus - emi
      : null;

  const monthlyCashBurn =
    netCashSurplusAfterEmi !== null && netCashSurplusAfterEmi < 0
      ? Math.abs(netCashSurplusAfterEmi)
      : null;

  const liquidCashRunwayMonths =
    hasCashReserveInput &&
    input.cashOnHand !== null &&
    monthlyCashBurn !== null &&
    monthlyCashBurn > 0
      ? input.cashOnHand / monthlyCashBurn
      : null;

  const hasSufficientCashData =
    hasLoanOrCashSignal &&
    (input.cashOnHand !== null ||
      (input.monthlyLoanEmi !== null && netOperatingSurplus !== null) ||
      input.receivableDays !== null);

  return {
    computedAtIso: new Date().toISOString(),
    isDeterministicMathOnly: true,
    monthlyRevenue: rev,
    productOrServiceCosts: cogs,
    operatingExpenses: opex,
    employeeExpenses: payroll,
    totalTrackedCosts,
    grossProfit,
    grossMarginPct,
    netOperatingSurplus,
    netOperatingMarginPct,
    cogsRatioPct: ratioPct(cogs, rev),
    opexRatioPct: ratioPct(opex, rev),
    payrollRatioPct: ratioPct(payroll, rev),
    cogsShareOfCostPct: ratioPct(cogs, totalTrackedCosts),
    opexShareOfCostPct: ratioPct(opex, totalTrackedCosts),
    payrollShareOfCostPct: ratioPct(payroll, totalTrackedCosts),
    inventoryValue: input.inventoryValue,
    inventoryToMonthlyCogsMonths,
    inventoryToMonthlyRevenueMonths,
    inventoryTurnoverDays: input.inventoryTurnoverDays,
    slowMovingInventoryPct: input.slowMovingInventoryPct,
    cashFlow: {
      hasSufficientCashData,
      cashOnHand: input.cashOnHand,
      monthlyLoanEmi: input.monthlyLoanEmi,
      receivableDays: input.receivableDays,
      netCashSurplusAfterEmi,
      monthlyCashBurn,
      liquidCashRunwayMonths,
    },
  };
}
