export interface HistoricalSalesPoint {
  periodLabel: string; // e.g., "2026-01"
  revenue: number;
  unitsSold?: number;
  avgDiscountPct?: number;
}

export interface ForecastingReadinessResult {
  readyForTrainedForecasting: boolean;
  monthsProvided: number;
  minimumMonthsRequired: number;
  recommendedMonthsForSeasonality: number;
  status: "insufficient_historical_data" | "ready_for_private_engine_dispatch";
  reason: string;
  requiredSignals: string[];
}

export const MINIMUM_FORECAST_MONTHS = 12;
export const RECOMMENDED_SEASONAL_FORECAST_MONTHS = 24;

/**
 * Enforces strict refusal to predict future sales or demand
 * when historical time-series data is absent or insufficient.
 */
export function evaluateForecastingReadiness(
  history: HistoricalSalesPoint[] | undefined | null
): ForecastingReadinessResult {
  const count = Array.isArray(history) ? history.length : 0;
  const ready = count >= MINIMUM_FORECAST_MONTHS;

  return {
    readyForTrainedForecasting: ready,
    monthsProvided: count,
    minimumMonthsRequired: MINIMUM_FORECAST_MONTHS,
    recommendedMonthsForSeasonality: RECOMMENDED_SEASONAL_FORECAST_MONTHS,
    status: ready
      ? "ready_for_private_engine_dispatch"
      : "insufficient_historical_data",
    reason: ready
      ? "Minimum 12-month history threshold met for baseline seasonal modeling in the private WISDO AI engine."
      : `Demand and future sales forecasting is disabled: ${count} historical periods provided, minimum ${MINIMUM_FORECAST_MONTHS} consecutive months required (24 months recommended for Indian festive seasonality).`,
    requiredSignals: [
      "At least 12–24 consecutive monthly (or 52+ weekly) sales observations",
      "Average selling price & promotional discount % per period",
      "Stock-out / shop-closure flags so zero-sales days aren't misread as low demand",
      "Indian regional festival / wedding-season calendar indicators",
    ],
  };
}
