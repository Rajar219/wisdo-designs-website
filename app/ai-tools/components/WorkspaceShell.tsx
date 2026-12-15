"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  HelpCircle,
  Home,
  LayoutGrid,
  Lock,
  Menu,
  TrendingUp,
  X,
} from "lucide-react";
import { AI_TOOLS_I18N, type AIToolsLanguage } from "../../lib/ai-tools/i18n";
import { WISDO_CONTACT } from "../../lib/contact-config";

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
  hasAnalysis?: boolean;
  helpTitle?: string;
  helpDescription?: string;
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
  hasAnalysis = true,
  helpTitle = "Private Session-Local Guidance",
  helpDescription = "Everything you enter is computed directly inside your browser session without uploading your business records or financial figures.",
  headerActions,
  children,
}: WorkspaceShellProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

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

  const ProductIcon = activeProduct === "business-doctor" ? Activity : TrendingUp;
  const showCurrentAnalysisGroup = hasAnalysis && sections.length > 0;

  return (
    <div
      className={`min-h-[100dvh] w-full flex bg-[#F8F6F0] text-[#0F172A] ${
        isTamil ? "font-tamil leading-[1.6]" : "font-inter"
      }`}
    >
      {/* ===== DEEP FOREST GREEN DESKTOP SIDEBAR (#062D24) ===== */}
      <aside
        aria-label="Workspace sidebar"
        className={`hidden lg:flex flex-col shrink-0 bg-[#062D24] text-[#F8F6F0] border-r border-[#144E3F] transition-all duration-200 sticky top-0 h-[100dvh] ${
          sidebarCollapsed ? "w-[74px]" : "w-[264px]"
        }`}
      >
        {/* Original WISDO TECH Logo Top Bar */}
        <div className="h-16 px-3.5 border-b border-[#144E3F] flex items-center justify-between gap-2 shrink-0">
          <Link
            href="/"
            title="WISDO TECH Home"
            className={`flex items-center gap-2.5 min-w-0 focus:outline-none ${
              sidebarCollapsed ? "justify-center" : ""
            }`}
          >
            <span className="inline-flex items-center justify-center rounded-lg bg-white px-2 py-1 shadow-xs shrink-0">
              <Image
                src="/logo-transparent.png"
                alt="WISDO TECH"
                width={100}
                height={52}
                priority
                className={sidebarCollapsed ? "h-5 w-auto object-contain" : "h-7 w-auto object-contain"}
              />
            </span>
            {!sidebarCollapsed && (
              <span className="min-w-0">
                <span className="block text-[12px] font-bold tracking-tight text-white leading-none">
                  WISDO TECH
                </span>
                <span className="block text-[10px] font-medium text-[#E5C991] mt-1 leading-none">
                  AI Tools Suite
                </span>
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setSidebarCollapsed((c) => !c)}
            aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="w-7 h-7 rounded-md text-[#B9D4CA] hover:text-white hover:bg-[#0B4437] flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            {sidebarCollapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Organized Navigation Groups */}
        <div className="flex-1 overflow-y-auto p-3 space-y-5">
          {/* Group 1: MAIN NAVIGATION */}
          <div>
            {!sidebarCollapsed && (
              <p className="px-3 mb-1.5 text-[10px] font-bold tracking-[0.14em] uppercase text-[#93B8AC]">
                Main Navigation
              </p>
            )}
            <div className="space-y-0.5">
              <Link
                href="/"
                title="Home"
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] text-[#D5E6DF] hover:bg-[#0B4437] hover:text-white transition-colors ${
                  sidebarCollapsed ? "justify-center" : ""
                }`}
              >
                <Home className="w-4 h-4 shrink-0 text-[#E5C991]" />
                {!sidebarCollapsed && <span>Home</span>}
              </Link>
              <Link
                href="/ai-tools"
                title="All AI Tools"
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] text-[#D5E6DF] hover:bg-[#0B4437] hover:text-white transition-colors ${
                  sidebarCollapsed ? "justify-center" : ""
                }`}
              >
                <LayoutGrid className="w-4 h-4 shrink-0 text-[#E5C991]" />
                {!sidebarCollapsed && <span>All AI Tools</span>}
              </Link>
            </div>
          </div>

          {/* Group 2: BUSINESS TOOLS */}
          <div>
            {!sidebarCollapsed && (
              <p className="px-3 mb-1.5 text-[10px] font-bold tracking-[0.14em] uppercase text-[#93B8AC]">
                Business Tools
              </p>
            )}
            <div className="space-y-1">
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
                        ? "bg-[#0B4437] text-white font-semibold border border-[#1E6A57]"
                        : "text-[#C6DDD4] hover:bg-[#0B4437]/70 hover:text-white font-medium"
                    } ${sidebarCollapsed ? "justify-center" : ""}`}
                  >
                    <Icon className="w-4 h-4 shrink-0 text-[#E5C991]" />
                    {!sidebarCollapsed && (
                      <span className="truncate">{item.name}</span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Group 3: CURRENT ANALYSIS (Visible only when analysis exists) */}
          {showCurrentAnalysisGroup && (
            <nav aria-label="Current analysis sections">
              {!sidebarCollapsed && (
                <p className="px-3 mb-1.5 text-[10px] font-bold tracking-[0.14em] uppercase text-[#93B8AC]">
                  Current Analysis
                </p>
              )}
              <div className="space-y-0.5">
                {sections.map((sec) => (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => handleSectionClick(sec)}
                    title={sec.label}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors cursor-pointer ${
                      sec.active
                        ? "bg-[#16866B]/30 text-[#E5C991] font-semibold border border-[#1E6A57]"
                        : "text-[#C6DDD4] hover:text-white hover:bg-[#0B4437]/60"
                    } ${sidebarCollapsed ? "justify-center" : "text-left"}`}
                  >
                    {sec.icon && <span className="shrink-0">{sec.icon}</span>}
                    {!sidebarCollapsed && (
                      <span className="truncate">{sec.label}</span>
                    )}
                  </button>
                ))}
              </div>
            </nav>
          )}
        </div>

        {/* Group 4: PREFERENCES */}
        <div className="p-3 border-t border-[#144E3F] space-y-2.5 shrink-0">
          {!sidebarCollapsed && (
            <>
              <p className="px-1 text-[10px] font-bold tracking-[0.14em] uppercase text-[#93B8AC]">
                Preferences
              </p>

              {/* Language */}
              <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#04211A] p-1 border border-[#144E3F]">
                {(["en", "ta", "tanglish"] as AIToolsLanguage[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => onLanguageChange(code)}
                    className={`py-1 rounded text-[11px] font-semibold cursor-pointer ${
                      language === code
                        ? "bg-[#E5C991] text-[#062D24]"
                        : "text-[#B9D4CA] hover:text-white"
                    }`}
                  >
                    {code === "en" ? "EN" : code === "ta" ? "தமிழ்" : "Tanglish"}
                  </button>
                ))}
              </div>

              {/* Simple / Advanced */}
              <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#04211A] p-1 border border-[#144E3F]">
                <button
                  type="button"
                  onClick={() => onModeChange("simple")}
                  className={`py-1 rounded text-[11px] font-medium cursor-pointer ${
                    mode === "simple"
                      ? "bg-[#16866B] text-white"
                      : "text-[#B9D4CA] hover:text-white"
                  }`}
                >
                  {dict.modeSimple}
                </button>
                <button
                  type="button"
                  onClick={() => onModeChange("advanced")}
                  className={`py-1 rounded text-[11px] font-medium cursor-pointer ${
                    mode === "advanced"
                      ? "bg-[#16866B] text-white"
                      : "text-[#B9D4CA] hover:text-white"
                  }`}
                >
                  Advanced
                </button>
              </div>
            </>
          )}

          <div className="space-y-0.5">
            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs text-[#D5E6DF] hover:text-white hover:bg-[#0B4437] cursor-pointer ${
                sidebarCollapsed ? "justify-center" : ""
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5 text-[#E5C991] shrink-0" />
              {!sidebarCollapsed && <span>Help &amp; Support</span>}
            </button>
            <Link
              href="/ai-disclaimer"
              className={`flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs text-[#93B8AC] hover:text-white hover:bg-[#0B4437] ${
                sidebarCollapsed ? "justify-center" : ""
              }`}
            >
              <Lock className="w-3.5 h-3.5 shrink-0" />
              {!sidebarCollapsed && <span>AI Disclaimer &amp; Privacy</span>}
            </Link>
            <Link
              href="/"
              className={`flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs text-[#93B8AC] hover:text-white hover:bg-[#0B4437] ${
                sidebarCollapsed ? "justify-center" : ""
              }`}
            >
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              {!sidebarCollapsed && <span>Back to Website</span>}
            </Link>
          </div>
        </div>
      </aside>

      {/* ===== MOBILE NAVIGATION DRAWER ===== */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-[130] lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#062D24]/55"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Workspace mobile navigation"
            className="relative z-10 w-[85%] max-w-[310px] h-full bg-[#062D24] text-white border-r border-[#144E3F] flex flex-col justify-between overflow-y-auto"
          >
            <div>
              <div className="h-16 px-4 border-b border-[#144E3F] flex items-center justify-between">
                <Link
                  href="/"
                  onClick={() => setMobileNavOpen(false)}
                  className="inline-flex items-center gap-2"
                >
                  <span className="rounded-md bg-white px-2 py-1">
                    <Image
                      src="/logo-transparent.png"
                      alt="WISDO TECH"
                      width={96}
                      height={50}
                      className="h-6 w-auto object-contain"
                    />
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  aria-label="Close workspace menu"
                  className="w-8 h-8 rounded-md text-[#D5E6DF] hover:bg-[#0B4437] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-3 border-b border-[#144E3F] space-y-1">
                <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#93B8AC]">
                  Main Navigation
                </p>
                <Link
                  href="/"
                  onClick={() => setMobileNavOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-[#D5E6DF]"
                >
                  <Home className="w-4 h-4 text-[#E5C991]" />
                  <span>Home</span>
                </Link>
                <Link
                  href="/ai-tools"
                  onClick={() => setMobileNavOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-[#D5E6DF]"
                >
                  <LayoutGrid className="w-4 h-4 text-[#E5C991]" />
                  <span>All AI Tools</span>
                </Link>
              </div>

              <div className="p-3 border-b border-[#144E3F] space-y-1">
                <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#93B8AC]">
                  Business Tools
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
                          ? "bg-[#0B4437] text-white font-semibold border border-[#1E6A57]"
                          : "text-[#D5E6DF]"
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0 text-[#E5C991]" />
                      <span>{item.name}</span>
                    </Link>
                  );
                })}
              </div>

              {showCurrentAnalysisGroup && (
                <div className="p-3 border-b border-[#144E3F] space-y-1">
                  <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#93B8AC]">
                    Current Analysis
                  </p>
                  {sections.map((sec) => (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => handleSectionClick(sec)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2 ${
                        sec.active
                          ? "bg-[#16866B]/30 text-[#E5C991] font-semibold"
                          : "text-[#D5E6DF]"
                      }`}
                    >
                      {sec.icon}
                      <span>{sec.label}</span>
                    </button>
                  ))}
                </div>
              )}

              <div className="p-4 space-y-3">
                <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#04211A] p-1 border border-[#144E3F]">
                  {(["en", "ta", "tanglish"] as AIToolsLanguage[]).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => onLanguageChange(code)}
                      className={`py-1.5 rounded text-xs font-semibold ${
                        language === code
                          ? "bg-[#E5C991] text-[#062D24]"
                          : "text-[#B9D4CA]"
                      }`}
                    >
                      {code === "en" ? "EN" : code === "ta" ? "தமிழ்" : "Tanglish"}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#04211A] p-1 border border-[#144E3F]">
                  <button
                    type="button"
                    onClick={() => onModeChange("simple")}
                    className={`py-1.5 rounded text-xs font-medium ${
                      mode === "simple"
                        ? "bg-[#16866B] text-white"
                        : "text-[#B9D4CA]"
                    }`}
                  >
                    {dict.modeSimple}
                  </button>
                  <button
                    type="button"
                    onClick={() => onModeChange("advanced")}
                    className={`py-1.5 rounded text-xs font-medium ${
                      mode === "advanced"
                        ? "bg-[#16866B] text-white"
                        : "text-[#B9D4CA]"
                    }`}
                  >
                    Advanced
                  </button>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-[#144E3F] space-y-2 text-xs">
              <Link href="/ai-disclaimer" className="block text-[#B9D4CA] hover:text-white">
                AI Disclaimer &amp; Privacy →
              </Link>
              <Link href="/" className="block text-[#B9D4CA] hover:text-white">
                Back to Website →
              </Link>
            </div>
          </aside>
        </div>
      )}

      {/* ===== MAIN WORKSPACE COLUMN ===== */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Branded Workspace Header */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-[#E5DFD2] px-3 sm:px-6 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open workspace navigation"
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#E5DFD2] bg-white text-[#062D24] hover:bg-[#F8F6F0] shrink-0 cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>

            <Link
              href="/"
              aria-label="WISDO TECH Home"
              className="lg:hidden shrink-0 inline-flex items-center"
            >
              <Image
                src="/logo-transparent.png"
                alt="WISDO TECH"
                width={84}
                height={44}
                className="h-7 w-auto object-contain"
              />
            </Link>

            <Link
              href="/"
              title="Home"
              aria-label="Go to WISDO TECH Home"
              className="hidden sm:inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[#E5DFD2] text-[#0B4437] hover:bg-[#F8F6F0] shrink-0"
            >
              <Home className="w-4 h-4" />
            </Link>

            <nav
              aria-label="Workspace breadcrumb"
              className="flex items-center gap-1.5 text-xs sm:text-[13px] min-w-0"
            >
              <Link
                href="/ai-tools"
                className="hidden sm:inline text-[#64748B] hover:text-[#0B4437] font-medium shrink-0"
              >
                All AI Tools
              </Link>
              <span className="hidden sm:inline text-[#CBD5E1]">›</span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F172A] truncate">
                <ProductIcon className="w-4 h-4 text-[#0B4437] shrink-0 hidden xs:inline" />
                <span className="truncate">{breadcrumbLabel}</span>
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {headerActions}

            <button
              type="button"
              onClick={() => setHelpOpen((o) => !o)}
              aria-label="Help and privacy information"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#F8F6F0] hover:bg-[#EFECE3] border border-[#E5DFD2] text-xs font-medium text-[#0B4437] cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
              <span className="hidden md:inline">Help</span>
            </button>
          </div>
        </header>

        {/* Help & Privacy Panel */}
        {helpOpen && (
          <div className="bg-white border-b border-[#DED8CA] px-4 sm:px-6 py-4">
            <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
              <div className="flex items-start gap-3">
                <Lock className="w-4 h-4 text-[#0B4437] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-[#0F172A]">{helpTitle}</p>
                  <p className="text-[#475569] mt-0.5">{helpDescription}</p>
                  <p className="text-[#475569] mt-1">
                    Support:{" "}
                    <a href={WISDO_CONTACT.telHref} className="font-semibold text-[#0B4437] hover:underline">
                      {WISDO_CONTACT.phoneDisplay}
                    </a>{" "}
                    ·{" "}
                    <a href={WISDO_CONTACT.mailtoHref} className="font-semibold text-[#0B4437] hover:underline">
                      {WISDO_CONTACT.email}
                    </a>
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <label className="inline-flex items-center gap-2 text-[#0F172A] font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consentAccepted}
                    onChange={(e) => onConsentChange(e.target.checked)}
                    className="accent-[#0B4437]"
                  />
                  <span>Session Calculation Consent</span>
                </label>
                <button
                  type="button"
                  onClick={() => setHelpOpen(false)}
                  className="px-3 py-1.5 rounded-md bg-[#0B4437] text-white font-semibold"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Workspace Scroll Content */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-28 sm:pb-24 max-w-[1320px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
