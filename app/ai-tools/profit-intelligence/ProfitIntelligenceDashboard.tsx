"use client";

import React, { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import {
  ArrowRight,
  BarChart3,
  Layers,
  LayoutDashboard,
  Lightbulb,
  Percent,
  RotateCcw,
  SlidersHorizontal,
  Tag,
  TrendingUp,
} from "lucide-react";
import {
  evaluateProfitIntelligence,
  type ProfitIntelligenceInput,
  type ProfitScenarioAdjustments,
} from "../../lib/ai-tools/intelligence/profit-intelligence-engine";
import {
  DEFAULT_PROFIT_CONSTRAINTS,
  type ProfitDecisionConstraints,
  type ProfitDecisionGoal,
} from "../../lib/ai-tools/intelligence/engine/scenario-ranking-engine";
import {
  DEFAULT_PROFIT_INPUT,
  PROFIT_INTELLIGENCE_SAMPLES,
} from "../../lib/ai-tools/samples";
import { AI_TOOLS_I18N, type AIToolsLanguage } from "../../lib/ai-tools/i18n";
import { formatINR, formatNumber, formatPercent } from "../../lib/ai-tools/format";
import {
  WorkspaceShell,
  type WorkspaceComplexityMode,
} from "../components/WorkspaceShell";
import { ContextualHelp } from "../components/ContextualHelp";
import { ExpandableDisclosure } from "../components/ExpandableDisclosure";

const BreakEvenChart = dynamic(
  () => import("./BreakEvenChart").then((m) => m.BreakEvenChart),
  {
    ssr: false,
    loading: () => (
      <div className="h-56 rounded-lg bg-[#F6F8F7] animate-pulse" />
    ),
  }
);

function sanitizeNumberInput(raw: string, min = 0, max = 1_000_000_000): number {
  const n = Number(raw);
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}

const GOAL_OPTIONS: { id: ProfitDecisionGoal; label: string }[] = [
  { id: "maximize_net_profit", label: "Maximize Monthly Net Profit (₹)" },
  { id: "lower_breakeven", label: "Lower Break-Even Target (Units)" },
  { id: "improve_margin_pct", label: "Improve Net Profit Margin (%)" },
  { id: "eliminate_discount_leakage", label: "Reduce Discount Loss (₹)" },
];

type ProfitTab =
  | "overview"
  | "pricing"
  | "breakeven"
  | "scenarios"
  | "recommendations";

export function ProfitIntelligenceDashboard() {
  const [activeTab, setActiveTab] = useState<ProfitTab>("overview");
  const [matrixView, setMatrixView] = useState<"pricing" | "discount">(
    "pricing"
  );
  const [mode, setMode] = useState<WorkspaceComplexityMode>("simple");
  const [language, setLanguage] = useState<AIToolsLanguage>("en");
  const [input, setInput] = useState<ProfitIntelligenceInput>(
    DEFAULT_PROFIT_INPUT
  );
  const [activePresetId, setActivePresetId] = useState<string>(
    PROFIT_INTELLIGENCE_SAMPLES[0].id
  );
  const [consentAccepted, setConsentAccepted] = useState<boolean>(true);

  const dict = AI_TOOLS_I18N[language];
  const result = useMemo(() => evaluateProfitIntelligence(input), [input]);
  const {
    baseline,
    pricingMatrix,
    discountMatrix,
    scenarioComparison,
    decisionSupport,
    forecastingReadiness,
  } = result;

  const constraints = input.decisionConstraints ?? DEFAULT_PROFIT_CONSTRAINTS;
  const decisionGoal = input.decisionGoal ?? "maximize_net_profit";
  const topScenario = decisionSupport.rankedScenarios[0];

  const updateField = <K extends keyof ProfitIntelligenceInput>(
    key: K,
    value: ProfitIntelligenceInput[K]
  ) => {
    setActivePresetId("custom");
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const updateConstraint = <K extends keyof ProfitDecisionConstraints>(
    key: K,
    value: number
  ) => {
    setInput((prev) => ({
      ...prev,
      decisionConstraints: {
        ...(prev.decisionConstraints ?? DEFAULT_PROFIT_CONSTRAINTS),
        [key]: value,
      },
    }));
  };

  const updateScenario = <K extends keyof ProfitScenarioAdjustments>(
    key: K,
    value: number
  ) => {
    setInput((prev) => ({
      ...prev,
      scenarioAdjustments: {
        ...prev.scenarioAdjustments,
        [key]: value,
      },
    }));
  };

  const loadPreset = (presetId: string) => {
    const found = PROFIT_INTELLIGENCE_SAMPLES.find((p) => p.id === presetId);
    if (!found) return;
    setInput(found.data);
    setActivePresetId(found.id);
  };

  const resetInputs = () => {
    setInput({
      productName: "Custom Item",
      unitCost: 0,
      fulfillmentCostPerUnit: 0,
      sellingPrice: 0,
      discountPercent: 0,
      monthlyFixedExpenses: 0,
      monthlySalesVolume: 0,
      scenarioAdjustments: {
        priceDeltaPct: 0,
        discountReductionPctPoints: 0,
        unitCostDeltaPct: 0,
        volumeDeltaPct: 0,
        fixedOpexDeltaPct: 0,
      },
      decisionGoal: "maximize_net_profit",
      decisionConstraints: DEFAULT_PROFIT_CONSTRAINTS,
    });
    setActivePresetId("empty");
  };

  const sidebarSections = [
    {
      id: "overview",
      label: "Overview",
      icon: <LayoutDashboard className="w-4 h-4" />,
      active: activeTab === "overview",
      onSelect: () => setActiveTab("overview"),
    },
    {
      id: "pricing",
      label: "Pricing Analysis",
      icon: <Tag className="w-4 h-4" />,
      active: activeTab === "pricing",
      onSelect: () => setActiveTab("pricing"),
    },
    {
      id: "breakeven",
      label: "Break-even",
      icon: <BarChart3 className="w-4 h-4" />,
      active: activeTab === "breakeven",
      onSelect: () => setActiveTab("breakeven"),
    },
    {
      id: "scenarios",
      label: "Scenarios",
      icon: <SlidersHorizontal className="w-4 h-4" />,
      active: activeTab === "scenarios",
      onSelect: () => setActiveTab("scenarios"),
    },
    {
      id: "recommendations",
      label: "Recommendations",
      icon: <Lightbulb className="w-4 h-4" />,
      active: activeTab === "recommendations",
      onSelect: () => setActiveTab("recommendations"),
    },
  ];

  const headerActions = (
    <div className="flex items-center gap-1.5">
      <label htmlFor="header-preset-select" className="sr-only">
        Select sample product
      </label>
      <select
        id="header-preset-select"
        value={activePresetId}
        onChange={(e) => {
          if (e.target.value === "empty") resetInputs();
          else loadPreset(e.target.value);
        }}
        className="h-8 rounded-lg border border-[#D1D5DB] bg-white px-2.5 text-xs font-medium text-[#111827] focus:outline-none focus:border-[#064E3B]"
      >
        {PROFIT_INTELLIGENCE_SAMPLES.map((p) => (
          <option key={p.id} value={p.id}>
            {p.label}
          </option>
        ))}
        <option value="custom">Custom Values</option>
        <option value="empty">Zero / Reset</option>
      </select>
    </div>
  );

  return (
    <WorkspaceShell
      activeProduct="profit-intelligence"
      breadcrumbLabel="Profit Intelligence AI"
      mode={mode}
      onModeChange={setMode}
      language={language}
      onLanguageChange={setLanguage}
      consentAccepted={consentAccepted}
      onConsentChange={setConsentAccepted}
      sections={sidebarSections}
      headerActions={headerActions}
    >
      <div className="space-y-6">
        {/* Top Title + Product Selector */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-[1.75rem] font-bold tracking-tight text-[#111827]">
              Profit &amp; Pricing Analysis
            </h1>
            <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">
              Analyze unit profitability, break-even targets, and ranked improvement scenarios for{" "}
              <strong className="text-[#111827] font-semibold">
                {input.productName}
              </strong>
              .
            </p>
          </div>

          <button
            type="button"
            onClick={resetInputs}
            className="inline-flex items-center gap-1.5 self-start md:self-auto px-3 py-1.5 rounded-lg border border-[#E5E7EB] bg-white text-xs font-medium text-[#475569] hover:text-[#111827] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>

        {/* 4 Aligned KPI Panels (Matching Lower-Right Reference: Selling Price, Unit Cost, Profit per Unit, Profit Margin) */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="rounded-xl bg-white border border-[#E5E7EB] p-5 shadow-2xs">
            <div className="flex items-center gap-2 text-xs text-[#64748B]">
              <span className="w-6 h-6 rounded-md bg-[#EDF5F1] text-[#064E3B] flex items-center justify-center">
                <Tag className="w-3.5 h-3.5" />
              </span>
              <span>Selling Price</span>
              <ContextualHelp
                term="Effective Selling Price"
                explanation="Net price collected per item after subtracting your average discount."
              />
            </div>
            <p className="mt-2.5 text-2xl font-bold text-[#111827] tabular-nums">
              {formatINR(baseline.effectiveSellingPrice, { decimals: 0 })}
            </p>
            <p className="mt-1 text-xs text-[#64748B] tabular-nums">
              List: {formatINR(input.sellingPrice)} · Disc: {formatPercent(input.discountPercent, 0)}
            </p>
          </div>

          <div className="rounded-xl bg-white border border-[#E5E7EB] p-5 shadow-2xs">
            <div className="flex items-center gap-2 text-xs text-[#64748B]">
              <span className="w-6 h-6 rounded-md bg-[#F1F5F9] text-[#475569] flex items-center justify-center">
                <Layers className="w-3.5 h-3.5" />
              </span>
              <span>Unit Cost</span>
            </div>
            <p className="mt-2.5 text-2xl font-bold text-[#111827] tabular-nums">
              {formatINR(baseline.totalVariableCostPerUnit, { decimals: 0 })}
            </p>
            <p className="mt-1 text-xs text-[#64748B] tabular-nums">
              Item: {formatINR(input.unitCost)} + Pack: {formatINR(input.fulfillmentCostPerUnit)}
            </p>
          </div>

          <div className="rounded-xl bg-white border border-[#E5E7EB] p-5 shadow-2xs">
            <div className="flex items-center gap-2 text-xs text-[#64748B]">
              <span className="w-6 h-6 rounded-md bg-[#EDF5F1] text-[#064E3B] flex items-center justify-center">
                <TrendingUp className="w-3.5 h-3.5" />
              </span>
              <span>Profit per Unit</span>
            </div>
            <p
              className={`mt-2.5 text-2xl font-bold tabular-nums ${
                baseline.unitContributionMargin <= 0
                  ? "text-[#B42318]"
                  : "text-[#111827]"
              }`}
            >
              {formatINR(baseline.unitContributionMargin, { decimals: 0 })}
            </p>
            <p className="mt-1 text-xs text-[#064E3B] tabular-nums">
              Monthly net: {formatINR(baseline.netOperatingProfit)}
            </p>
          </div>

          <div className="rounded-xl bg-white border border-[#E5E7EB] p-5 shadow-2xs">
            <div className="flex items-center gap-2 text-xs text-[#64748B]">
              <span className="w-6 h-6 rounded-md bg-[#EDF5F1] text-[#064E3B] flex items-center justify-center">
                <Percent className="w-3.5 h-3.5" />
              </span>
              <span>Profit Margin</span>
            </div>
            <p className="mt-2.5 text-2xl font-bold text-[#111827] tabular-nums">
              {formatPercent(baseline.contributionMarginRatioPct, 1)}
            </p>
            <p className="mt-1 text-xs text-[#64748B] tabular-nums">
              Net margin: {formatPercent(baseline.netProfitMarginPct, 1)}
            </p>
          </div>
        </div>

        {/* Middle 2-Column Reference Layout: Break-even Chart + Pricing Scenarios / Discount Table */}
        {(activeTab === "overview" ||
          activeTab === "pricing" ||
          activeTab === "breakeven") && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Break-even Analysis */}
            {(activeTab === "overview" || activeTab === "breakeven") && (
              <section
                className={`${
                  activeTab === "breakeven" ? "lg:col-span-12" : "lg:col-span-6"
                } rounded-xl bg-white border border-[#E5E7EB] p-5 sm:p-6 shadow-2xs flex flex-col justify-between space-y-4`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-[#111827]">
                      Break-even Analysis
                    </h2>
                    <p className="text-xs text-[#64748B]">
                      Monthly revenue vs. total fixed and variable costs
                    </p>
                  </div>
                  <span className="text-xs text-[#475569] tabular-nums">
                    Safety cushion:{" "}
                    <strong className="text-[#064E3B]">
                      {baseline.marginOfSafetyUnits !== null
                        ? `${formatNumber(Math.round(baseline.marginOfSafetyUnits))} units`
                        : "—"}
                    </strong>
                  </span>
                </div>

                <BreakEvenChart
                  effectiveSellingPrice={baseline.effectiveSellingPrice}
                  totalVariableCostPerUnit={baseline.totalVariableCostPerUnit}
                  monthlyFixedExpenses={input.monthlyFixedExpenses}
                  currentVolume={input.monthlySalesVolume}
                  breakEvenUnitsExact={baseline.breakEvenUnitsExact}
                  breakEvenUnitsRounded={baseline.breakEvenUnits}
                />
              </section>
            )}

            {/* Pricing Scenarios & Discount Analysis */}
            {(activeTab === "overview" || activeTab === "pricing") && (
              <section
                className={`${
                  activeTab === "pricing" ? "lg:col-span-12" : "lg:col-span-6"
                } rounded-xl bg-white border border-[#E5E7EB] p-5 sm:p-6 shadow-2xs space-y-4`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-[#111827]">
                    {matrixView === "pricing"
                      ? "Pricing Scenarios"
                      : "Discount Impact Analysis"}
                  </h2>
                  <div className="inline-flex rounded-lg bg-[#F6F8F7] border border-[#E5E7EB] p-0.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setMatrixView("pricing")}
                      className={`px-2.5 py-1 rounded font-medium cursor-pointer ${
                        matrixView === "pricing"
                          ? "bg-white text-[#111827] shadow-2xs"
                          : "text-[#64748B]"
                      }`}
                    >
                      Pricing
                    </button>
                    <button
                      type="button"
                      onClick={() => setMatrixView("discount")}
                      className={`px-2.5 py-1 rounded font-medium cursor-pointer ${
                        matrixView === "discount"
                          ? "bg-white text-[#111827] shadow-2xs"
                          : "text-[#64748B]"
                      }`}
                    >
                      Discounts
                    </button>
                  </div>
                </div>

                {matrixView === "pricing" ? (
                  <>
                    {/* Mobile Cards (< sm) */}
                    <div className="sm:hidden space-y-2 tabular-nums">
                      {pricingMatrix.map((row) => (
                        <div
                          key={row.priceDeltaPct}
                          className={`rounded-lg border p-3 text-xs ${
                            row.priceDeltaPct === 0
                              ? "bg-[#EDF5F1] border-[#C6DFD3]"
                              : "bg-[#F6F8F7] border-[#E5E7EB]"
                          }`}
                        >
                          <div className="flex justify-between font-semibold">
                            <span>
                              {row.priceDeltaPct === 0
                                ? "Current"
                                : row.priceDeltaPct > 0
                                  ? `+${row.priceDeltaPct}% Price`
                                  : `${row.priceDeltaPct}% Price`}
                            </span>
                            <span className="text-[#064E3B]">
                              {formatINR(row.unitContributionMargin, { decimals: 0 })}/u
                            </span>
                          </div>
                          <div className="flex justify-between text-[11px] text-[#64748B] mt-1">
                            <span>Net: {formatINR(row.effectivePriceAfterDiscount, { decimals: 0 })}</span>
                            <span>Margin: {formatPercent(row.contributionMarginRatioPct, 1)}</span>
                            <span>BE: {row.breakEvenUnits !== null ? `${formatNumber(row.breakEvenUnits)}u` : "—"}</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Desktop Table (sm+) */}
                    <div className="hidden sm:block overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs sm:text-[13px]">
                        <thead>
                          <tr className="border-b border-[#E5E7EB] text-[11px] font-semibold text-[#64748B]">
                            <th className="py-2 pr-2">Scenario</th>
                            <th className="py-2 px-2 text-right">Selling Price</th>
                            <th className="py-2 px-2 text-right">Profit/Unit</th>
                            <th className="py-2 px-2 text-right">Margin</th>
                            <th className="py-2 pl-2 text-right">Break-Even</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F1F5F9] tabular-nums">
                          {pricingMatrix.map((row) => {
                            const isCurrent = row.priceDeltaPct === 0;
                            return (
                              <tr
                                key={row.priceDeltaPct}
                                className={
                                  isCurrent
                                    ? "bg-[#EDF5F1] font-semibold text-[#064E3B]"
                                    : ""
                                }
                              >
                                <td className="py-2.5 pr-2">
                                  {isCurrent
                                    ? "Current"
                                    : row.priceDeltaPct > 0
                                      ? `+${row.priceDeltaPct}% Price`
                                      : `${row.priceDeltaPct}% Price`}
                                </td>
                                <td className="py-2.5 px-2 text-right">
                                  {formatINR(row.effectivePriceAfterDiscount, {
                                    decimals: 0,
                                  })}
                                </td>
                                <td className="py-2.5 px-2 text-right">
                                  {formatINR(row.unitContributionMargin, {
                                    decimals: 0,
                                  })}
                                </td>
                                <td className="py-2.5 px-2 text-right">
                                  {formatPercent(row.contributionMarginRatioPct, 1)}
                                </td>
                                <td className="py-2.5 pl-2 text-right">
                                  {row.breakEvenUnits !== null
                                    ? `${formatNumber(row.breakEvenUnits)} u`
                                    : "—"}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs sm:text-[13px]">
                      <thead>
                        <tr className="border-b border-[#E5E7EB] text-[11px] font-semibold text-[#64748B]">
                          <th className="py-2 pr-2">Discount</th>
                          <th className="py-2 px-2 text-right">Net Price</th>
                          <th className="py-2 px-2 text-right">Monthly Loss</th>
                          <th className="py-2 pl-2 text-right">Net Profit</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F1F5F9] tabular-nums">
                        {discountMatrix.map((row) => (
                          <tr
                            key={row.discountPercent}
                            className={
                              Math.abs(row.discountPercent - input.discountPercent) <
                              0.01
                                ? "bg-[#FFFBEB] font-semibold"
                                : ""
                            }
                          >
                            <td className="py-2.5 pr-2">{row.discountPercent}%</td>
                            <td className="py-2.5 px-2 text-right">
                              {formatINR(row.effectivePrice, { decimals: 0 })}
                            </td>
                            <td className="py-2.5 px-2 text-right text-[#92400E]">
                              {formatINR(row.discountLeakageMonthly)}
                            </td>
                            <td
                              className={`py-2.5 pl-2 text-right font-semibold ${
                                row.netProfitAtCurrentVolume < 0
                                  ? "text-[#B42318]"
                                  : "text-[#064E3B]"
                              }`}
                            >
                              {formatINR(row.netProfitAtCurrentVolume)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <p className="text-[11px] text-[#64748B]">
                  {dict.profitIntelligence.noDemandPredictionNote}
                </p>
              </section>
            )}
          </div>
        )}

        {/* Product Parameters & Scenario Controls (Side-by-side) */}
        {(activeTab === "overview" || activeTab === "scenarios") && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            {/* Inputs */}
            <section className="xl:col-span-5 rounded-xl bg-white border border-[#E5E7EB] p-5 sm:p-6 shadow-2xs space-y-4">
              <h2 className="text-base font-bold text-[#111827]">
                Product Inputs
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="pi-product-name"
                    className="block text-xs font-medium text-[#475569] mb-1"
                  >
                    {dict.profitIntelligence.simpleProductLabel}
                  </label>
                  <input
                    id="pi-product-name"
                    type="text"
                    maxLength={120}
                    value={input.productName}
                    onChange={(e) => updateField("productName", e.target.value)}
                    className="w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#064E3B]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="pi-unit-cost"
                    className="block text-xs font-medium text-[#475569] mb-1"
                  >
                    {dict.profitIntelligence.simpleUnitCostLabel}
                  </label>
                  <input
                    id="pi-unit-cost"
                    type="number"
                    min={0}
                    value={input.unitCost}
                    onChange={(e) =>
                      updateField("unitCost", sanitizeNumberInput(e.target.value))
                    }
                    className="w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-[#064E3B]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="pi-fulfillment-cost"
                    className="block text-xs font-medium text-[#475569] mb-1"
                  >
                    Packaging / Delivery / Unit (₹)
                  </label>
                  <input
                    id="pi-fulfillment-cost"
                    type="number"
                    min={0}
                    value={input.fulfillmentCostPerUnit}
                    onChange={(e) =>
                      updateField(
                        "fulfillmentCostPerUnit",
                        sanitizeNumberInput(e.target.value)
                      )
                    }
                    className="w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-[#064E3B]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="pi-selling-price"
                    className="block text-xs font-medium text-[#475569] mb-1"
                  >
                    {dict.profitIntelligence.simpleSellingPriceLabel}
                  </label>
                  <input
                    id="pi-selling-price"
                    type="number"
                    min={0}
                    value={input.sellingPrice}
                    onChange={(e) =>
                      updateField(
                        "sellingPrice",
                        sanitizeNumberInput(e.target.value)
                      )
                    }
                    className="w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-[#064E3B]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="pi-discount"
                    className="block text-xs font-medium text-[#475569] mb-1"
                  >
                    {dict.profitIntelligence.simpleDiscountLabel}
                  </label>
                  <input
                    id="pi-discount"
                    type="number"
                    min={0}
                    max={99}
                    step={0.5}
                    value={input.discountPercent}
                    onChange={(e) =>
                      updateField(
                        "discountPercent",
                        sanitizeNumberInput(e.target.value, 0, 99)
                      )
                    }
                    className="w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-[#064E3B]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="pi-fixed-opex"
                    className="block text-xs font-medium text-[#475569] mb-1"
                  >
                    {dict.profitIntelligence.simpleFixedBillsLabel}
                  </label>
                  <input
                    id="pi-fixed-opex"
                    type="number"
                    min={0}
                    value={input.monthlyFixedExpenses}
                    onChange={(e) =>
                      updateField(
                        "monthlyFixedExpenses",
                        sanitizeNumberInput(e.target.value)
                      )
                    }
                    className="w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-[#064E3B]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="pi-volume"
                    className="block text-xs font-medium text-[#475569] mb-1"
                  >
                    {dict.profitIntelligence.simpleMonthlyUnitsLabel}
                  </label>
                  <input
                    id="pi-volume"
                    type="number"
                    min={0}
                    value={input.monthlySalesVolume}
                    onChange={(e) =>
                      updateField(
                        "monthlySalesVolume",
                        sanitizeNumberInput(e.target.value)
                      )
                    }
                    className="w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-[#064E3B]"
                  />
                </div>
              </div>
            </section>

            {/* Scenario Sliders + Side-by-Side Comparison */}
            <section className="xl:col-span-7 rounded-xl bg-white border border-[#E5E7EB] p-5 sm:p-6 shadow-2xs space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-[#111827]">
                    Current vs. Proposed Scenario
                  </h2>
                  <p className="text-xs text-[#64748B]">
                    Adjust sliders for immediate side-by-side financial comparison
                  </p>
                </div>
                <span
                  className={`text-sm font-bold tabular-nums ${
                    scenarioComparison.deltas.netProfitDelta >= 0
                      ? "text-[#064E3B]"
                      : "text-[#B42318]"
                  }`}
                >
                  {scenarioComparison.deltas.netProfitDelta >= 0 ? "+" : ""}
                  {formatINR(scenarioComparison.deltas.netProfitDelta)} / mo
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    key: "priceDeltaPct" as const,
                    label: "Price change",
                    min: -25,
                    max: 40,
                    unit: "%",
                  },
                  {
                    key: "discountReductionPctPoints" as const,
                    label: "Discount cut",
                    min: -10,
                    max: 25,
                    unit: " pts",
                  },
                  {
                    key: "unitCostDeltaPct" as const,
                    label: "Unit cost change",
                    min: -30,
                    max: 30,
                    unit: "%",
                  },
                  {
                    key: "volumeDeltaPct" as const,
                    label: "Assumed volume",
                    min: -40,
                    max: 100,
                    unit: "%",
                  },
                  {
                    key: "fixedOpexDeltaPct" as const,
                    label: "Fixed bills change",
                    min: -30,
                    max: 40,
                    unit: "%",
                  },
                ].map((lever) => {
                  const val = input.scenarioAdjustments[lever.key];
                  return (
                    <div
                      key={lever.key}
                      className="rounded-lg border border-[#E5E7EB] bg-[#F6F8F7] px-3 py-2"
                    >
                      <div className="flex justify-between text-xs mb-1">
                        <label
                          htmlFor={`lever-${lever.key}`}
                          className="font-medium text-[#111827]"
                        >
                          {lever.label}
                        </label>
                        <span className="font-semibold text-[#064E3B] tabular-nums">
                          {val > 0 ? `+${val}${lever.unit}` : `${val}${lever.unit}`}
                        </span>
                      </div>
                      <input
                        id={`lever-${lever.key}`}
                        type="range"
                        min={lever.min}
                        max={lever.max}
                        step={1}
                        value={val}
                        onChange={(e) =>
                          updateScenario(lever.key, Number(e.target.value))
                        }
                        className="w-full accent-[#064E3B] cursor-pointer"
                      />
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs tabular-nums">
                <div className="rounded-lg border border-[#E5E7EB] p-3">
                  <span className="text-[#64748B] block">Current Profit / Mo</span>
                  <span className="mt-1 text-lg font-bold text-[#111827] block">
                    {formatINR(scenarioComparison.baseline.netOperatingProfit)}
                  </span>
                  <span className="text-[#64748B]">
                    Margin: {formatPercent(scenarioComparison.baseline.netProfitMarginPct)}
                  </span>
                </div>
                <div className="rounded-lg border border-[#C6DFD3] bg-[#EDF5F1] p-3">
                  <span className="text-[#064E3B] block font-medium">
                    Proposed Profit / Mo
                  </span>
                  <span className="mt-1 text-lg font-bold text-[#064E3B] block">
                    {formatINR(scenarioComparison.simulated.netOperatingProfit)}
                  </span>
                  <span className="text-[#064E3B]">
                    Margin: {formatPercent(scenarioComparison.simulated.netProfitMarginPct)}
                  </span>
                </div>
                <div className="rounded-lg border border-[#E5E7EB] p-3">
                  <span className="text-[#64748B] block">12-Month Impact</span>
                  <span className="mt-1 text-lg font-bold text-[#111827] block">
                    {formatINR(scenarioComparison.deltas.annualizedProfitDelta)}
                  </span>
                  <span className="text-[#64748B]">
                    BE shift:{" "}
                    {scenarioComparison.deltas.breakEvenUnitsDelta !== null
                      ? `${scenarioComparison.deltas.breakEvenUnitsDelta > 0 ? "+" : ""}${scenarioComparison.deltas.breakEvenUnitsDelta} u`
                      : "—"}
                  </span>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* Ranked Recommendations Section OR Bottom Recommendation Strip */}
        {activeTab === "recommendations" ? (
          <section className="rounded-xl bg-white border border-[#E5E7EB] p-5 sm:p-6 shadow-2xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E5E7EB]">
              <div>
                <h2 className="text-base font-bold text-[#111827]">
                  {dict.profitIntelligence.rankedScenariosHeading}
                </h2>
                <p className="text-xs text-[#64748B]">
                  Ranked feasible scenarios based on your priority goal and constraints
                </p>
              </div>
              <select
                aria-label="Priority Goal"
                value={decisionGoal}
                onChange={(e) =>
                  updateField(
                    "decisionGoal",
                    e.target.value as ProfitDecisionGoal
                  )
                }
                className="rounded-lg border border-[#D1D5DB] bg-white px-3 py-1.5 text-xs font-medium text-[#111827]"
              >
                {GOAL_OPTIONS.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.label}
                  </option>
                ))}
              </select>
            </div>

            {mode === "advanced" && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-lg bg-[#F6F8F7] border border-[#E5E7EB] p-3.5 text-xs">
                <div>
                  <label htmlFor="con-price" className="block text-[#475569] mb-1">
                    Max Price Rise (%)
                  </label>
                  <input
                    id="con-price"
                    type="number"
                    min={0}
                    max={50}
                    value={constraints.maxPriceIncreasePct}
                    onChange={(e) =>
                      updateConstraint(
                        "maxPriceIncreasePct",
                        sanitizeNumberInput(e.target.value, 0, 50)
                      )
                    }
                    className="w-full rounded border border-[#D1D5DB] bg-white px-2 py-1 tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="con-disc" className="block text-[#475569] mb-1">
                    Max Discount Cut (pts)
                  </label>
                  <input
                    id="con-disc"
                    type="number"
                    min={0}
                    max={99}
                    value={constraints.maxDiscountReductionPts}
                    onChange={(e) =>
                      updateConstraint(
                        "maxDiscountReductionPts",
                        sanitizeNumberInput(e.target.value, 0, 99)
                      )
                    }
                    className="w-full rounded border border-[#D1D5DB] bg-white px-2 py-1 tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="con-cost" className="block text-[#475569] mb-1">
                    Max Unit Cost Cut (%)
                  </label>
                  <input
                    id="con-cost"
                    type="number"
                    min={0}
                    max={50}
                    value={constraints.maxUnitCostReductionPct}
                    onChange={(e) =>
                      updateConstraint(
                        "maxUnitCostReductionPct",
                        sanitizeNumberInput(e.target.value, 0, 50)
                      )
                    }
                    className="w-full rounded border border-[#D1D5DB] bg-white px-2 py-1 tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="con-opex" className="block text-[#475569] mb-1">
                    Max Fixed Bill Cut (%)
                  </label>
                  <input
                    id="con-opex"
                    type="number"
                    min={0}
                    max={50}
                    value={constraints.maxFixedOpexReductionPct}
                    onChange={(e) =>
                      updateConstraint(
                        "maxFixedOpexReductionPct",
                        sanitizeNumberInput(e.target.value, 0, 50)
                      )
                    }
                    className="w-full rounded border border-[#D1D5DB] bg-white px-2 py-1 tabular-nums"
                  />
                </div>
              </div>
            )}

            <div className="divide-y divide-[#F1F5F9]">
              {decisionSupport.rankedScenarios.map((sc) => (
                <div key={sc.id} className="py-4 first:pt-0 last:pb-0 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center ${
                          sc.rank === 1
                            ? "bg-[#064E3B] text-white"
                            : "bg-[#F1F5F9] text-[#111827]"
                        }`}
                      >
                        {sc.rank}
                      </span>
                      <h3 className="text-sm font-semibold text-[#111827]">
                        {sc.title}
                      </h3>
                    </div>
                    <span className="text-sm font-bold text-[#064E3B] tabular-nums">
                      {sc.monthlyProfitDelta >= 0 ? "+" : ""}
                      {formatINR(sc.monthlyProfitDelta)}/mo
                    </span>
                  </div>
                  <div className="pl-8 flex flex-wrap gap-x-5 gap-y-1 text-xs text-[#64748B] tabular-nums">
                    <span>Annualized: {formatINR(sc.annualizedProfitDelta)}</span>
                    {sc.requiredVolumeRetentionPct !== null && (
                      <span>
                        Min volume needed: {sc.requiredVolumeRetentionPct.toFixed(0)}%
                      </span>
                    )}
                  </div>
                  <div className="pl-8">
                    <ExpandableDisclosure
                      label="Evidence, assumptions & limitations"
                      defaultOpen={mode === "advanced"}
                    >
                      <p>
                        <strong className="text-[#111827]">Evidence:</strong>{" "}
                        {sc.supportingEvidence.join(" ")}
                      </p>
                      <p>
                        <strong className="text-[#111827]">Assumptions:</strong>{" "}
                        {sc.assumptions.join(" ")}
                      </p>
                      <p>
                        <strong className="text-[#111827]">Limitations:</strong>{" "}
                        {sc.limitations.join(" ")}
                      </p>
                    </ExpandableDisclosure>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : (
          /* Bottom Evidence-Based Recommendation Strip (Matching Screen 03 Reference) */
          topScenario && (
            <div className="rounded-xl bg-[#FDF9EE] border border-[#EDE2C2] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-[#F5EAD0] text-[#92400E] flex items-center justify-center shrink-0">
                  <Lightbulb className="w-4.5 h-4.5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#111827]">
                    Top Evidence-Based Opportunity
                  </p>
                  <p className="text-xs sm:text-[13px] text-[#475569] mt-0.5">
                    <strong>{topScenario.title}</strong> adds{" "}
                    <strong className="text-[#064E3B] tabular-nums">
                      {formatINR(topScenario.monthlyProfitDelta)}/mo
                    </strong>{" "}
                    at current unit volume (requires{" "}
                    {topScenario.requiredVolumeRetentionPct !== null
                      ? `${topScenario.requiredVolumeRetentionPct.toFixed(0)}%`
                      : "constant"}{" "}
                    volume retention).
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveTab("recommendations")}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#064E3B] hover:bg-[#083B2E] text-white text-xs font-semibold shrink-0 cursor-pointer"
              >
                <span>Explore Scenarios</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )
        )}

        {/* Concise Preview Disclosure */}
        <footer className="rounded-lg border border-[#E5E7EB] bg-white px-4 py-3 text-xs text-[#64748B]">
          <strong className="text-[#111827]">Preview disclosure:</strong>{" "}
          Calculations use exact deterministic financial math in your browser. Scenarios reflect arithmetic at your chosen volumes and do not predict customer demand ({forecastingReadiness.minimumMonthsRequired}+ months of sales history required for demand forecasting).
        </footer>
      </div>
    </WorkspaceShell>
  );
}
