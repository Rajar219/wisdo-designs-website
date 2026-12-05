"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Calculator,
  Layers,
  Percent,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Tag,
  Target,
  TrendingUp,
} from "lucide-react";
import {
  evaluateProfitIntelligence,
  type ProfitIntelligenceInput,
} from "../../lib/ai-tools/intelligence/profit-intelligence-engine";
import { DEFAULT_PROFIT_CONSTRAINTS } from "../../lib/ai-tools/intelligence/engine/scenario-ranking-engine";
import {
  DEFAULT_PROFIT_INPUT,
  PROFIT_INTELLIGENCE_SAMPLES,
} from "../../lib/ai-tools/samples";
import type { AIToolsLanguage } from "../../lib/ai-tools/i18n";
import { formatINR, formatNumber, formatPercent } from "../../lib/ai-tools/format";
import {
  WorkspaceShell,
  type WorkspaceComplexityMode,
} from "../components/WorkspaceShell";

const BreakEvenChart = dynamic(
  () => import("./BreakEvenChart").then((m) => m.BreakEvenChart),
  {
    ssr: false,
    loading: () => (
      <div className="h-56 rounded-xl bg-[#F8F6F0] animate-pulse" />
    ),
  }
);

type ProfitTaskId =
  | "calculate-profit"
  | "right-price"
  | "check-discount"
  | "break-even"
  | "compare-scenarios";

type ProfitStage = "welcome" | "inputs" | "results";

const PROFIT_TASKS: {
  id: ProfitTaskId;
  title: string;
  description: string;
  cta: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: "calculate-profit",
    title: "Calculate My Profit",
    description:
      "See exactly how many rupees you keep on each sale and at the end of the month.",
    cta: "Calculate Profit",
    icon: Calculator,
  },
  {
    id: "right-price",
    title: "Find the Right Selling Price",
    description:
      "Compare +5%, +10%, and -5% prices to see margin protection and needed unit sales.",
    cta: "Check Selling Prices",
    icon: Tag,
  },
  {
    id: "check-discount",
    title: "Check a Discount Offer",
    description:
      "Test a 5% to 25% customer discount before offering it so profit stays safe.",
    cta: "Test Discount",
    icon: Percent,
  },
  {
    id: "break-even",
    title: "Find My Break-Even Point",
    description:
      "Know the exact monthly sales needed to pay shop rent, electricity, and salaries.",
    cta: "Find Break-Even",
    icon: Target,
  },
  {
    id: "compare-scenarios",
    title: "Compare Pricing Scenarios",
    description:
      "Test price tweaks, smaller discounts, or lower unit costs side by side.",
    cta: "Compare Options",
    icon: SlidersHorizontal,
  },
];

function cleanNum(raw: string, max = 1_000_000_000): number {
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(max, n);
}

const BLANK_CUSTOM_INPUT: ProfitIntelligenceInput = {
  productName: "",
  unitCost: 0,
  fulfillmentCostPerUnit: 0,
  sellingPrice: 0,
  discountPercent: 0,
  monthlyFixedExpenses: 0,
  monthlySalesVolume: 100,
  scenarioAdjustments: {
    priceDeltaPct: 5,
    discountReductionPctPoints: 5,
    unitCostDeltaPct: 0,
    volumeDeltaPct: 0,
    fixedOpexDeltaPct: 0,
  },
  decisionGoal: "maximize_net_profit",
  decisionConstraints: DEFAULT_PROFIT_CONSTRAINTS,
};

export function ProfitIntelligenceDashboard() {
  const [stage, setStage] = useState<ProfitStage>("welcome");
  const [selectedTask, setSelectedTask] =
    useState<ProfitTaskId>("calculate-profit");
  const [mode, setMode] = useState<WorkspaceComplexityMode>("simple");
  const [language, setLanguage] = useState<AIToolsLanguage>("en");
  const [input, setInput] = useState<ProfitIntelligenceInput>(
    DEFAULT_PROFIT_INPUT
  );
  const [sampleBanner, setSampleBanner] = useState<string | null>(null);
  const [consentAccepted, setConsentAccepted] = useState<boolean>(true);
  const [inputError, setInputError] = useState<string | null>(null);

  const result = useMemo(() => evaluateProfitIntelligence(input), [input]);
  const { baseline, pricingMatrix, discountMatrix, scenarioComparison } =
    result;

  const chooseTask = (taskId: ProfitTaskId) => {
    setSelectedTask(taskId);
    setInput(BLANK_CUSTOM_INPUT);
    setSampleBanner(null);
    setInputError(null);
    setStage("inputs");
  };

  const loadSamplePreset = (presetId: string) => {
    const preset =
      PROFIT_INTELLIGENCE_SAMPLES.find((s) => s.id === presetId) ??
      PROFIT_INTELLIGENCE_SAMPLES[0];
    setInput(preset.data);
    setSelectedTask("compare-scenarios");
    setSampleBanner(`${preset.label} (Illustrative Sample Data)`);
    setInputError(null);
    setStage("results");
  };

  const updateField = <K extends keyof ProfitIntelligenceInput>(
    key: K,
    value: ProfitIntelligenceInput[K]
  ) => {
    setSampleBanner(null);
    setInputError(null);
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const submitTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.sellingPrice <= 0) {
      setInputError("Please enter a selling price above ₹0.");
      return;
    }
    setInputError(null);
    setStage("results");
  };

  const activeTaskMeta =
    PROFIT_TASKS.find((t) => t.id === selectedTask) ?? PROFIT_TASKS[0];

  const analysisNavSections =
    stage === "results"
      ? [
          {
            id: "pi-answer-hero",
            label: "Key Answer",
            icon: <TrendingUp className="w-4 h-4" />,
            active: true,
          },
          {
            id: "pi-details-grid",
            label: "Numbers & Breakdown",
            icon: <BarChart3 className="w-4 h-4" />,
          },
          {
            id: "pi-breakeven-block",
            label: "Break-Even Visual",
            icon: <Layers className="w-4 h-4" />,
          },
        ]
      : [];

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
      sections={analysisNavSections}
      hasAnalysis={stage === "results"}
      headerActions={
        <button
          type="button"
          onClick={() => {
            setSampleBanner(null);
            setStage("welcome");
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0B4437] hover:bg-[#062D24] text-white text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 text-[#E5C991]" />
          <span>New Task</span>
        </button>
      }
    >
      {/* ===== 1. TASK-SELECTION WELCOME SCREEN ===== */}
      {stage === "welcome" && (
        <div className="max-w-5xl mx-auto py-4 sm:py-6 space-y-8">
          <div className="rounded-3xl bg-gradient-to-br from-[#062D24] to-[#0B4437] text-white p-7 sm:p-10 border border-[#195B4A] shadow-xl">
            <span className="inline-block text-[11px] font-bold tracking-[0.18em] uppercase text-[#E5C991]">
              PROFIT INTELLIGENCE AI
            </span>
            <h1 className="font-editorial text-2xl sm:text-4xl font-bold text-white mt-1.5">
              What do you want to check today?
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-[#D5E6DF] max-w-2xl">
              Choose one simple question below—we will only ask for the figures needed to give you a clear ₹ answer.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {PROFIT_TASKS.map((task) => {
              const Icon = task.icon;
              return (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => chooseTask(task.id)}
                  className="rounded-2xl bg-white border border-[#DED8CA] hover:border-[#0B4437] hover:shadow-md p-6 text-left flex flex-col justify-between transition-all cursor-pointer group"
                >
                  <div>
                    <span className="w-11 h-11 rounded-xl bg-[#F8F6F0] border border-[#E5C991] text-[#0B4437] flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </span>
                    <h2 className="mt-4 text-base font-bold text-[#0F172A] group-hover:text-[#0B4437]">
                      {task.title}
                    </h2>
                    <p className="mt-1.5 text-xs text-[#475569] leading-relaxed">
                      {task.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-3 border-t border-[#ECE7DC] flex items-center justify-between text-xs font-bold text-[#0B4437]">
                    <span>{task.cta}</span>
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Sample Product Quick Presets */}
          <div className="rounded-2xl bg-white border border-[#DED8CA] p-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-[#0F172A]">
                Want to explore with sample store figures first?
              </p>
              <p className="text-[11px] text-[#64748B]">
                Pre-filled presets remain clearly labelled as illustrative sample data.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {PROFIT_INTELLIGENCE_SAMPLES.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => loadSamplePreset(preset.id)}
                  className="px-3.5 py-2 rounded-xl bg-[#F8F6F0] hover:bg-[#EAF3EF] border border-[#DED8CA] text-xs font-semibold text-[#0B4437] cursor-pointer"
                >
                  Sample: {preset.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ===== 2. TASK-SPECIFIC FOCUSED INPUT SCREEN ===== */}
      {stage === "inputs" && (
        <form
          onSubmit={submitTask}
          className="max-w-3xl mx-auto rounded-2xl bg-white border border-[#DED8CA] p-6 sm:p-8 space-y-6"
        >
          <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#ECE7DC]">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#16866B]">
                Guided Profit Check
              </p>
              <h1 className="font-editorial text-2xl font-bold text-[#0F172A] mt-0.5">
                {activeTaskMeta.title}
              </h1>
              <p className="text-xs text-[#64748B] mt-1">
                {activeTaskMeta.description}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setStage("welcome")}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#64748B] hover:text-[#0B4437] shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Change Task</span>
            </button>
          </div>

          {inputError && (
            <div
              role="alert"
              className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs text-amber-900"
            >
              {inputError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="pi-item-name"
                className="block text-xs font-bold text-[#0F172A] mb-1.5"
              >
                Product or Service Name (Optional)
              </label>
              <input
                id="pi-item-name"
                type="text"
                placeholder="e.g. Cotton Kurta Set or Cake Box"
                value={input.productName}
                onChange={(e) => updateField("productName", e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="pi-sell-price"
                className="block text-xs font-bold text-[#0F172A] mb-1.5"
              >
                What price do you sell it at? (₹) *
              </label>
              <input
                id="pi-sell-price"
                type="number"
                min={0}
                required
                placeholder="e.g. 950"
                value={input.sellingPrice || ""}
                onChange={(e) =>
                  updateField("sellingPrice", cleanNum(e.target.value))
                }
                className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="pi-unit-cost"
                className="block text-xs font-bold text-[#0F172A] mb-1.5"
              >
                What does 1 unit cost you to make/buy? (₹)
              </label>
              <input
                id="pi-unit-cost"
                type="number"
                min={0}
                placeholder="e.g. 450"
                value={input.unitCost || ""}
                onChange={(e) =>
                  updateField("unitCost", cleanNum(e.target.value))
                }
                className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="pi-volume"
                className="block text-xs font-bold text-[#0F172A] mb-1.5"
              >
                Roughly how many units do you sell per month?
              </label>
              <input
                id="pi-volume"
                type="number"
                min={0}
                placeholder="e.g. 300"
                value={input.monthlySalesVolume || ""}
                onChange={(e) =>
                  updateField("monthlySalesVolume", cleanNum(e.target.value))
                }
                className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] text-sm"
              />
            </div>

            {(selectedTask === "check-discount" ||
              selectedTask === "calculate-profit" ||
              selectedTask === "compare-scenarios" ||
              mode === "advanced") && (
              <div>
                <label
                  htmlFor="pi-discount"
                  className="block text-xs font-bold text-[#0F172A] mb-1.5"
                >
                  {selectedTask === "check-discount"
                    ? "What discount % are you thinking of offering?"
                    : "Average customer discount % (if any)"}
                </label>
                <input
                  id="pi-discount"
                  type="number"
                  min={0}
                  max={90}
                  placeholder="e.g. 10"
                  value={input.discountPercent || ""}
                  onChange={(e) =>
                    updateField("discountPercent", cleanNum(e.target.value, 90))
                  }
                  className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] text-sm"
                />
              </div>
            )}

            {(selectedTask === "break-even" ||
              selectedTask === "calculate-profit" ||
              selectedTask === "compare-scenarios" ||
              mode === "advanced") && (
              <div>
                <label
                  htmlFor="pi-fixed-opex"
                  className="block text-xs font-bold text-[#0F172A] mb-1.5"
                >
                  Monthly fixed bills (rent, salaries, power in ₹)
                </label>
                <input
                  id="pi-fixed-opex"
                  type="number"
                  min={0}
                  placeholder="e.g. 120000"
                  value={input.monthlyFixedExpenses || ""}
                  onChange={(e) =>
                    updateField("monthlyFixedExpenses", cleanNum(e.target.value))
                  }
                  className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] text-sm"
                />
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-[#ECE7DC] flex items-center justify-between gap-3">
            <span className="text-xs text-[#64748B]">
              All math runs locally in ₹ inside your browser.
            </span>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0B4437] hover:bg-[#062D24] text-white text-sm font-bold cursor-pointer"
            >
              <span>See Results</span>
              <ArrowRight className="w-4 h-4 text-[#E5C991]" />
            </button>
          </div>
        </form>
      )}

      {/* ===== 3. ACTIONABLE VISUAL RESULTS ===== */}
      {stage === "results" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-[#EAF3EF] border border-[#C6DDD4] text-[11px] font-semibold text-[#0B4437]">
                  {activeTaskMeta.title}
                </span>
                {sampleBanner && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#F8F6F0] border border-[#E5C991] text-[11px] font-semibold text-[#8A6914]">
                    {sampleBanner}
                  </span>
                )}
              </div>
              <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-[#0F172A] mt-1.5">
                {input.productName || "Your Product Profit Breakdown"}
              </h1>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setStage("inputs")}
                className="px-3.5 py-2 rounded-lg border border-[#DED8CA] bg-white hover:bg-[#F8F6F0] text-xs font-semibold text-[#0F172A] cursor-pointer"
              >
                Edit Figures
              </button>
              <button
                type="button"
                onClick={() => setStage("welcome")}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#DED8CA] bg-white text-xs font-semibold text-[#0B4437] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>All Tasks</span>
              </button>
            </div>
          </div>

          {/* Primary KPI Answer Banner */}
          <section
            id="pi-answer-hero"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
          >
            <div className="rounded-2xl bg-gradient-to-br from-[#062D24] to-[#0B4437] text-white p-5">
              <p className="text-xs text-[#C6DDD4]">Profit Per Unit Sold</p>
              <p className="text-2xl font-extrabold text-[#E5C991] mt-1.5 tabular-nums">
                {formatINR(baseline.unitContributionMargin)}
              </p>
              <p className="text-[11px] text-[#D5E6DF] mt-1">
                Effective price {formatINR(baseline.effectiveSellingPrice)} − Cost{" "}
                {formatINR(baseline.totalVariableCostPerUnit)}
              </p>
            </div>

            <div className="rounded-2xl bg-white border border-[#DED8CA] p-5">
              <p className="text-xs text-[#64748B]">Monthly Net Profit</p>
              <p
                className={`text-2xl font-extrabold mt-1.5 tabular-nums ${
                  baseline.netOperatingProfit >= 0
                    ? "text-[#0B4437]"
                    : "text-red-700"
                }`}
              >
                {formatINR(baseline.netOperatingProfit)}
              </p>
              <p className="text-[11px] text-[#64748B] mt-1">
                After {formatINR(input.monthlyFixedExpenses)} monthly fixed costs
              </p>
            </div>

            <div className="rounded-2xl bg-white border border-[#DED8CA] p-5">
              <p className="text-xs text-[#64748B]">Net Profit Margin</p>
              <p className="text-2xl font-extrabold text-[#0F172A] mt-1.5 tabular-nums">
                {formatPercent(baseline.netProfitMarginPct)}
              </p>
              <p className="text-[11px] text-[#64748B] mt-1">
                Discount leakage: {formatINR(baseline.discountLeakageMonthly)}/mo
              </p>
            </div>

            <div className="rounded-2xl bg-white border border-[#DED8CA] p-5">
              <p className="text-xs text-[#64748B]">Monthly Break-Even Point</p>
              <p className="text-2xl font-extrabold text-[#0F172A] mt-1.5 tabular-nums">
                {baseline.breakEvenUnits !== null
                  ? `${formatNumber(baseline.breakEvenUnits)} units`
                  : "Unreachable"}
              </p>
              <p className="text-[11px] text-[#64748B] mt-1">
                Minimum monthly sales needed to cover expenses
              </p>
            </div>
          </section>

          {/* Chart & Comparison Table */}
          <div
            id="pi-details-grid"
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
          >
            <div
              id="pi-breakeven-block"
              className="lg:col-span-6 rounded-2xl bg-white border border-[#DED8CA] p-6 space-y-4"
            >
              <h2 className="text-base font-bold text-[#0F172A]">
                Break-Even Sales vs Costs
              </h2>
              <BreakEvenChart
                effectiveSellingPrice={baseline.effectiveSellingPrice}
                totalVariableCostPerUnit={baseline.totalVariableCostPerUnit}
                monthlyFixedExpenses={input.monthlyFixedExpenses}
                currentVolume={input.monthlySalesVolume}
                breakEvenUnitsExact={baseline.breakEvenUnitsExact}
                breakEvenUnitsRounded={baseline.breakEvenUnits}
              />
            </div>

            <div className="lg:col-span-6 rounded-2xl bg-white border border-[#DED8CA] p-6 space-y-4">
              <h2 className="text-base font-bold text-[#0F172A]">
                {selectedTask === "check-discount"
                  ? "Discount Offer Comparison"
                  : "Pricing Alternatives Comparison"}
              </h2>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[#ECE7DC] text-[#64748B]">
                      <th className="py-2 pr-3 font-semibold">
                        {selectedTask === "check-discount" ? "Discount" : "Price Change"}
                      </th>
                      <th className="py-2 pr-3 font-semibold">Final Price</th>
                      <th className="py-2 pr-3 font-semibold">Profit / Unit</th>
                      <th className="py-2 font-semibold text-right">Monthly Profit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1EFEA]">
                    {selectedTask === "check-discount"
                      ? discountMatrix.map((row) => (
                          <tr key={row.discountPercent}>
                            <td className="py-2.5 pr-3 font-semibold text-[#0F172A]">
                              {row.discountPercent}% off
                            </td>
                            <td className="py-2.5 pr-3">
                              {formatINR(row.effectivePrice)}
                            </td>
                            <td className="py-2.5 pr-3">
                              {formatINR(row.unitContributionMargin)}
                            </td>
                            <td className="py-2.5 font-bold text-right text-[#0B4437]">
                              {formatINR(row.netProfitAtCurrentVolume)}
                            </td>
                          </tr>
                        ))
                      : pricingMatrix.map((row) => (
                          <tr
                            key={row.priceDeltaPct}
                            className={
                              row.priceDeltaPct === 0 ? "bg-[#EAF3EF]/60" : ""
                            }
                          >
                            <td className="py-2.5 pr-3 font-semibold text-[#0F172A]">
                              {row.priceDeltaPct === 0
                                ? "Current Price"
                                : `${row.priceDeltaPct > 0 ? "+" : ""}${row.priceDeltaPct}%`}
                            </td>
                            <td className="py-2.5 pr-3">
                              {formatINR(row.effectivePriceAfterDiscount)}
                            </td>
                            <td className="py-2.5 pr-3">
                              {formatINR(row.unitContributionMargin)}
                            </td>
                            <td className="py-2.5 font-bold text-right text-[#0B4437]">
                              {formatINR(row.netProfitAtCurrentVolume)}
                            </td>
                          </tr>
                        ))}
                  </tbody>
                </table>
              </div>

              <p className="text-[11px] text-[#64748B]">
                Exact arithmetic assuming monthly sales volume remains steady—customer demand changes are not fabricated without historical sales logs.
              </p>
            </div>
          </div>

          {/* Interactive Scenario Comparison */}
          <div className="rounded-2xl bg-white border border-[#DED8CA] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[#0F172A]">
                  What-If Improvement Simulator
                </h2>
                <p className="text-xs text-[#64748B]">
                  Adjust selling price or trim discount to preview potential monthly net profit difference
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#EAF3EF] text-[#0B4437] text-xs font-bold tabular-nums">
                Delta: {scenarioComparison.deltas.netProfitDelta >= 0 ? "+" : ""}
                {formatINR(scenarioComparison.deltas.netProfitDelta)}/mo
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
              <label>
                <div className="flex justify-between font-semibold text-[#0F172A] mb-1.5">
                  <span>Adjust Selling Price</span>
                  <span>
                    {input.scenarioAdjustments.priceDeltaPct > 0 ? "+" : ""}
                    {input.scenarioAdjustments.priceDeltaPct}%
                  </span>
                </div>
                <input
                  type="range"
                  min={-15}
                  max={25}
                  value={input.scenarioAdjustments.priceDeltaPct}
                  onChange={(e) =>
                    setInput((prev) => ({
                      ...prev,
                      scenarioAdjustments: {
                        ...prev.scenarioAdjustments,
                        priceDeltaPct: Number(e.target.value),
                      },
                    }))
                  }
                  className="w-full accent-[#0B4437]"
                />
              </label>

              <label>
                <div className="flex justify-between font-semibold text-[#0F172A] mb-1.5">
                  <span>Trim Customer Discount By</span>
                  <span>
                    {input.scenarioAdjustments.discountReductionPctPoints} pts
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={20}
                  value={input.scenarioAdjustments.discountReductionPctPoints}
                  onChange={(e) =>
                    setInput((prev) => ({
                      ...prev,
                      scenarioAdjustments: {
                        ...prev.scenarioAdjustments,
                        discountReductionPctPoints: Number(e.target.value),
                      },
                    }))
                  }
                  className="w-full accent-[#0B4437]"
                />
              </label>
            </div>
          </div>

          <p className="text-[11px] text-[#64748B] px-1">
            Advisory Disclaimer: Pricing and break-even scenarios are mathematical sensitivity models based on your entered unit costs and assumptions, not guaranteed financial or tax advice.{" "}
            <Link href="/ai-disclaimer" className="font-semibold text-[#0B4437] underline">
              AI &amp; Financial Disclaimer
            </Link>{" "}
            ·{" "}
            <Link href="/data-privacy" className="font-semibold text-[#0B4437] underline">
              Data Privacy
            </Link>
          </p>
        </div>
      )}
    </WorkspaceShell>
  );
}
