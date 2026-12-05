import React from "react";
import Link from "next/link";

const LEGAL_NAV = [
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms-of-service", label: "Terms & Conditions" },
  { href: "/cookie-policy", label: "Cookie Policy" },
  { href: "/ai-disclaimer", label: "AI Disclaimer" },
  { href: "/acceptable-use", label: "Acceptable Use" },
  { href: "/data-privacy", label: "Data & File Privacy" },
  { href: "/third-party-licenses", label: "Third-Party Licenses" },
  { href: "/grievance-support", label: "Grievance & Support" },
  { href: "/refund-cancellation", label: "Refund & Cancellation" },
];

interface LegalPageShellProps {
  title: string;
  version: string;
  effectiveDate: string;
  summary: string;
  activePath: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}

export function LegalPageShell({
  title,
  version,
  effectiveDate,
  summary,
  activePath,
  icon,
  children,
}: LegalPageShellProps) {
  return (
    <div className="bg-slate-50 min-h-screen pt-24 sm:pt-28 pb-20 px-4 sm:px-6 lg:px-8 font-inter text-slate-800">
      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Sticky Left Legal Navigation */}
        <aside className="lg:col-span-3 lg:sticky lg:top-24 rounded-2xl bg-white border border-slate-200 p-4 space-y-1.5">
          <p className="px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Legal &amp; Governance
          </p>
          <nav aria-label="Legal documents" className="space-y-1">
            {LEGAL_NAV.map((item) => {
              const active = activePath === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`block px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                    active
                      ? "bg-[#062D24] text-white"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Document Body */}
        <article className="lg:col-span-9 rounded-3xl bg-white border border-slate-200 shadow-xs p-6 sm:p-10 space-y-7">
          <header className="border-b border-slate-100 pb-6 flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200/70 text-[#0B4437] flex items-center justify-center shrink-0">
              {icon}
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                {title}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Policy Version {version} · Effective Date: {effectiveDate} · WISDO TECH
              </p>
            </div>
          </header>

          <div className="rounded-2xl bg-[#F8F6F0] border border-[#E5DFD2] p-4 text-xs sm:text-sm text-slate-700 leading-relaxed">
            {summary}
          </div>

          <div className="space-y-7 text-sm sm:text-[15px] leading-relaxed text-slate-700">
            {children}
          </div>
        </article>
      </div>
    </div>
  );
}
