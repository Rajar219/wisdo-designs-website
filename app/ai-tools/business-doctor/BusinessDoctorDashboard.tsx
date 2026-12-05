"use client";

import React, { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Building2,
  Check,
  CheckCircle2,
  ClipboardList,
  FileText,
  LayoutDashboard,
  Lightbulb,
  Plus,
  RotateCcw,
  Wallet,
} from "lucide-react";
import {
  BUSINESS_CATEGORIES,
  CHALLENGE_PRESETS,
  GOAL_PRESETS,
  computeBusinessDoctorBaseline,
  createBusinessDoctorAdapter,
  type BusinessDoctorInput,
  type BusinessDoctorDemonstrationTemplate,
  type BusinessDoctorDeterministicBaseline,
} from "../../lib/ai-tools/intelligence/business-doctor-engine";
import type { IntelligenceResponse } from "../../lib/ai-tools/intelligence/types";
import {
  BUSINESS_DOCTOR_SAMPLES,
  EMPTY_BUSINESS_DOCTOR_INPUT,
} from "../../lib/ai-tools/samples";
import { AI_TOOLS_I18N, type AIToolsLanguage } from "../../lib/ai-tools/i18n";
import { formatINR, formatNumber, formatPercent } from "../../lib/ai-tools/format";
import {
  WorkspaceShell,
  type WorkspaceComplexityMode,
} from "../components/WorkspaceShell";
import { ContextualHelp } from "../components/ContextualHelp";
import { ExpandableDisclosure } from "../components/ExpandableDisclosure";

const ExpenseDonutChart = dynamic(
  () => import("./ExpenseDonutChart").then((m) => m.ExpenseDonutChart),
  {
    ssr: false,
    loading: () => (
      <div className="h-40 rounded-lg bg-[#F6F8F7] animate-pulse" />
    ),
  }
);

function parseOptionalNumber(raw: string): number | null {
  if (raw.trim() === "") return null;
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 0) return null;
  return n;
}

type ActiveTab =
  | "overview"
  | "profile"
  | "financial"
  | "recommendations"
  | "action-plan"
  | "reports";

export function BusinessDoctorDashboard() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("overview");
  const [onboardingStep, setOnboardingStep] = useState<1 | 2 | 3>(1);
  const [mode, setMode] = useState<WorkspaceComplexityMode>("simple");
  const [language, setLanguage] = useState<AIToolsLanguage>("en");
  const [input, setInput] = useState<BusinessDoctorInput>(
    BUSINESS_DOCTOR_SAMPLES[0].data
  );
  const [activeSampleId, setActiveSampleId] = useState<string>(
    BUSINESS_DOCTOR_SAMPLES[0].id
  );
  const [consentAccepted, setConsentAccepted] = useState<boolean>(true);
  const [adapterResponse, setAdapterResponse] = useState<
    IntelligenceResponse<
      BusinessDoctorDeterministicBaseline,
      BusinessDoctorDemonstrationTemplate
    > | null
  >(null);
  const [validationMessage, setValidationMessage] = useState<string | null>(
    null
  );

  const dict = AI_TOOLS_I18N[language];
  const adapter = useMemo(() => createBusinessDoctorAdapter(), []);

  const liveBaseline = useMemo(
    () => computeBusinessDoctorBaseline(input),
    [input]
  );

  const baseline = adapterResponse?.deterministicBaseline ?? liveBaseline;
  const {
    categoryProfile,
    riskAssessment,
    recommendationOutput,
    forecastingReadiness,
  } = baseline;

  const updateField = <K extends keyof BusinessDoctorInput>(
    key: K,
    value: BusinessDoctorInput[K]
  ) => {
    setActiveSampleId("custom");
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const toggleChip = (
    key: "selectedChallenges" | "selectedGoals",
    item: string
  ) => {
    setActiveSampleId("custom");
    setInput((prev) => {
      const current = prev[key];
      const exists = current.includes(item);
      return {
        ...prev,
        [key]: exists ? current.filter((x) => x !== item) : [...current, item],
      };
    });
  };

  const loadSample = (sampleId: string) => {
    const found = BUSINESS_DOCTOR_SAMPLES.find((s) => s.id === sampleId);
    if (!found) return;
    setInput(found.data);
    setActiveSampleId(found.id);
    setAdapterResponse(null);
    setValidationMessage(null);
  };

  const startNewAnalysis = () => {
    setOnboardingStep(1);
    setActiveTab("profile");
  };

  const clearInputs = () => {
    setInput(EMPTY_BUSINESS_DOCTOR_INPUT);
    setActiveSampleId("empty");
    setAdapterResponse(null);
    setValidationMessage(null);
  };

  const runAnalysisAndViewOverview = async () => {
    setValidationMessage(null);
    if (!consentAccepted) {
      setValidationMessage(
        "Please enable local browser calculations in the Session-Local menu before running analysis."
      );
      return;
    }

    try {
      const res = await adapter.execute({
        requestId: `bd-${Date.now()}`,
        engineId: "wisdo-business-doctor-v1",
        workspaceMode: "session_local",
        consentAccepted,
        input,
        clientTimestampIso: new Date().toISOString(),
      });
      setAdapterResponse(res);
      setActiveTab("overview");
    } catch {
      setValidationMessage(
        "Please check that all numeric values are valid positive numbers."
      );
    }
  };

  // Exactly the 6 working sidebar navigation items specified in Screen 02
  const sidebarSections = [
    {
      id: "overview",
      label: "Overview",
      icon: <LayoutDashboard className="w-4 h-4" />,
      active: activeTab === "overview",
      onSelect: () => setActiveTab("overview"),
    },
    {
      id: "profile",
      label: "Business Profile",
      icon: <Building2 className="w-4 h-4" />,
      active: activeTab === "profile",
      onSelect: () => setActiveTab("profile"),
    },
    {
      id: "financial",
      label: "Financial Analysis",
      icon: <BarChart3 className="w-4 h-4" />,
      active: activeTab === "financial",
      onSelect: () => setActiveTab("financial"),
    },
    {
      id: "recommendations",
      label: "Recommendations",
      icon: <Lightbulb className="w-4 h-4" />,
      active: activeTab === "recommendations",
      onSelect: () => setActiveTab("recommendations"),
    },
    {
      id: "action-plan",
      label: "Action Plan",
      icon: <ClipboardList className="w-4 h-4" />,
      active: activeTab === "action-plan",
      onSelect: () => setActiveTab("action-plan"),
    },
    {
      id: "reports",
      label: "Reports",
      icon: <FileText className="w-4 h-4" />,
      active: activeTab === "reports",
      onSelect: () => setActiveTab("reports"),
    },
  ];

  const headerActions = (
    <button
      type="button"
      onClick={startNewAnalysis}
      className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#064E3B] hover:bg-[#083B2E] text-white text-xs font-semibold transition-colors cursor-pointer"
    >
      <span>New Analysis</span>
      <Plus className="w-3.5 h-3.5" />
    </button>
  );

  return (
    <WorkspaceShell
      activeProduct="business-doctor"
      breadcrumbLabel="Business Doctor AI"
      mode={mode}
      onModeChange={setMode}
      language={language}
      onLanguageChange={setLanguage}
      consentAccepted={consentAccepted}
      onConsentChange={setConsentAccepted}
      sections={sidebarSections}
      headerActions={headerActions}
    >
      {validationMessage && (
        <div
          role="alert"
          className="mb-5 rounded-lg border border-[#FECACA] bg-[#FEF3F2] px-4 py-3 text-xs sm:text-sm text-[#B42318]"
        >
          {validationMessage}
        </div>
      )}

      {/* =====================================================================
          BUSINESS PROFILE (SEPARATED GUIDED 3-STEP ENTRY)
         ===================================================================== */}
      {activeTab === "profile" && (
        <div className="max-w-3xl mx-auto space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-[#111827]">
                Business Profile &amp; Inputs
              </h1>
              <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">
                {dict.onboardingTitle} — rough monthly figures in ₹ stay inside your browser.
              </p>
            </div>
            <button
              type="button"
              onClick={clearInputs}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] hover:text-[#111827] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear fields</span>
            </button>
          </div>

          {/* Sample Switcher */}
          <div className="rounded-xl bg-white border border-[#E5E7EB] px-4 py-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-[#64748B] mr-1">Sample:</span>
              {BUSINESS_DOCTOR_SAMPLES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => loadSample(s.id)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium border cursor-pointer ${
                    activeSampleId === s.id
                      ? "bg-[#064E3B] text-white border-[#064E3B]"
                      : "bg-[#F6F8F7] text-[#475569] border-[#E5E7EB] hover:border-[#064E3B]"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => void runAnalysisAndViewOverview()}
              className="text-xs font-semibold text-[#064E3B] hover:underline cursor-pointer"
            >
              View Overview →
            </button>
          </div>

          {/* 3-Step Selector */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { step: 1 as const, label: "1. Business type" },
              { step: 2 as const, label: "2. Monthly figures" },
              { step: 3 as const, label: "3. Stock, cash & risks" },
            ].map((item) => (
              <button
                key={item.step}
                type="button"
                onClick={() => setOnboardingStep(item.step)}
                className={`px-3 py-2.5 rounded-lg border text-xs font-medium text-left cursor-pointer ${
                  onboardingStep === item.step
                    ? "bg-white border-[#064E3B] text-[#111827] font-semibold"
                    : "bg-white border-[#E5E7EB] text-[#64748B]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="rounded-xl bg-white border border-[#E5E7EB] p-5 sm:p-6 space-y-6">
            {onboardingStep === 1 && (
              <div className="space-y-5">
                <div>
                  <p className="text-sm font-semibold text-[#111827] mb-2">
                    {dict.businessDoctor.simpleCategoryLabel}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {BUSINESS_CATEGORIES.map((cat) => {
                      const selected = input.businessCategory === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => updateField("businessCategory", cat)}
                          className={`text-left px-3.5 py-2.5 rounded-lg border text-sm flex items-center justify-between cursor-pointer ${
                            selected
                              ? "bg-[#EDF5F1] border-[#064E3B] text-[#064E3B] font-semibold"
                              : "bg-[#F6F8F7] border-[#E5E7EB] text-[#111827]"
                          }`}
                        >
                          <span>{cat}</span>
                          {selected && <Check className="w-4 h-4 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E5E7EB]">
                  <p className="text-sm font-semibold text-[#111827] mb-2">
                    {dict.businessDoctor.simpleGoalsLabel}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {GOAL_PRESETS.map((goal) => {
                      const selected = input.selectedGoals.includes(goal);
                      return (
                        <button
                          key={goal}
                          type="button"
                          onClick={() => toggleChip("selectedGoals", goal)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                            selected
                              ? "bg-[#064E3B] text-white border-[#064E3B]"
                              : "bg-white text-[#475569] border-[#E5E7EB]"
                          }`}
                        >
                          {goal}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {onboardingStep === 2 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="bd-revenue"
                    className="block text-xs font-semibold text-[#111827] mb-1.5"
                  >
                    {dict.businessDoctor.simpleRevenueLabel}
                    <ContextualHelp
                      term="Monthly Revenue"
                      explanation="Total cash, UPI, card, and invoice sales in a typical month."
                    />
                  </label>
                  <input
                    id="bd-revenue"
                    type="number"
                    min={0}
                    placeholder="e.g. 680000"
                    value={input.monthlyRevenue ?? ""}
                    onChange={(e) =>
                      updateField(
                        "monthlyRevenue",
                        parseOptionalNumber(e.target.value)
                      )
                    }
                    className="w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-[#064E3B]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="bd-cogs"
                    className="block text-xs font-semibold text-[#111827] mb-1.5"
                  >
                    {dict.businessDoctor.simpleCogsLabel}
                  </label>
                  <input
                    id="bd-cogs"
                    type="number"
                    min={0}
                    placeholder="e.g. 365000"
                    value={input.productOrServiceCosts ?? ""}
                    onChange={(e) =>
                      updateField(
                        "productOrServiceCosts",
                        parseOptionalNumber(e.target.value)
                      )
                    }
                    className="w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-[#064E3B]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="bd-opex"
                    className="block text-xs font-semibold text-[#111827] mb-1.5"
                  >
                    {dict.businessDoctor.simpleOpexLabel}
                  </label>
                  <input
                    id="bd-opex"
                    type="number"
                    min={0}
                    placeholder="e.g. 118000"
                    value={input.operatingExpenses ?? ""}
                    onChange={(e) =>
                      updateField(
                        "operatingExpenses",
                        parseOptionalNumber(e.target.value)
                      )
                    }
                    className="w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-[#064E3B]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="bd-payroll"
                    className="block text-xs font-semibold text-[#111827] mb-1.5"
                  >
                    {dict.businessDoctor.simplePayrollLabel}
                  </label>
                  <input
                    id="bd-payroll"
                    type="number"
                    min={0}
                    placeholder="e.g. 112000"
                    value={input.employeeExpenses ?? ""}
                    onChange={(e) =>
                      updateField(
                        "employeeExpenses",
                        parseOptionalNumber(e.target.value)
                      )
                    }
                    className="w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-[#064E3B]"
                  />
                </div>
              </div>
            )}

            {onboardingStep === 3 && (
              <div className="space-y-5">
                <div>
                  <p className="text-sm font-semibold text-[#111827] mb-2">
                    {dict.businessDoctor.simpleChallengesLabel}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {CHALLENGE_PRESETS.map((c) => {
                      const selected = input.selectedChallenges.includes(c);
                      return (
                        <button
                          key={c}
                          type="button"
                          onClick={() => toggleChip("selectedChallenges", c)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                            selected
                              ? "bg-[#EDF5F1] text-[#064E3B] border-[#064E3B] font-semibold"
                              : "bg-white text-[#475569] border-[#E5E7EB]"
                          }`}
                        >
                          {c}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#E5E7EB]">
                  <div>
                    <label
                      htmlFor="bd-inv-val"
                      className="block text-xs font-medium text-[#475569] mb-1.5"
                    >
                      {dict.businessDoctor.simpleInventoryLabel}
                    </label>
                    <input
                      id="bd-inv-val"
                      type="number"
                      min={0}
                      value={input.inventoryValue ?? ""}
                      onChange={(e) =>
                        updateField(
                          "inventoryValue",
                          parseOptionalNumber(e.target.value)
                        )
                      }
                      className="w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-[#064E3B]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="bd-cash-hand"
                      className="block text-xs font-medium text-[#475569] mb-1.5"
                    >
                      {dict.businessDoctor.simpleCashLabel}
                    </label>
                    <input
                      id="bd-cash-hand"
                      type="number"
                      min={0}
                      value={input.cashOnHand ?? ""}
                      onChange={(e) =>
                        updateField(
                          "cashOnHand",
                          parseOptionalNumber(e.target.value)
                        )
                      }
                      className="w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-[#064E3B]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="bd-emi"
                      className="block text-xs font-medium text-[#475569] mb-1.5"
                    >
                      {dict.businessDoctor.simpleEmiLabel}
                    </label>
                    <input
                      id="bd-emi"
                      type="number"
                      min={0}
                      value={input.monthlyLoanEmi ?? ""}
                      onChange={(e) =>
                        updateField(
                          "monthlyLoanEmi",
                          parseOptionalNumber(e.target.value)
                        )
                      }
                      className="w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-[#064E3B]"
                    />
                  </div>
                </div>

                {mode === "advanced" && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-[#E5E7EB]">
                    <div>
                      <label
                        htmlFor="bd-inv-days"
                        className="block text-xs font-medium text-[#475569] mb-1.5"
                      >
                        Stock Turnover (Days)
                      </label>
                      <input
                        id="bd-inv-days"
                        type="number"
                        min={0}
                        max={3650}
                        value={input.inventoryTurnoverDays ?? ""}
                        onChange={(e) =>
                          updateField(
                            "inventoryTurnoverDays",
                            parseOptionalNumber(e.target.value)
                          )
                        }
                        className="w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-[#064E3B]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="bd-inv-slow"
                        className="block text-xs font-medium text-[#475569] mb-1.5"
                      >
                        Slow-Moving (%)
                      </label>
                      <input
                        id="bd-inv-slow"
                        type="number"
                        min={0}
                        max={100}
                        value={input.slowMovingInventoryPct ?? ""}
                        onChange={(e) => {
                          const v = parseOptionalNumber(e.target.value);
                          updateField(
                            "slowMovingInventoryPct",
                            v === null ? null : Math.min(100, v)
                          );
                        }}
                        className="w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-[#064E3B]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="bd-recv-days"
                        className="block text-xs font-medium text-[#475569] mb-1.5"
                      >
                        Customer Credit (Days)
                      </label>
                      <input
                        id="bd-recv-days"
                        type="number"
                        min={0}
                        max={365}
                        value={input.receivableDays ?? ""}
                        onChange={(e) =>
                          updateField(
                            "receivableDays",
                            parseOptionalNumber(e.target.value)
                          )
                        }
                        className="w-full rounded-lg border border-[#D1D5DB] bg-white px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-[#064E3B]"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Stepper Controls */}
            <div className="pt-4 border-t border-[#E5E7EB] flex items-center justify-between">
              {onboardingStep > 1 ? (
                <button
                  type="button"
                  onClick={() => setOnboardingStep((s) => (s === 3 ? 2 : 1))}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#D1D5DB] bg-white text-xs font-semibold text-[#111827] cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Previous</span>
                </button>
              ) : (
                <span className="text-xs text-[#64748B]">
                  Step {onboardingStep} of 3
                </span>
              )}

              {onboardingStep < 3 ? (
                <button
                  type="button"
                  onClick={() => setOnboardingStep((s) => (s === 1 ? 2 : 3))}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#064E3B] hover:bg-[#083B2E] text-white text-xs font-semibold cursor-pointer"
                >
                  <span>Continue</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void runAnalysisAndViewOverview()}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#064E3B] hover:bg-[#083B2E] text-white text-xs font-semibold cursor-pointer"
                >
                  <span>{dict.businessDoctor.runButton}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          OVERVIEW / FINANCIAL ANALYSIS / RECOMMENDATIONS / ACTION PLAN / REPORTS
         ===================================================================== */}
      {activeTab !== "profile" && (
        <div className="space-y-6">
          {/* Page Header + Sample Switcher */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-[1.75rem] font-bold tracking-tight text-[#111827]">
                Business Overview
              </h1>
              <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">
                {categoryProfile.displayName} — performance, risks, and growth opportunities from your entered numbers.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {BUSINESS_DOCTOR_SAMPLES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => loadSample(s.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                    activeSampleId === s.id
                      ? "bg-[#064E3B] text-white border-[#064E3B]"
                      : "bg-white text-[#475569] border-[#E5E7EB] hover:border-[#064E3B]"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* 4 Aligned Financial KPI Panels (Screen 02 Reference) */}
          {(activeTab === "overview" || activeTab === "financial") && (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <div className="rounded-xl bg-white border border-[#E5E7EB] p-5 shadow-2xs">
                <div className="flex items-center gap-2 text-xs text-[#64748B]">
                  <span className="w-6 h-6 rounded-md bg-[#EDF5F1] text-[#064E3B] flex items-center justify-center">
                    <BarChart3 className="w-3.5 h-3.5" />
                  </span>
                  <span>Monthly Revenue</span>
                </div>
                <p className="mt-2.5 text-2xl font-bold text-[#111827] tabular-nums">
                  {formatINR(baseline.monthlyRevenue)}
                </p>
                <p className="mt-1 text-xs text-[#64748B]">
                  {baseline.enteredSectionsCount}/8 details entered
                </p>
              </div>

              <div className="rounded-xl bg-white border border-[#E5E7EB] p-5 shadow-2xs">
                <div className="flex items-center gap-2 text-xs text-[#64748B]">
                  <span className="w-6 h-6 rounded-md bg-[#EDF5F1] text-[#064E3B] flex items-center justify-center">
                    <Wallet className="w-3.5 h-3.5" />
                  </span>
                  <span>Operating Profit</span>
                </div>
                <p
                  className={`mt-2.5 text-2xl font-bold tabular-nums ${
                    baseline.netOperatingSurplus !== null &&
                    baseline.netOperatingSurplus < 0
                      ? "text-[#B42318]"
                      : "text-[#111827]"
                  }`}
                >
                  {formatINR(baseline.netOperatingSurplus)}
                </p>
                <p className="mt-1 text-xs text-[#064E3B] tabular-nums">
                  Gross profit: {formatINR(baseline.grossProfit)}
                </p>
              </div>

              <div className="rounded-xl bg-white border border-[#E5E7EB] p-5 shadow-2xs">
                <div className="flex items-center gap-2 text-xs text-[#64748B]">
                  <span className="w-6 h-6 rounded-md bg-[#EDF5F1] text-[#064E3B] flex items-center justify-center text-xs font-bold">
                    %
                  </span>
                  <span>Operating Margin</span>
                </div>
                <p className="mt-2.5 text-2xl font-bold text-[#111827] tabular-nums">
                  {formatPercent(baseline.netOperatingMarginPct)}
                </p>
                <p className="mt-1 text-xs text-[#64748B] tabular-nums">
                  Gross margin: {formatPercent(baseline.grossMarginPct)}
                </p>
              </div>

              <div className="rounded-xl bg-white border border-[#E5E7EB] p-5 shadow-2xs">
                <div className="flex items-center gap-2 text-xs text-[#64748B]">
                  <span className="w-6 h-6 rounded-md bg-[#F1F5F9] text-[#475569] flex items-center justify-center">
                    <ClipboardList className="w-3.5 h-3.5" />
                  </span>
                  <span>Total Expenses</span>
                </div>
                <p className="mt-2.5 text-2xl font-bold text-[#111827] tabular-nums">
                  {formatINR(baseline.totalTrackedCosts)}
                </p>
                <p className="mt-1 text-xs text-[#64748B] tabular-nums">
                  Inventory cover:{" "}
                  {baseline.inventoryToMonthlyCogsMonths !== null
                    ? `${baseline.inventoryToMonthlyCogsMonths.toFixed(1)} mo`
                    : "—"}
                </p>
              </div>
            </div>
          )}

          {/* Middle 2-Column Grid: Expense Breakdown Donut + Key Findings */}
          {(activeTab === "overview" || activeTab === "financial") && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Expense Breakdown Donut */}
              <section className="lg:col-span-6 rounded-xl bg-white border border-[#E5E7EB] p-5 sm:p-6 shadow-2xs space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-[#111827]">
                    Expense Breakdown
                  </h2>
                  <span className="text-xs text-[#64748B]">
                    Share of total expenses
                  </span>
                </div>

                <ExpenseDonutChart
                  totalTrackedCosts={baseline.totalTrackedCosts}
                  cogs={baseline.productOrServiceCosts}
                  opex={baseline.operatingExpenses}
                  payroll={baseline.employeeExpenses}
                />

                {activeTab === "financial" && (
                  <dl className="pt-4 border-t border-[#E5E7EB] grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <dt className="text-[#64748B]">Inventory Value</dt>
                      <dd className="font-semibold text-[#111827] tabular-nums">
                        {formatINR(baseline.inventoryValue)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#64748B]">Cash Balance</dt>
                      <dd className="font-semibold text-[#111827] tabular-nums">
                        {formatINR(baseline.cashFlow.cashOnHand)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#64748B]">Monthly EMI</dt>
                      <dd className="font-semibold text-[#111827] tabular-nums">
                        {formatINR(baseline.cashFlow.monthlyLoanEmi)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#64748B]">Receivable Days</dt>
                      <dd className="font-semibold text-[#111827] tabular-nums">
                        {baseline.cashFlow.receivableDays !== null
                          ? `${formatNumber(baseline.cashFlow.receivableDays)} days`
                          : "—"}
                      </dd>
                    </div>
                  </dl>
                )}
              </section>

              {/* Key Findings */}
              <section className="lg:col-span-6 rounded-xl bg-white border border-[#E5E7EB] p-5 sm:p-6 shadow-2xs space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-[#111827]">
                    Key Findings
                  </h2>
                  <span className="text-xs text-[#64748B]">
                    {riskAssessment.findings.length} observation(s)
                  </span>
                </div>

                {recommendationOutput.goalConflicts.length > 0 && (
                  <div className="rounded-lg bg-[#FFFBEB] border border-[#FDE68A] p-3 text-xs text-[#78350F]">
                    <strong>Goal Conflict:</strong>{" "}
                    {recommendationOutput.goalConflicts[0].explanation}
                  </div>
                )}

                <div className="divide-y divide-[#F1F5F9]">
                  {riskAssessment.findings.map((finding) => {
                    const isCritical = finding.severity === "critical";
                    const isHigh = finding.severity === "high";
                    return (
                      <div key={finding.id} className="py-3 first:pt-0 last:pb-0 space-y-1.5">
                        <div className="flex items-start gap-2.5">
                          {isCritical || isHigh ? (
                            <AlertTriangle
                              className={`w-4 h-4 shrink-0 mt-0.5 ${
                                isCritical ? "text-[#B42318]" : "text-[#D97706]"
                              }`}
                            />
                          ) : (
                            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#064E3B]" />
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="text-xs sm:text-[13px] font-semibold text-[#111827]">
                              {finding.title}
                            </p>
                            <p className="text-xs text-[#64748B] leading-relaxed mt-0.5">
                              {finding.summary}
                            </p>
                          </div>
                        </div>

                        <div className="pl-6">
                          <ExpandableDisclosure
                            label="Supporting evidence & assumptions"
                            defaultOpen={mode === "advanced"}
                          >
                            <p>
                              <strong className="text-[#111827]">Evidence:</strong>{" "}
                              {finding.supportingEvidence.join(" · ")}
                            </p>
                            {finding.assumptions.length > 0 && (
                              <p>
                                <strong className="text-[#111827]">
                                  Assumptions:
                                </strong>{" "}
                                {finding.assumptions.join(" ")}
                              </p>
                            )}
                            {finding.limitations.length > 0 && (
                              <p>
                                <strong className="text-[#111827]">
                                  Limitations:
                                </strong>{" "}
                                {finding.limitations.join(" ")}
                              </p>
                            )}
                          </ExpandableDisclosure>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          )}

          {/* Recommendations Section */}
          {(activeTab === "overview" || activeTab === "recommendations") && (
            <section className="rounded-xl bg-white border border-[#E5E7EB] p-5 sm:p-6 shadow-2xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-[#111827]">
                    {dict.businessDoctor.recommendationsHeading}
                  </h2>
                  <p className="text-xs text-[#64748B]">
                    Tailored to {categoryProfile.displayName} using your actual inputs
                  </p>
                </div>
              </div>

              <div className="divide-y divide-[#F1F5F9]">
                {(mode === "simple" && activeTab === "overview"
                  ? recommendationOutput.recommendations.slice(0, 3)
                  : recommendationOutput.recommendations
                ).map((rec, idx) => (
                  <div key={rec.id} className="py-4 first:pt-0 last:pb-0 space-y-2">
                    <div className="flex items-start gap-3">
                      <span className="w-6 h-6 rounded-full bg-[#EDF5F1] text-[#064E3B] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <div className="space-y-1">
                        <h3 className="text-sm font-semibold text-[#111827]">
                          {rec.title}
                        </h3>
                        <p className="text-xs text-[#475569] leading-relaxed">
                          {rec.plainSummary}
                        </p>
                        <p className="text-xs text-[#064E3B] font-medium">
                          First step: {rec.firstConcreteStep}
                        </p>
                      </div>
                    </div>

                    <div className="pl-9">
                      <ExpandableDisclosure
                        label="Evidence, assumptions & limitations"
                        defaultOpen={mode === "advanced"}
                      >
                        <p>
                          <strong className="text-[#111827]">Evidence:</strong>{" "}
                          {rec.supportingEvidence.join(" · ")}
                        </p>
                        <p>
                          <strong className="text-[#111827]">Assumptions:</strong>{" "}
                          {rec.assumptions.join(" ")}
                        </p>
                        <p>
                          <strong className="text-[#111827]">Limitations:</strong>{" "}
                          {rec.limitations.join(" ")}
                        </p>
                      </ExpandableDisclosure>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Action Plan Section */}
          {(activeTab === "overview" || activeTab === "action-plan") &&
            recommendationOutput.actionPlan.length > 0 && (
              <section className="rounded-xl bg-white border border-[#E5E7EB] p-5 sm:p-6 shadow-2xs space-y-4">
                <h2 className="text-base font-bold text-[#111827]">
                  90-Day Action Plan
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {recommendationOutput.actionPlan.map((step) => (
                    <div
                      key={step.horizon}
                      className="rounded-lg bg-[#F6F8F7] border border-[#E5E7EB] p-4 space-y-1.5"
                    >
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#064E3B] block">
                        {step.horizon}
                      </span>
                      <p className="text-sm font-semibold text-[#111827]">
                        {step.actionTitle}
                      </p>
                      <p className="text-xs text-[#475569] leading-relaxed">
                        {step.plainDetail}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

          {/* Reports Tab — Printable Session Summary */}
          {activeTab === "reports" && (
            <section className="rounded-xl bg-white border border-[#E5E7EB] p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E5E7EB]">
                <div>
                  <h2 className="text-lg font-bold text-[#111827]">
                    Session Business Summary Report
                  </h2>
                  <p className="text-xs text-[#64748B]">
                    Generated locally in browser memory · Category: {categoryProfile.displayName}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-lg bg-[#064E3B] hover:bg-[#083B2E] text-white text-xs font-semibold cursor-pointer"
                >
                  Print / Save as PDF
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div>
                  <span className="text-[#64748B] block">Monthly Revenue</span>
                  <span className="font-bold text-sm text-[#111827] tabular-nums">
                    {formatINR(baseline.monthlyRevenue)}
                  </span>
                </div>
                <div>
                  <span className="text-[#64748B] block">Gross Profit</span>
                  <span className="font-bold text-sm text-[#111827] tabular-nums">
                    {formatINR(baseline.grossProfit)} ({formatPercent(baseline.grossMarginPct)})
                  </span>
                </div>
                <div>
                  <span className="text-[#64748B] block">Operating Profit</span>
                  <span className="font-bold text-sm text-[#111827] tabular-nums">
                    {formatINR(baseline.netOperatingSurplus)} ({formatPercent(baseline.netOperatingMarginPct)})
                  </span>
                </div>
                <div>
                  <span className="text-[#64748B] block">Total Expenses</span>
                  <span className="font-bold text-sm text-[#111827] tabular-nums">
                    {formatINR(baseline.totalTrackedCosts)}
                  </span>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <p className="font-bold text-[#111827]">
                  Key Risks &amp; Prioritized Actions
                </p>
                {recommendationOutput.actionPlan.map((step) => (
                  <p key={step.horizon} className="text-[#475569]">
                    • <strong>{step.horizon}:</strong> {step.actionTitle} — {step.plainDetail}
                  </p>
                ))}
              </div>
            </section>
          )}

          {/* Concise Preview Disclosure */}
          <footer className="rounded-lg border border-[#E5E7EB] bg-white px-4 py-3 text-xs text-[#64748B]">
            <strong className="text-[#111827]">Preview disclosure:</strong>{" "}
            All figures and recommendations come from deterministic financial calculations and grounded Indian SMB rules on your entered inputs. No health scores, industry benchmarks, or future forecasts ({forecastingReadiness.minimumMonthsRequired}+ months of past sales required) are fabricated.
          </footer>
        </div>
      )}
    </WorkspaceShell>
  );
}
