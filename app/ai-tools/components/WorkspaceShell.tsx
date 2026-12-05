"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Lock,
  Menu,
  TrendingUp,
  X,
} from "lucide-react";
import { AI_TOOLS_I18N, type AIToolsLanguage } from "../../lib/ai-tools/i18n";

export type WorkspaceComplexityMode = "simple" | "advanced";

export interface WorkspaceNavSection {
  id: string;
  label: string;
  icon?: React.ReactNode;
  active?: boolean;
  onSelect?: () => void;
}

interface WorkspaceShellProps {
  activeProduct: "business-doctor" | "profit-intelligence";
  breadcrumbLabel: string;
  mode: WorkspaceComplexityMode;
  onModeChange: (mode: WorkspaceComplexityMode) => void;
  language: AIToolsLanguage;
  onLanguageChange: (lang: AIToolsLanguage) => void;
  consentAccepted: boolean;
  onConsentChange: (accepted: boolean) => void;
  sections: WorkspaceNavSection[];
  headerActions?: React.ReactNode;
  children: React.ReactNode;
}

export function WorkspaceShell({
  activeProduct,
  breadcrumbLabel,
  mode,
  onModeChange,
  language,
  onLanguageChange,
  consentAccepted,
  onConsentChange,
  sections,
  headerActions,
  children,
}: WorkspaceShellProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);

  const dict = AI_TOOLS_I18N[language];
  const isTamil = language === "ta";

  const productLinks = [
    {
      id: "business-doctor" as const,
      name: "Business Doctor AI",
      href: "/ai-tools/business-doctor/app",
      icon: Activity,
    },
    {
      id: "profit-intelligence" as const,
      name: "Profit Intelligence AI",
      href: "/ai-tools/profit-intelligence/app",
      icon: TrendingUp,
    },
  ];

  const handleSectionClick = (sec: WorkspaceNavSection) => {
    setMobileNavOpen(false);
    if (sec.onSelect) {
      sec.onSelect();
      return;
    }
    const el = document.getElementById(sec.id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div
      className={`min-h-[100dvh] w-full flex bg-[#F6F8F7] text-[#111827] ${
        isTamil ? "font-tamil leading-[1.6]" : "font-inter"
      }`}
    >
      {/* ===== DEEP FOREST GREEN DESKTOP SIDEBAR (#082F29) ===== */}
      <aside
        aria-label="Workspace sidebar"
        className={`hidden lg:flex flex-col shrink-0 bg-[#082F29] text-white border-r border-[#12453B] transition-all duration-200 sticky top-0 h-[100dvh] ${
          sidebarCollapsed ? "w-[70px]" : "w-[252px]"
        }`}
      >
        {/* Brand Top */}
        <div className="h-14 px-3.5 border-b border-[#14473D] flex items-center justify-between gap-2 shrink-0">
          <Link
            href="/ai-tools"
            className="flex items-center gap-2.5 min-w-0 focus:outline-none"
          >
            <span className="w-7 h-7 rounded-md bg-[#E4CFA0] text-[#082F29] text-xs font-extrabold flex items-center justify-center shrink-0">
              W
            </span>
            {!sidebarCollapsed && (
              <span className="min-w-0">
                <span className="block text-[13px] font-bold tracking-tight text-white leading-none">
                  WISDO TECH
                </span>
                <span className="block text-[10.5px] text-[#9CC0B4] mt-1 leading-none">
                  AI Tools
                </span>
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setSidebarCollapsed((c) => !c)}
            aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="w-7 h-7 rounded-md text-[#9CC0B4] hover:text-white hover:bg-[#10463B] flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            {sidebarCollapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Product Switcher */}
        <div className="p-2.5 border-b border-[#14473D] space-y-1">
          {productLinks.map((item) => {
            const Icon = item.icon;
            const active = activeProduct === item.id;
            return (
              <Link
                key={item.id}
                href={item.href}
                title={item.name}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[13px] transition-colors ${
                  active
                    ? "bg-[#0F5A48] text-white font-semibold"
                    : "text-[#B8D4CA] hover:bg-[#0D4036] hover:text-white font-medium"
                } ${sidebarCollapsed ? "justify-center" : ""}`}
              >
                <Icon className="w-4 h-4 shrink-0 text-[#E4CFA0]" />
                {!sidebarCollapsed && <span className="truncate">{item.name}</span>}
              </Link>
            );
          })}
        </div>

        {/* Active Workspace Sections */}
        <nav
          aria-label="Workspace sections"
          className="flex-1 overflow-y-auto p-2.5 space-y-1"
        >
          {sections.map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => handleSectionClick(sec)}
              title={sec.label}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors cursor-pointer ${
                sec.active
                  ? "bg-[#0D473A] text-white font-semibold"
                  : "text-[#A9C7BD] hover:text-white hover:bg-[#0C3B32]"
              } ${sidebarCollapsed ? "justify-center" : "text-left"}`}
            >
              {sec.icon && <span className="shrink-0">{sec.icon}</span>}
              {!sidebarCollapsed && <span className="truncate">{sec.label}</span>}
            </button>
          ))}
        </nav>

        {/* Bottom Settings: Mode + Language + Back */}
        <div className="p-3 border-t border-[#14473D] space-y-3 shrink-0">
          {!sidebarCollapsed && (
            <>
              <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#05221D] p-1 border border-[#14473D]">
                <button
                  type="button"
                  onClick={() => onModeChange("simple")}
                  className={`py-1 rounded text-[11px] font-medium cursor-pointer ${
                    mode === "simple"
                      ? "bg-[#0F5A48] text-white"
                      : "text-[#9CC0B4] hover:text-white"
                  }`}
                >
                  {dict.modeSimple}
                </button>
                <button
                  type="button"
                  onClick={() => onModeChange("advanced")}
                  className={`py-1 rounded text-[11px] font-medium cursor-pointer ${
                    mode === "advanced"
                      ? "bg-[#0F5A48] text-white"
                      : "text-[#9CC0B4] hover:text-white"
                  }`}
                >
                  Advanced
                </button>
              </div>

              <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#05221D] p-1 border border-[#14473D]">
                {(["en", "ta", "tanglish"] as AIToolsLanguage[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => onLanguageChange(code)}
                    className={`py-1 rounded text-[11px] font-medium cursor-pointer ${
                      language === code
                        ? "bg-[#E4CFA0] text-[#082F29] font-semibold"
                        : "text-[#9CC0B4] hover:text-white"
                    }`}
                  >
                    {code === "en" ? "EN" : code === "ta" ? "தமிழ்" : "Tanglish"}
                  </button>
                ))}
              </div>
            </>
          )}

          <div className="space-y-1">
            <Link
              href={
                activeProduct === "business-doctor"
                  ? "/ai-tools/business-doctor"
                  : "/ai-tools/profit-intelligence"
              }
              className={`flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs text-[#B8D4CA] hover:text-white hover:bg-[#0D4036] ${
                sidebarCollapsed ? "justify-center" : ""
              }`}
            >
              <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
              {!sidebarCollapsed && <span>Product Overview</span>}
            </Link>
            {!sidebarCollapsed && (
              <Link
                href="/"
                className="block px-2.5 py-1 text-[11.5px] text-[#84AA9E] hover:text-white"
              >
                Back to Website
              </Link>
            )}
          </div>
        </div>
      </aside>

      {/* ===== MOBILE NAVIGATION DRAWER ===== */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-[130] lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#082F29]/45"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Workspace mobile navigation"
            className="relative z-10 w-[84%] max-w-[300px] h-full bg-[#082F29] text-white border-r border-[#14473D] flex flex-col justify-between overflow-y-auto"
          >
            <div>
              <div className="h-14 px-4 border-b border-[#14473D] flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-md bg-[#E4CFA0] text-[#082F29] text-xs font-extrabold flex items-center justify-center">
                    W
                  </span>
                  <span className="text-sm font-bold text-white">
                    WISDO AI Tools
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  aria-label="Close workspace menu"
                  className="w-8 h-8 rounded-md text-[#B8D4CA] hover:bg-[#0D4036] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-3 border-b border-[#14473D] space-y-1">
                <p className="px-2 py-1 text-[10.5px] font-semibold uppercase tracking-wider text-[#84AA9E]">
                  Products
                </p>
                {productLinks.map((item) => {
                  const Icon = item.icon;
                  const active = activeProduct === item.id;
                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      onClick={() => setMobileNavOpen(false)}
                      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm ${
                        active
                          ? "bg-[#0F5A48] text-white font-semibold"
                          : "text-[#B8D4CA]"
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0 text-[#E4CFA0]" />
                      <span>{item.name}</span>
                    </Link>
                  );
                })}
              </div>

              <div className="p-3 border-b border-[#14473D] space-y-1">
                <p className="px-2 py-1 text-[10.5px] font-semibold uppercase tracking-wider text-[#84AA9E]">
                  Sections
                </p>
                {sections.map((sec) => (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => handleSectionClick(sec)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2 ${
                      sec.active
                        ? "bg-[#0D473A] text-white font-semibold"
                        : "text-[#B8D4CA]"
                    }`}
                  >
                    {sec.icon}
                    <span>{sec.label}</span>
                  </button>
                ))}
              </div>

              <div className="p-4 space-y-3">
                <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#05221D] p-1 border border-[#14473D]">
                  <button
                    type="button"
                    onClick={() => onModeChange("simple")}
                    className={`py-1.5 rounded text-xs font-medium cursor-pointer ${
                      mode === "simple" ? "bg-[#0F5A48] text-white" : "text-[#9CC0B4]"
                    }`}
                  >
                    {dict.modeSimple}
                  </button>
                  <button
                    type="button"
                    onClick={() => onModeChange("advanced")}
                    className={`py-1.5 rounded text-xs font-medium cursor-pointer ${
                      mode === "advanced" ? "bg-[#0F5A48] text-white" : "text-[#9CC0B4]"
                    }`}
                  >
                    Advanced
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#05221D] p-1 border border-[#14473D]">
                  {(["en", "ta", "tanglish"] as AIToolsLanguage[]).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => onLanguageChange(code)}
                      className={`py-1.5 rounded text-xs font-medium cursor-pointer ${
                        language === code
                          ? "bg-[#E4CFA0] text-[#082F29] font-semibold"
                          : "text-[#9CC0B4]"
                      }`}
                    >
                      {code === "en" ? "EN" : code === "ta" ? "தமிழ்" : "Tanglish"}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-[#14473D] space-y-2 text-xs">
              <Link
                href="/ai-tools"
                className="flex items-center gap-2 text-[#B8D4CA] hover:text-white"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>AI Tools Hub</span>
              </Link>
              <Link href="/" className="block text-[#84AA9E] hover:text-white">
                Back to Website
              </Link>
            </div>
          </aside>
        </div>
      )}

      {/* ===== MAIN WORKSPACE COLUMN ===== */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Compact Breadcrumb & Action Top Header */}
        <header className="sticky top-0 z-30 h-14 bg-white border-b border-[#E5E7EB] px-3 sm:px-6 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open workspace navigation"
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#E5E7EB] bg-white text-[#111827] hover:bg-[#F6F8F7] shrink-0 cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>

            <nav
              aria-label="Workspace breadcrumb"
              className="flex items-center gap-1.5 text-xs sm:text-[13px] min-w-0"
            >
              <Link
                href="/ai-tools"
                className="hidden sm:inline text-[#64748B] hover:text-[#111827] shrink-0"
              >
                AI Tools
              </Link>
              <span className="hidden sm:inline text-[#94A3B8]">›</span>
              <span className="font-semibold text-[#111827] truncate">
                {breadcrumbLabel}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {headerActions}

            <div className="relative">
              <button
                type="button"
                onClick={() => setPrivacyOpen((p) => !p)}
                aria-expanded={privacyOpen}
                aria-label="Session privacy status"
                className={`inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                  consentAccepted
                    ? "bg-[#EDF5F1] border-[#C6DFD3] text-[#064E3B]"
                    : "bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]"
                }`}
              >
                <Lock className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">Session-Local</span>
              </button>

              {privacyOpen && (
                <div
                  role="dialog"
                  aria-label="Session privacy details"
                  className="absolute right-0 mt-2 w-72 rounded-xl bg-white border border-[#E5E7EB] shadow-lg p-4 z-50 text-left space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#111827]">
                      Your data stays private
                    </span>
                    <button
                      type="button"
                      onClick={() => setPrivacyOpen(false)}
                      className="text-[#64748B] hover:text-[#111827] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-xs text-[#64748B] leading-relaxed">
                    Inputs stay inside your current browser session and are never transmitted or stored.
                  </p>
                  <label className="flex items-center gap-2 text-xs font-medium text-[#111827] cursor-pointer pt-2 border-t border-[#E5E7EB]">
                    <input
                      type="checkbox"
                      checked={consentAccepted}
                      onChange={(e) => onConsentChange(e.target.checked)}
                      className="w-4 h-4 accent-[#064E3B] rounded cursor-pointer"
                    />
                    <span>Allow local browser calculations</span>
                  </label>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Mobile Mode & Language Strip */}
        <div className="lg:hidden bg-white border-b border-[#E5E7EB] px-3 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-lg bg-[#F6F8F7] border border-[#E5E7EB] p-0.5">
            <button
              type="button"
              onClick={() => onModeChange("simple")}
              className={`px-2 py-1 rounded text-[11px] font-medium cursor-pointer ${
                mode === "simple" ? "bg-white text-[#111827]" : "text-[#64748B]"
              }`}
            >
              {dict.modeSimple}
            </button>
            <button
              type="button"
              onClick={() => onModeChange("advanced")}
              className={`px-2 py-1 rounded text-[11px] font-medium cursor-pointer ${
                mode === "advanced" ? "bg-white text-[#111827]" : "text-[#64748B]"
              }`}
            >
              Advanced
            </button>
          </div>

          <div className="inline-flex rounded-lg bg-[#F6F8F7] border border-[#E5E7EB] p-0.5">
            {(["en", "ta", "tanglish"] as AIToolsLanguage[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => onLanguageChange(code)}
                className={`px-2 py-1 rounded text-[11px] font-medium cursor-pointer ${
                  language === code ? "bg-white text-[#111827]" : "text-[#64748B]"
                }`}
              >
                {code === "en" ? "EN" : code === "ta" ? "தமிழ்" : "Tanglish"}
              </button>
            ))}
          </div>
        </div>

        {/* Main Workspace Body — Generous bottom clearance for GENESIS */}
        <div className="flex-1 w-full px-4 sm:px-6 lg:px-8 py-6 pb-32 lg:pb-16">
          <div className="max-w-[1440px] mx-auto">{children}</div>
        </div>
      </div>
    </div>
  );
}
