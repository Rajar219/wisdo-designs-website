"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  CreditCard,
  Lock,
  ShieldCheck,
  Sliders,
} from "lucide-react";
import type { AIToolDefinition } from "../../lib/ai-tools/registry";
import {
  COMMERCIAL_TIERS,
  getCommercialPlatformState,
} from "../../lib/ai-tools/entitlements";
import {
  isAdsSystemEnabled,
  ROUTE_AD_POLICIES,
} from "../../lib/ai-tools/platform/ads-config";
import {
  DEFAULT_GATEWAY_POLICIES,
  WORKER_GATEWAY_CONFIG,
} from "../../lib/ai-tools/platform/gateway-contract";

interface AdminConsolePreviewProps {
  tools: AIToolDefinition[];
  summary: {
    totalTools: number;
    liveCount: number;
    interactivePreviewCount: number;
    comingSoonCount: number;
  };
}

export function AdminConsolePreview({
  tools,
  summary,
}: AdminConsolePreviewProps) {
  const [activeTab, setActiveTab] = useState<
    "tools" | "commercial" | "policies"
  >("tools");
  const [simulatedDisabledIds, setSimulatedDisabledIds] = useState<
    Record<string, boolean>
  >({});

  const platformState = getCommercialPlatformState();
  const adsActive = isAdsSystemEnabled();

  const toggleSimulatedKillSwitch = (id: string) => {
    setSimulatedDisabledIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const disabledCount = useMemo(
    () => Object.values(simulatedDisabledIds).filter(Boolean).length,
    [simulatedDisabledIds]
  );

  return (
    <div className="min-h-[100dvh] w-full flex bg-[#F8F6F0] text-[#111827] font-inter">
      {/* Forest Green Admin Sidebar */}
      <aside className="hidden lg:flex flex-col w-[248px] shrink-0 bg-[#062D24] text-white border-r border-[#165947] sticky top-0 h-[100dvh]">
        <div className="h-14 px-4 border-b border-[#165947] flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-md bg-[#E5C991] text-[#062D24] text-xs font-extrabold flex items-center justify-center shrink-0">
            W
          </span>
          <div>
            <span className="block text-[13px] font-bold tracking-tight leading-none">
              WISDO ADMIN
            </span>
            <span className="block text-[10.5px] text-[#B9D4CA] mt-1 leading-none">
              Governance Preview
            </span>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {[
            { id: "tools" as const, label: "36-Tool Governance", icon: Sliders },
            {
              id: "commercial" as const,
              label: "Plans, Credits & Ads",
              icon: CreditCard,
            },
            {
              id: "policies" as const,
              label: "Gateway & Audit Schema",
              icon: ShieldCheck,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[13px] transition-colors cursor-pointer ${
                  activeTab === item.id
                    ? "bg-[#0B4437] text-white font-semibold"
                    : "text-[#D5E6DF] hover:bg-[#0B4437] hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4 text-[#E5C991] shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#165947]">
          <Link
            href="/ai-tools"
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-[#B9D4CA] hover:text-white hover:bg-[#0B4437]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to AI Tools</span>
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 h-14 bg-white border-b border-[#E5E7EB] px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-[#64748B]">
            <Link href="/ai-tools" className="hover:text-[#0B4437] font-medium">
              AI Tools
            </Link>
            <span>›</span>
            <span className="font-semibold text-[#111827]">
              Platform Governance Console
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-[11px] font-semibold text-amber-900">
            <Lock className="w-3 h-3" />
            <span>Read-Only Preview</span>
          </span>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-24 max-w-[1320px] w-full mx-auto space-y-6">
          {/* Security Notice Banner */}
          <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-4 flex items-start gap-3">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-950 space-y-1">
              <p className="font-semibold">
                Read-Only Governance Preview — Server RBAC Required for Production Mutations
              </p>
              <p className="text-amber-900/90 leading-relaxed">
                This console reflects the platform registry, entitlement boundaries, gateway rate-limit contracts, and ad-exclusion rules. No live user PII, files, or financial figures are stored or visible here. Live database writes require server-verified{" "}
                <code className="px-1 py-0.5 rounded bg-amber-100">admin</code>{" "}
                role authorization via <code className="px-1 py-0.5 rounded bg-amber-100">requireAdminSession()</code>.
              </p>
            </div>
          </div>

          {/* Mobile Tab Switcher */}
          <div className="flex lg:hidden gap-2 overflow-x-auto pb-1">
            {[
              { id: "tools" as const, label: "Tool Matrix" },
              { id: "commercial" as const, label: "Plans & Ads" },
              { id: "policies" as const, label: "Gateway & Audit" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border whitespace-nowrap ${
                  activeTab === t.id
                    ? "bg-[#0B4437] text-white border-[#0B4437]"
                    : "bg-white text-[#334155] border-[#E5E7EB]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Summary KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl bg-white border border-[#E5E7EB] p-4">
              <p className="text-[11px] font-medium text-[#64748B]">
                Registered Tools
              </p>
              <p className="text-2xl font-bold text-[#111827] mt-1">
                {summary.totalTools}
              </p>
              <p className="text-[11px] text-[#0B4437] mt-1">
                7 categories configured
              </p>
            </div>
            <div className="rounded-xl bg-white border border-[#E5E7EB] p-4">
              <p className="text-[11px] font-medium text-[#64748B]">
                Active Modules
              </p>
              <p className="text-2xl font-bold text-[#111827] mt-1">
                {summary.liveCount + summary.interactivePreviewCount}
              </p>
              <p className="text-[11px] text-[#475569] mt-1">
                {summary.liveCount} Batch A + {summary.interactivePreviewCount} BI
              </p>
            </div>
            <div className="rounded-xl bg-white border border-[#E5E7EB] p-4">
              <p className="text-[11px] font-medium text-[#64748B]">
                Payment Gateways
              </p>
              <p className="text-2xl font-bold text-[#111827] mt-1">
                {platformState.paymentsActive ? "Active" : "Disabled"}
              </p>
              <p className="text-[11px] text-[#475569] mt-1">
                Open free preview mode
              </p>
            </div>
            <div className="rounded-xl bg-white border border-[#E5E7EB] p-4">
              <p className="text-[11px] font-medium text-[#64748B]">
                Ad Network Flag
              </p>
              <p className="text-2xl font-bold text-[#111827] mt-1">
                {adsActive ? "Enabled" : "Off"}
              </p>
              <p className="text-[11px] text-[#475569] mt-1">
                NEXT_PUBLIC_WISDO_ADS_ENABLED
              </p>
            </div>
          </div>

          {activeTab === "tools" && (
            <section className="rounded-2xl bg-white border border-[#E5E7EB] overflow-hidden">
              <div className="px-5 py-4 border-b border-[#E5E7EB] flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-[#111827]">
                    Tool Registry &amp; Emergency Disable Switch Preview
                  </h2>
                  <p className="text-xs text-[#64748B]">
                    Toggle states below are simulated locally to verify kill-switch UX ({disabledCount} simulated off).
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs text-[#0B4437] font-medium">
                  <Activity className="w-3.5 h-3.5" />
                  <span>All Batch A runtimes browser-local</span>
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#FAF8F3] border-b border-[#E5E7EB] text-[#475569]">
                      <th className="py-2.5 px-4 font-semibold">Tool</th>
                      <th className="py-2.5 px-4 font-semibold">Category</th>
                      <th className="py-2.5 px-4 font-semibold">Batch</th>
                      <th className="py-2.5 px-4 font-semibold">Status</th>
                      <th className="py-2.5 px-4 font-semibold">Runtime</th>
                      <th className="py-2.5 px-4 font-semibold">Indexable</th>
                      <th className="py-2.5 px-4 font-semibold text-right">
                        Kill Switch (Sim)
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9]">
                    {tools.map((tool) => {
                      const simOff = Boolean(simulatedDisabledIds[tool.id]);
                      return (
                        <tr
                          key={tool.id}
                          className={simOff ? "bg-red-50/40" : "hover:bg-[#FAF8F3]/60"}
                        >
                          <td className="py-2.5 px-4 font-semibold text-[#111827]">
                            {tool.name}
                          </td>
                          <td className="py-2.5 px-4 text-[#475569]">
                            {tool.category}
                          </td>
                          <td className="py-2.5 px-4 text-[#475569]">
                            Batch {tool.batch}
                          </td>
                          <td className="py-2.5 px-4">
                            <span
                              className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                                tool.status === "live"
                                  ? "bg-[#EAF3EF] text-[#0B4437]"
                                  : tool.status === "interactive_preview"
                                    ? "bg-[#EAF3EF] text-[#0B4437]"
                                    : "bg-slate-100 text-slate-600"
                              }`}
                            >
                              {tool.status}
                            </span>
                          </td>
                          <td className="py-2.5 px-4 text-[#475569]">
                            {tool.runtime}
                          </td>
                          <td className="py-2.5 px-4 text-[#475569]">
                            {tool.indexable ? "Yes" : "noindex"}
                          </td>
                          <td className="py-2.5 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => toggleSimulatedKillSwitch(tool.id)}
                              className={`px-2.5 py-1 rounded border text-[11px] font-semibold cursor-pointer ${
                                simOff
                                  ? "bg-red-600 text-white border-red-600"
                                  : "bg-white text-[#334155] border-[#D1D5DB] hover:border-[#0B4437]"
                              }`}
                            >
                              {simOff ? "Paused (Sim)" : "Enabled"}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {activeTab === "commercial" && (
            <div className="space-y-6">
              <section className="rounded-2xl bg-white border border-[#E5E7EB] p-5 space-y-4">
                <h2 className="text-sm font-bold text-[#111827]">
                  Commercial Tier Definitions (Inactive Preview Contract)
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {COMMERCIAL_TIERS.map((tier) => (
                    <div
                      key={tier.id}
                      className="rounded-xl border border-[#E5E7EB] bg-[#FAF8F3] p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-[#111827]">
                          {tier.name}
                        </span>
                        <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded bg-white border border-[#E5E7EB] text-[#0B4437]">
                          {tier.plannedPriceLabel}
                        </span>
                      </div>
                      <p className="text-xs text-[#475569]">{tier.tagline}</p>
                      <div className="pt-2 border-t border-[#E5E7EB] text-[11px] text-[#334155] space-y-1">
                        <p>Max File: {tier.limits.maxFileSizeMb} MB</p>
                        <p>Max Batch: {tier.limits.maxBatchFiles} files</p>
                        <p>Monthly Credits: {tier.limits.monthlyAiCredits}</p>
                        <p>Ad-Free: {tier.limits.adFree ? "Yes" : "No"}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-2xl bg-white border border-[#E5E7EB] p-5 space-y-3">
                <h2 className="text-sm font-bold text-[#111827]">
                  Route Ad Eligibility Policies
                </h2>
                <div className="divide-y divide-[#F1F5F9] text-xs">
                  {ROUTE_AD_POLICIES.map((pol) => (
                    <div
                      key={pol.routePattern}
                      className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div>
                        <code className="font-semibold text-[#111827]">
                          {pol.routePattern}
                        </code>
                        <p className="text-[#64748B] mt-0.5">{pol.reason}</p>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold self-start ${
                          pol.allowAds
                            ? "bg-emerald-50 text-[#0B4437]"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {pol.allowAds ? "Eligible (when enabled)" : "Strictly Ad-Free"}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {activeTab === "policies" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <section className="rounded-2xl bg-white border border-[#E5E7EB] p-5 space-y-3">
                <h2 className="text-sm font-bold text-[#111827]">
                  API Gateway Rate-Limit &amp; Worker Contract
                </h2>
                <p className="text-xs text-[#64748B]">
                  Timeout: {WORKER_GATEWAY_CONFIG.requestTimeoutMs} ms · Max retries:{" "}
                  {WORKER_GATEWAY_CONFIG.maxRetries} · Header:{" "}
                  <code>{WORKER_GATEWAY_CONFIG.idempotencyHeader}</code> · Cache:{" "}
                  <code>{WORKER_GATEWAY_CONFIG.cacheControlHeader}</code>
                </p>
                <div className="divide-y divide-[#F1F5F9] text-xs">
                  {Object.entries(DEFAULT_GATEWAY_POLICIES).map(([key, val]) => (
                    <div key={key} className="py-2.5 flex justify-between gap-3">
                      <div>
                        <p className="font-semibold text-[#111827]">{key}</p>
                        <p className="text-[#64748B]">
                          Scope: {val.scope} · Burst: {val.burstAllowance}
                        </p>
                      </div>
                      <div className="text-right text-[#334155]">
                        <p>{val.requestsPerMinute} req/min</p>
                        <p>{val.maxConcurrentJobs} concurrent jobs</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-2xl bg-white border border-[#E5E7EB] p-5 space-y-3">
                <h2 className="text-sm font-bold text-[#111827]">
                  Anonymous Telemetry &amp; Audit Schema
                </h2>
                <p className="text-xs text-[#475569] leading-relaxed">
                  Future PostgreSQL persistence separates immutable usage ledgers, admin audit logs, and ephemeral file jobs. Admin metrics only aggregate counts, error codes, and latency percentiles—never filenames, document bytes, or financial inputs.
                </p>
                <ul className="text-xs text-[#334155] space-y-1.5 list-disc pl-5">
                  <li>
                    <code>users</code>, <code>sessions</code> — RBAC identities (`free_user`, `paid_subscriber`, `admin`)
                  </li>
                  <li>
                    <code>subscriptions</code>, <code>credit_ledgers</code> — server-verified billing &amp; atomic credit decrements
                  </li>
                  <li>
                    <code>usage_events</code> — anonymous tool count, outcome code, duration ms
                  </li>
                  <li>
                    <code>tool_configs</code>, <code>ad_policies</code>, <code>audit_logs</code> — admin governance &amp; kill switches
                  </li>
                </ul>
              </section>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
