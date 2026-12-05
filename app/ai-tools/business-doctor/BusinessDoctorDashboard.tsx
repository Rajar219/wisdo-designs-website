"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Briefcase,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ClipboardList,
  Coffee,
  Factory,
  FileText,
  LayoutDashboard,
  Lightbulb,
  Package,
  Plus,
  Printer,
  RotateCcw,
  Scissors,
  Shirt,
  ShoppingBag,
  ShoppingCart,
  Store,
  TrendingUp,
  Truck,
  Wallet,
} from "lucide-react";
import {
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
import { formatINR, formatPercent } from "../../lib/ai-tools/format";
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
      <div className="h-40 rounded-xl bg-[#F8F6F0] animate-pulse" />
    ),
  }
);

function parseOptionalNumber(raw: string): number | null {
  if (raw.trim() === "") return null;
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 0) return null;
  return n;
}

const BUSINESS_TYPE_CARDS: {
  id: string;
  label: string;
  subtitle: string;
  engineCategory: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: "clothing",
    label: "Clothing Store",
    subtitle: "Apparel, boutiques & textiles",
    engineCategory: "Retail & Clothing Shops",
    icon: Shirt,
  },
  {
    id: "supermarket",
    label: "Supermarket",
    subtitle: "Multi-aisle retail & FMCG",
    engineCategory: "Grocery Stores",
    icon: ShoppingCart,
  },
  {
    id: "grocery",
    label: "Grocery Store",
    subtitle: "Kirana, staples & daily essentials",
    engineCategory: "Grocery Stores",
    icon: ShoppingBag,
  },
  {
    id: "salon",
    label: "Salon & Beauty",
    subtitle: "Hair, skin & grooming studio",
    engineCategory: "Salons & Beauty Businesses",
    icon: Scissors,
  },
  {
    id: "bakery",
    label: "Restaurant & Bakery",
    subtitle: "Cafe, sweets, kitchen & catering",
    engineCategory: "Restaurants & Bakeries",
    icon: Coffee,
  },
  {
    id: "wholesale",
    label: "Wholesale",
    subtitle: "B2B supply & distribution",
    engineCategory: "Wholesalers",
    icon: Truck,
  },
  {
    id: "manufacturing",
    label: "Manufacturing",
    subtitle: "Workshop, unit production & OEM",
    engineCategory: "Small Manufacturers",
    icon: Factory,
  },
  {
    id: "service",
    label: "Service Business",
    subtitle: "Repairs, agency & local services",
    engineCategory: "Service Businesses",
    icon: Briefcase,
  },
  {
    id: "other",
    label: "Other Business",
    subtitle: "Trading or mixed commercial shop",
    engineCategory: "Retail & Clothing Shops",
    icon: Store,
  },
];

const PLAIN_CHALLENGE_OPTIONS = [
  "Low profit",
  "Low sales",
  "High expenses",
  "Unsold stock",
  "Cash shortage",
  "Pricing problems",
  "Business expansion",
];

type WorkflowStage = "welcome" | "wizard" | "results";
type ResultTab =
  | "overview"
  | "profile"
  | "financial"
  | "recommendations"
  | "action-plan"
  | "reports";

export function BusinessDoctorDashboard() {
  const [stage, setStage] = useState<WorkflowStage>("welcome");
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedTypeId, setSelectedTypeId] = useState<string>("");
  const [hasUnsoldStock, setHasUnsoldStock] = useState<boolean>(false);
  const [resultTab, setResultTab] = useState<ResultTab>("overview");
  const [mode, setMode] = useState<WorkspaceComplexityMode>("simple");
  const [language, setLanguage] = useState<AIToolsLanguage>("en");
  const [input, setInput] = useState<BusinessDoctorInput>(
    EMPTY_BUSINESS_DOCTOR_INPUT
  );
  const [activeSampleLabel, setActiveSampleLabel] = useState<string | null>(
    null
  );
  const [consentAccepted, setConsentAccepted] = useState<boolean>(true);
  const [adapterResponse, setAdapterResponse] = useState<
    IntelligenceResponse<
      BusinessDoctorDeterministicBaseline,
      BusinessDoctorDemonstrationTemplate
    > | null
  >(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const dict = AI_TOOLS_I18N[language];
  const adapter = useMemo(() => createBusinessDoctorAdapter(), []);

  const liveBaseline = useMemo(
    () => computeBusinessDoctorBaseline(input),
    [input]
  );

  const baseline = adapterResponse?.deterministicBaseline ?? liveBaseline;
  const { expenseAssessment, riskAssessment, recommendationOutput } = baseline;

  const startFreshAnalysis = () => {
    setInput(EMPTY_BUSINESS_DOCTOR_INPUT);
    setSelectedTypeId("");
    setHasUnsoldStock(false);
    setActiveSampleLabel(null);
    setAdapterResponse(null);
    setValidationError(null);
    setWizardStep(1);
    setStage("wizard");
  };

  const loadSampleBusiness = async (sampleId: string) => {
    const picked =
      BUSINESS_DOCTOR_SAMPLES.find((s) => s.id === sampleId) ??
      BUSINESS_DOCTOR_SAMPLES[0];
    setInput(picked.data);
    setActiveSampleLabel(`${picked.label} (Illustrative Sample Data)`);
    setHasUnsoldStock(
      picked.data.inventoryValue !== null && picked.data.inventoryValue > 0
    );
    const matchingCard = BUSINESS_TYPE_CARDS.find(
      (c) => c.engineCategory === picked.data.businessCategory
    );
    setSelectedTypeId(matchingCard?.id ?? "clothing");
    const response = await adapter.execute({
      requestId: `bd-sample-${Date.now()}`,
      engineId: adapter.engineId,
      workspaceMode: "session_local",
      clientTimestampIso: new Date().toISOString(),
      consentAccepted: true,
      input: picked.data,
    });
    setAdapterResponse(response);
    setResultTab("overview");
    setStage("results");
  };

  const updateField = <K extends keyof BusinessDoctorInput>(
    key: K,
    value: BusinessDoctorInput[K]
  ) => {
    setActiveSampleLabel(null);
    setValidationError(null);
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const toggleChallenge = (label: string) => {
    setActiveSampleLabel(null);
    setInput((prev) => {
      const exists = prev.selectedChallenges.includes(label);
      return {
        ...prev,
        selectedChallenges: exists
          ? prev.selectedChallenges.filter((x) => x !== label)
          : [...prev.selectedChallenges, label],
      };
    });
  };

  const validateAndRunAnalysis = async () => {
    if (!input.businessCategory.trim()) {
      setValidationError("Please choose your business type first.");
      setWizardStep(1);
      return;
    }
    if (
      input.monthlyRevenue === null &&
      input.productOrServiceCosts === null &&
      input.operatingExpenses === null &&
      input.employeeExpenses === null
    ) {
      setValidationError(
        "Please enter at least your approximate monthly sales to analyze your business."
      );
      setWizardStep(2);
      return;
    }
    setValidationError(null);
    const response = await adapter.execute({
      requestId: `bd-${Date.now()}`,
      engineId: adapter.engineId,
      workspaceMode: "session_local",
      clientTimestampIso: new Date().toISOString(),
      consentAccepted,
      input,
    });
    setAdapterResponse(response);
    setResultTab("overview");
    setStage("results");
  };

  const scrollToSection = (id: string, tab: ResultTab) => {
    setResultTab(tab);
    setTimeout(() => {
      document
        .getElementById(id)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  };

  const analysisNavSections =
    stage === "results"
      ? [
          {
            id: "bd-glance",
            label: "Financial Overview",
            icon: <LayoutDashboard className="w-4 h-4" />,
            active: resultTab === "overview",
            onSelect: () => scrollToSection("bd-glance", "overview"),
          },
          {
            id: "bd-profile-card",
            label: "Business Details",
            icon: <Building2 className="w-4 h-4" />,
            active: resultTab === "profile",
            onSelect: () => {
              setWizardStep(1);
              setStage("wizard");
            },
          },
          {
            id: "bd-attention",
            label: "Key Findings",
            icon: <BarChart3 className="w-4 h-4" />,
            active: resultTab === "financial",
            onSelect: () => scrollToSection("bd-attention", "financial"),
          },
          {
            id: "bd-improve",
            label: "Recommendations",
            icon: <Lightbulb className="w-4 h-4" />,
            active: resultTab === "recommendations",
            onSelect: () => scrollToSection("bd-improve", "recommendations"),
          },
          {
            id: "bd-action-90",
            label: "Action Plan",
            icon: <ClipboardList className="w-4 h-4" />,
            active: resultTab === "action-plan",
            onSelect: () => scrollToSection("bd-action-90", "action-plan"),
          },
          {
            id: "bd-report-summary",
            label: "Report",
            icon: <FileText className="w-4 h-4" />,
            active: resultTab === "reports",
            onSelect: () => scrollToSection("bd-report-summary", "reports"),
          },
        ]
      : [];

  const next30DaysSteps = recommendationOutput.actionPlan.filter(
    (s) =>
      s.horizon === "Week 1–2 (Immediate)" ||
      s.horizon === "Days 15–45 (Stabilize)"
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
      sections={analysisNavSections}
      hasAnalysis={stage === "results"}
      headerActions={
        <button
          type="button"
          onClick={startFreshAnalysis}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0B4437] hover:bg-[#062D24] text-white text-xs font-semibold transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 text-[#E5C991]" />
          <span>New Analysis</span>
        </button>
      }
    >
      {/* ===== 1. CUSTOMER WELCOME SCREEN ===== */}
      {stage === "welcome" && (
        <div className="max-w-4xl mx-auto py-4 sm:py-8 space-y-8">
          <div className="rounded-3xl bg-gradient-to-br from-[#062D24] to-[#0B4437] text-white p-7 sm:p-11 border border-[#195B4A] shadow-xl">
            <div className="flex items-center gap-3">
              <span className="w-12 h-12 rounded-2xl bg-[#0F5544] border border-[#24725E] text-[#E5C991] flex items-center justify-center shrink-0">
                <Activity className="w-6 h-6" />
              </span>
              <div>
                <p className="text-[11px] font-bold tracking-[0.18em] uppercase text-[#E5C991]">
                  WISDO AI TOOLS · GUIDED REVIEW
                </p>
                <h1 className="font-editorial text-2xl sm:text-4xl font-bold text-white mt-0.5">
                  Business Doctor AI
                </h1>
              </div>
            </div>

            <p className="mt-4 text-sm sm:text-base text-[#D5E6DF] max-w-2xl leading-relaxed">
              Not an accounting spreadsheet. Answer four straightforward questions
              about your shop or service in plain language to see where your money
              goes, spot profit leaks, and plan your next 30 &amp; 90 days.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={startFreshAnalysis}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#E5C991] hover:bg-[#EDD8AC] text-[#062D24] text-sm font-bold shadow-md transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Start New Analysis</span>
              </button>

              <button
                type="button"
                onClick={() => void loadSampleBusiness("retail-clothing")}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-[#062D24]/70 hover:bg-[#0F5544] border border-[#257460] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <span>Try Sample Business</span>
                <ArrowRight className="w-4 h-4 text-[#E5C991]" />
              </button>
            </div>
          </div>

          {/* 4-Step Visual Walkthrough */}
          <div className="rounded-2xl bg-white border border-[#DED8CA] p-6 sm:p-8 space-y-5">
            <h2 className="text-base font-bold text-[#0F172A]">
              How Your Business Health Review Works
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  step: "Step 1",
                  title: "Tell us your business",
                  desc: "Pick clothing store, grocery, salon, bakery, wholesale, or service.",
                },
                {
                  step: "Step 2",
                  title: "Enter rough monthly ₹",
                  desc: "Simple numbers for sales, goods bought, rent, and staff pay.",
                },
                {
                  step: "Step 3",
                  title: "Select your challenges",
                  desc: "Highlight low profit, slow stock, cash crunch, or pricing issues.",
                },
                {
                  step: "Step 4",
                  title: "Get your 30 & 90-day plan",
                  desc: "Clear charts, plain-English findings, and immediate priorities.",
                },
              ].map((s) => (
                <div
                  key={s.step}
                  className="rounded-xl bg-[#F8F6F0] border border-[#E5DFD2] p-4"
                >
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#0B4437]">
                    {s.step}
                  </span>
                  <h3 className="text-sm font-bold text-[#0F172A] mt-1">
                    {s.title}
                  </h3>
                  <p className="text-xs text-[#475569] mt-1 leading-relaxed">
                    {s.desc}
                  </p>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-[#ECE7DC] flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[#64748B]">
                Prefer exploring with example numbers first?
              </span>
              <div className="flex flex-wrap gap-2">
                {BUSINESS_DOCTOR_SAMPLES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => void loadSampleBusiness(s.id)}
                    className="px-3 py-1.5 rounded-lg border border-[#DED8CA] bg-white hover:border-[#0B4437] text-xs font-medium text-[#0B4437] cursor-pointer"
                  >
                    Sample: {s.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== 2. GUIDED 4-STEP CUSTOMER WIZARD ===== */}
      {stage === "wizard" && (
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Progress Header */}
          <div className="rounded-2xl bg-white border border-[#DED8CA] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#16866B]">
                  Step {wizardStep} of 4
                </p>
                <h1 className="font-editorial text-2xl font-bold text-[#0F172A] mt-0.5">
                  {wizardStep === 1 && "Tell us about your business"}
                  {wizardStep === 2 && "Enter your monthly numbers"}
                  {wizardStep === 3 && "What problems are you facing?"}
                  {wizardStep === 4 && "Review and analyze"}
                </h1>
              </div>

              <button
                type="button"
                onClick={() => setStage("welcome")}
                className="text-xs font-medium text-[#64748B] hover:text-[#0B4437] cursor-pointer"
              >
                Back to Welcome
              </button>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {[1, 2, 3, 4].map((num) => (
                <div
                  key={num}
                  className={`h-2 rounded-full transition-colors ${
                    num <= wizardStep ? "bg-[#0B4437]" : "bg-[#E5DFD2]"
                  }`}
                />
              ))}
            </div>
          </div>

          {validationError && (
            <div
              role="alert"
              className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-950 flex items-center gap-2"
            >
              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
              <span>{validationError}</span>
            </div>
          )}

          {/* STEP 1: BUSINESS TYPE CARDS */}
          {wizardStep === 1 && (
            <div className="rounded-2xl bg-white border border-[#DED8CA] p-6 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {BUSINESS_TYPE_CARDS.map((card) => {
                  const Icon = card.icon;
                  const active = selectedTypeId === card.id;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => {
                        setSelectedTypeId(card.id);
                        updateField("businessCategory", card.engineCategory);
                      }}
                      className={`p-4 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
                        active
                          ? "bg-[#062D24] border-[#062D24] text-white shadow-sm"
                          : "bg-[#F8F6F0] border-[#E5DFD2] hover:border-[#16866B] text-[#0F172A]"
                      }`}
                    >
                      <span
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          active
                            ? "bg-[#0B4437] text-[#E5C991]"
                            : "bg-white border border-[#E5DFD2] text-[#0B4437]"
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </span>
                      <div>
                        <p className="text-sm font-bold">{card.label}</p>
                        <p
                          className={`text-xs mt-0.5 ${
                            active ? "text-[#C6DDD4]" : "text-[#64748B]"
                          }`}
                        >
                          {card.subtitle}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-end pt-2 border-t border-[#ECE7DC]">
                <button
                  type="button"
                  onClick={() => {
                    if (!input.businessCategory.trim()) {
                      setValidationError("Please pick a business type to continue.");
                      return;
                    }
                    setWizardStep(2);
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0B4437] hover:bg-[#062D24] text-white text-sm font-bold cursor-pointer"
                >
                  <span>Next: Monthly Numbers</span>
                  <ArrowRight className="w-4 h-4 text-[#E5C991]" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: PLAIN-LANGUAGE MONTHLY NUMBERS */}
          {wizardStep === 2 && (
            <div className="rounded-2xl bg-white border border-[#DED8CA] p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="bd-sales-input"
                    className="flex items-center justify-between text-xs font-bold text-[#0F172A] mb-1.5"
                  >
                    <span className="inline-flex items-center gap-1">
                      How much do you sell every month?
                      <ContextualHelp
                        term="Monthly Sales"
                        explanation="Total customer sales in a typical month in ₹ (rough round figure is fine)."
                      />
                    </span>
                    <span className="text-[10.5px] font-semibold text-[#0B4437]">
                      Required
                    </span>
                  </label>
                  <input
                    id="bd-sales-input"
                    type="number"
                    min={0}
                    placeholder="e.g. 450000"
                    value={input.monthlyRevenue ?? ""}
                    onChange={(e) =>
                      updateField(
                        "monthlyRevenue",
                        parseOptionalNumber(e.target.value)
                      )
                    }
                    className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] text-sm text-[#0F172A]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="bd-materials-input"
                    className="flex items-center justify-between text-xs font-bold text-[#0F172A] mb-1.5"
                  >
                    <span>How much do you spend on products or materials?</span>
                    <span className="text-[10.5px] text-[#64748B]">Optional</span>
                  </label>
                  <input
                    id="bd-materials-input"
                    type="number"
                    min={0}
                    placeholder="e.g. 240000"
                    value={input.productOrServiceCosts ?? ""}
                    onChange={(e) =>
                      updateField(
                        "productOrServiceCosts",
                        parseOptionalNumber(e.target.value)
                      )
                    }
                    className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] text-sm text-[#0F172A]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="bd-rent-input"
                    className="flex items-center justify-between text-xs font-bold text-[#0F172A] mb-1.5"
                  >
                    <span>How much do you spend on rent and electricity?</span>
                    <span className="text-[10.5px] text-[#64748B]">Optional</span>
                  </label>
                  <input
                    id="bd-rent-input"
                    type="number"
                    min={0}
                    placeholder="e.g. 65000"
                    value={input.operatingExpenses ?? ""}
                    onChange={(e) =>
                      updateField(
                        "operatingExpenses",
                        parseOptionalNumber(e.target.value)
                      )
                    }
                    className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] text-sm text-[#0F172A]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="bd-staff-input"
                    className="flex items-center justify-between text-xs font-bold text-[#0F172A] mb-1.5"
                  >
                    <span>How much do you pay your employees?</span>
                    <span className="text-[10.5px] text-[#64748B]">Optional</span>
                  </label>
                  <input
                    id="bd-staff-input"
                    type="number"
                    min={0}
                    placeholder="e.g. 85000"
                    value={input.employeeExpenses ?? ""}
                    onChange={(e) =>
                      updateField(
                        "employeeExpenses",
                        parseOptionalNumber(e.target.value)
                      )
                    }
                    className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] text-sm text-[#0F172A]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="bd-cash-input"
                    className="flex items-center justify-between text-xs font-bold text-[#0F172A] mb-1.5"
                  >
                    <span>How much cash do you currently have available?</span>
                    <span className="text-[10.5px] text-[#64748B]">Optional</span>
                  </label>
                  <input
                    id="bd-cash-input"
                    type="number"
                    min={0}
                    placeholder="e.g. 120000"
                    value={input.cashOnHand ?? ""}
                    onChange={(e) =>
                      updateField("cashOnHand", parseOptionalNumber(e.target.value))
                    }
                    className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] text-sm text-[#0F172A]"
                  />
                </div>

                <div>
                  <span className="flex items-center justify-between text-xs font-bold text-[#0F172A] mb-1.5">
                    <span>Do you have unsold stock?</span>
                    <span className="text-[10.5px] text-[#64748B]">Optional</span>
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setHasUnsoldStock(true)}
                      className={`h-11 rounded-xl border text-xs font-semibold cursor-pointer ${
                        hasUnsoldStock
                          ? "bg-[#0B4437] text-white border-[#0B4437]"
                          : "bg-[#F8F6F0] text-[#334155] border-[#DED8CA]"
                      }`}
                    >
                      Yes, I hold stock
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setHasUnsoldStock(false);
                        updateField("inventoryValue", null);
                      }}
                      className={`h-11 rounded-xl border text-xs font-semibold cursor-pointer ${
                        !hasUnsoldStock
                          ? "bg-[#0B4437] text-white border-[#0B4437]"
                          : "bg-[#F8F6F0] text-[#334155] border-[#DED8CA]"
                      }`}
                    >
                      No / Service Only
                    </button>
                  </div>
                </div>
              </div>

              {hasUnsoldStock && (
                <div className="rounded-xl bg-[#F8F6F0] border border-[#E5DFD2] p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="bd-stock-value"
                      className="block text-xs font-semibold text-[#0F172A] mb-1"
                    >
                      Approximate stock value on shelves (₹)
                    </label>
                    <input
                      id="bd-stock-value"
                      type="number"
                      min={0}
                      placeholder="e.g. 600000"
                      value={input.inventoryValue ?? ""}
                      onChange={(e) =>
                        updateField(
                          "inventoryValue",
                          parseOptionalNumber(e.target.value)
                        )
                      }
                      className="w-full h-10 px-3 rounded-lg border border-[#CBD5E1] bg-white text-sm"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="bd-slow-stock-pct"
                      className="block text-xs font-semibold text-[#0F172A] mb-1"
                    >
                      Slow-moving share (% roughly)
                    </label>
                    <input
                      id="bd-slow-stock-pct"
                      type="number"
                      min={0}
                      max={100}
                      placeholder="e.g. 20"
                      value={input.slowMovingInventoryPct ?? ""}
                      onChange={(e) =>
                        updateField(
                          "slowMovingInventoryPct",
                          parseOptionalNumber(e.target.value)
                        )
                      }
                      className="w-full h-10 px-3 rounded-lg border border-[#CBD5E1] bg-white text-sm"
                    />
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-[#ECE7DC]">
                <button
                  type="button"
                  onClick={() => setWizardStep(1)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#DED8CA] text-xs font-semibold text-[#334155] cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (input.monthlyRevenue === null || input.monthlyRevenue <= 0) {
                      setValidationError(
                        "Please enter your approximate monthly sales in ₹ to continue."
                      );
                      return;
                    }
                    setWizardStep(3);
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0B4437] hover:bg-[#062D24] text-white text-sm font-bold cursor-pointer"
                >
                  <span>Next: Challenges</span>
                  <ArrowRight className="w-4 h-4 text-[#E5C991]" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: BUSINESS CHALLENGES */}
          {wizardStep === 3 && (
            <div className="rounded-2xl bg-white border border-[#DED8CA] p-6 space-y-6">
              <div>
                <p className="text-xs font-semibold text-[#475569] mb-3">
                  Select any issues worrying your business right now:
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {PLAIN_CHALLENGE_OPTIONS.map((ch) => {
                    const active = input.selectedChallenges.includes(ch);
                    return (
                      <button
                        key={ch}
                        type="button"
                        onClick={() => toggleChallenge(ch)}
                        className={`px-4 py-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? "bg-[#0B4437] text-white border-[#0B4437]"
                            : "bg-[#F8F6F0] text-[#1E293B] border-[#DED8CA] hover:border-[#16866B]"
                        }`}
                      >
                        {ch}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="bd-custom-notes"
                  className="block text-xs font-semibold text-[#0F172A] mb-1.5"
                >
                  Anything else you want to fix or improve? (Optional)
                </label>
                <textarea
                  id="bd-custom-notes"
                  rows={3}
                  value={input.customChallenges}
                  onChange={(e) =>
                    updateField("customChallenges", e.target.value)
                  }
                  placeholder="Example: Festival discounts are reducing profit, or evening rush lacks enough staff."
                  className="w-full p-3.5 rounded-xl border border-[#CBD5E1] bg-[#FAF9F5] text-sm text-[#0F172A]"
                />
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[#ECE7DC]">
                <button
                  type="button"
                  onClick={() => setWizardStep(2)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#DED8CA] text-xs font-semibold text-[#334155] cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  onClick={() => setWizardStep(4)}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0B4437] hover:bg-[#062D24] text-white text-sm font-bold cursor-pointer"
                >
                  <span>Next: Review Summary</span>
                  <ArrowRight className="w-4 h-4 text-[#E5C991]" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: REVIEW & ANALYZE */}
          {wizardStep === 4 && (
            <div className="rounded-2xl bg-white border border-[#DED8CA] p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="rounded-xl bg-[#F8F6F0] border border-[#E5DFD2] p-4 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#0B4437] uppercase tracking-wider">
                      Business
                    </span>
                    <button
                      type="button"
                      onClick={() => setWizardStep(1)}
                      className="text-[#0B4437] font-semibold hover:underline cursor-pointer"
                    >
                      Edit
                    </button>
                  </div>
                  <p className="text-sm font-bold text-[#0F172A]">
                    {BUSINESS_TYPE_CARDS.find((c) => c.id === selectedTypeId)
                      ?.label ?? input.businessCategory}
                  </p>
                </div>

                <div className="rounded-xl bg-[#F8F6F0] border border-[#E5DFD2] p-4 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#0B4437] uppercase tracking-wider">
                      Monthly ₹
                    </span>
                    <button
                      type="button"
                      onClick={() => setWizardStep(2)}
                      className="text-[#0B4437] font-semibold hover:underline cursor-pointer"
                    >
                      Edit
                    </button>
                  </div>
                  <p>Sales: {formatINR(input.monthlyRevenue)}</p>
                  <p>
                    Stock/Materials:{" "}
                    {input.productOrServiceCosts !== null
                      ? formatINR(input.productOrServiceCosts)
                      : "Not entered"}
                  </p>
                  <p>
                    Rent/Bills:{" "}
                    {input.operatingExpenses !== null
                      ? formatINR(input.operatingExpenses)
                      : "Not entered"}
                  </p>
                </div>

                <div className="rounded-xl bg-[#F8F6F0] border border-[#E5DFD2] p-4 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#0B4437] uppercase tracking-wider">
                      Challenges
                    </span>
                    <button
                      type="button"
                      onClick={() => setWizardStep(3)}
                      className="text-[#0B4437] font-semibold hover:underline cursor-pointer"
                    >
                      Edit
                    </button>
                  </div>
                  <p className="text-[#334155]">
                    {input.selectedChallenges.length > 0
                      ? input.selectedChallenges.join(", ")
                      : "None selected"}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#ECE7DC]">
                <button
                  type="button"
                  onClick={() => setWizardStep(3)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#DED8CA] text-xs font-semibold text-[#334155] cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Previous</span>
                </button>

                <button
                  type="button"
                  onClick={() => void validateAndRunAnalysis()}
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-[#0B4437] hover:bg-[#062D24] text-white text-sm font-bold shadow-md cursor-pointer"
                >
                  <Check className="w-4 h-4 text-[#E5C991]" />
                  <span>Analyze My Business</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===== 3. COMPLETED ANALYSIS RESULTS ===== */}
      {stage === "results" && (
        <div className="space-y-6">
          {/* Header Banner */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-[#EAF3EF] border border-[#C6DDD4] text-[11px] font-semibold text-[#0B4437]">
                  {input.businessCategory}
                </span>
                {activeSampleLabel && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#F8F6F0] border border-[#E5C991] text-[11px] font-semibold text-[#8A6914]">
                    {activeSampleLabel}
                  </span>
                )}
              </div>
              <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-[#0F172A] mt-2">
                {language === "en"
                  ? "Your Business Health Report"
                  : dict.businessDoctor.title}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setWizardStep(2);
                  setStage("wizard");
                }}
                className="px-3.5 py-2 rounded-lg border border-[#DED8CA] bg-white hover:bg-[#F8F6F0] text-xs font-semibold text-[#0F172A] cursor-pointer"
              >
                Edit Answers
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#DED8CA] bg-white hover:bg-[#F8F6F0] text-xs font-semibold text-[#0B4437] cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print</span>
              </button>
            </div>
          </div>

          {/* Section 1: Your Business at a Glance */}
          <section id="bd-glance" className="space-y-3">
            <h2 className="text-base font-bold text-[#0F172A]">
              Your Business at a Glance
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-2xl bg-white border border-[#DED8CA] p-5">
                <div className="flex items-center gap-2 text-xs text-[#64748B]">
                  <Wallet className="w-4 h-4 text-[#0B4437]" />
                  <span>Monthly Sales</span>
                </div>
                <p className="text-2xl font-extrabold text-[#0F172A] mt-2 tabular-nums">
                  {formatINR(baseline.monthlyRevenue)}
                </p>
                <p className="text-xs text-[#64748B] mt-1">
                  Total customer money coming in each month.
                </p>
              </div>

              <div className="rounded-2xl bg-white border border-[#DED8CA] p-5">
                <div className="flex items-center gap-2 text-xs text-[#64748B]">
                  <TrendingUp className="w-4 h-4 text-[#16866B]" />
                  <span>Monthly Profit / Loss</span>
                </div>
                <p
                  className={`text-2xl font-extrabold mt-2 tabular-nums ${
                    (baseline.netOperatingSurplus ?? 0) >= 0
                      ? "text-[#0B4437]"
                      : "text-red-700"
                  }`}
                >
                  {formatINR(baseline.netOperatingSurplus)}
                </p>
                <p className="text-xs text-[#64748B] mt-1">
                  What stays after stock, rent, bills, and salaries.
                </p>
              </div>

              <div className="rounded-2xl bg-white border border-[#DED8CA] p-5">
                <div className="flex items-center gap-2 text-xs text-[#64748B]">
                  <BarChart3 className="w-4 h-4 text-[#C59B47]" />
                  <span>Profit Margin</span>
                </div>
                <p className="text-2xl font-extrabold text-[#0F172A] mt-2 tabular-nums">
                  {formatPercent(baseline.netOperatingMarginPct)}
                </p>
                <p className="text-xs text-[#64748B] mt-1">
                  Rupees kept as profit per ₹100 of sales.
                </p>
              </div>

              <div className="rounded-2xl bg-white border border-[#DED8CA] p-5">
                <div className="flex items-center gap-2 text-xs text-[#64748B]">
                  <Package className="w-4 h-4 text-[#062D24]" />
                  <span>Total Monthly Costs</span>
                </div>
                <p className="text-2xl font-extrabold text-[#0F172A] mt-2 tabular-nums">
                  {formatINR(baseline.totalTrackedCosts)}
                </p>
                <p className="text-xs text-[#64748B] mt-1">
                  Combined stock purchases, rent/bills &amp; staff cost.
                </p>
              </div>
            </div>
          </section>

          {/* Section 2 & 3: Where Your Money Goes + What Needs Attention */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <section className="lg:col-span-6 rounded-2xl bg-white border border-[#DED8CA] p-6 space-y-4">
              <div>
                <h2 className="text-base font-bold text-[#0F172A]">
                  Where Your Money Goes
                </h2>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Share of monthly spending across goods, bills, and payroll
                </p>
              </div>
              <ExpenseDonutChart
                totalTrackedCosts={baseline.totalTrackedCosts}
                cogs={baseline.productOrServiceCosts}
                opex={baseline.operatingExpenses}
                payroll={baseline.employeeExpenses}
              />
              {expenseAssessment.signals.length > 0 && mode === "advanced" && (
                <div className="pt-3 border-t border-[#ECE7DC] text-xs text-[#475569]">
                  Dominant expense area: {expenseAssessment.signals[0].title}
                </div>
              )}
            </section>

            <section
              id="bd-attention"
              className="lg:col-span-6 rounded-2xl bg-white border border-[#DED8CA] p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#0F172A]">
                  {language === "en"
                    ? "What Needs Attention"
                    : dict.businessDoctor.findingsHeading}
                </h2>
                <span className="text-xs text-[#64748B]">
                  {riskAssessment.findings.length} checks
                </span>
              </div>

              <div className="space-y-3">
                {riskAssessment.findings.map((finding) => (
                  <div
                    key={finding.id}
                    className="rounded-xl bg-[#F8F6F0] border border-[#E5DFD2] p-4 space-y-1.5"
                  >
                    <div className="flex items-start gap-2.5">
                      {finding.severity === "critical" ||
                      finding.severity === "high" ? (
                        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4 text-[#0B4437] shrink-0 mt-0.5" />
                      )}
                      <div>
                        <p className="text-sm font-bold text-[#0F172A]">
                          {finding.title}
                        </p>
                        <p className="text-xs text-[#475569] mt-0.5 leading-relaxed">
                          {finding.summary}
                        </p>
                      </div>
                    </div>
                    {mode === "advanced" && (
                      <ExpandableDisclosure label="Calculation basis & limits">
                        <ul className="list-disc pl-4 space-y-1">
                          {finding.supportingEvidence.map((ev, i) => (
                            <li key={i}>{ev}</li>
                          ))}
                        </ul>
                      </ExpandableDisclosure>
                    )}
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Section 4: How You Can Improve */}
          <section
            id="bd-improve"
            className="rounded-2xl bg-white border border-[#DED8CA] p-6 space-y-4"
          >
            <h2 className="text-base font-bold text-[#0F172A]">
              How You Can Improve
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {recommendationOutput.recommendations.map((rec) => (
                <div
                  key={rec.id}
                  className="rounded-xl bg-[#F8F6F0] border border-[#E5DFD2] p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-[#0F172A]">
                      {rec.title}
                    </h3>
                    <span className="px-2 py-0.5 rounded bg-white border border-[#DED8CA] text-[10px] font-bold uppercase text-[#0B4437]">
                      {rec.priority}
                    </span>
                  </div>
                  <p className="text-xs text-[#475569] leading-relaxed">
                    {rec.plainSummary}
                  </p>
                  <p className="text-xs font-semibold text-[#0B4437]">
                    First step: {rec.firstConcreteStep}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Section 5 & 6: Your Next 30 Days + Your 90-Day Action Plan */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <section className="lg:col-span-5 rounded-2xl bg-gradient-to-br from-[#062D24] to-[#0B4437] text-white p-6 space-y-4">
              <div className="flex items-center gap-2 text-[#E5C991]">
                <Calendar className="w-4 h-4" />
                <h2 className="text-base font-bold text-white">
                  Your Next 30 Days
                </h2>
              </div>
              <p className="text-xs text-[#D5E6DF]">
                Immediate practical priorities based on your current numbers:
              </p>
              <div className="space-y-3">
                {next30DaysSteps.map((step, i) => (
                  <div
                    key={step.actionTitle}
                    className="rounded-xl bg-[#062D24]/70 border border-[#1E6A57] p-3.5"
                  >
                    <p className="text-xs font-bold text-[#E5C991]">
                      Priority {i + 1} · {step.horizon}
                    </p>
                    <p className="text-sm font-semibold text-white mt-0.5">
                      {step.actionTitle}
                    </p>
                    <p className="text-xs text-[#C6DDD4] mt-1">
                      {step.plainDetail}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section
              id="bd-action-90"
              className="lg:col-span-7 rounded-2xl bg-white border border-[#DED8CA] p-6 space-y-4"
            >
              <h2 className="text-base font-bold text-[#0F172A]">
                Your 90-Day Action Plan
              </h2>
              <div className="space-y-3">
                {recommendationOutput.actionPlan.map((step, idx) => (
                  <div
                    key={`${step.actionTitle}-${idx}`}
                    className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F8F6F0] border border-[#E5DFD2]"
                  >
                    <span className="w-6 h-6 rounded-full bg-[#0B4437] text-[#E5C991] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#16866B]">
                        {step.horizon}
                      </span>
                      <p className="text-sm font-bold text-[#0F172A]">
                        {step.actionTitle}
                      </p>
                      <p className="text-xs text-[#475569] mt-0.5">
                        {step.plainDetail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Section: Report Transparency & Reset */}
          <section
            id="bd-report-summary"
            className="rounded-2xl bg-white border border-[#DED8CA] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#475569]"
          >
            <div>
              <p className="font-bold text-[#0F172A]">
                Transparent Methodology &amp; AI Disclaimer
              </p>
              <p className="mt-0.5">
                All profit, margin, and cost ratios are exact arithmetic on your entered numbers. Guidance uses deterministic SMB domain rules rather than licensed financial, tax, or legal advice.{" "}
                <Link href="/ai-disclaimer" className="font-semibold text-[#0B4437] underline">
                  Read AI Disclaimer
                </Link>{" "}
                ·{" "}
                <Link href="/data-privacy" className="font-semibold text-[#0B4437] underline">
                  Data &amp; File Privacy
                </Link>
              </p>
            </div>
            <button
              type="button"
              onClick={startFreshAnalysis}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#DED8CA] hover:bg-[#F8F6F0] text-[#0B4437] font-semibold shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Start Fresh</span>
            </button>
          </section>
        </div>
      )}
    </WorkspaceShell>
  );
}
