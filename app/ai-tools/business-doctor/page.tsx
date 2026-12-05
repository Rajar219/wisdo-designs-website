import React from "react";
import Link from "next/link";
import { Metadata } from "next";
import {
  Activity,
  ArrowRight,
  Check,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";

export const metadata: Metadata = {
  title: {
    absolute: "Business Doctor AI – Small Business Analysis Tool | WISDO",
  },
  description:
    "Analyze monthly revenue, expenses, inventory capital, and business risks with Business Doctor AI. Built for Indian retail shops, salons, restaurants, grocery stores, and service businesses.",
  alternates: {
    canonical: "https://wisdodesigns.com/ai-tools/business-doctor",
  },
  openGraph: {
    title: "Business Doctor AI – Small Business Analysis Tool | WISDO",
    description:
      "Uncover cost pressure, inventory capital lock-up, and get an evidence-backed 90-day action plan for your small business.",
    url: "https://wisdodesigns.com/ai-tools/business-doctor",
    type: "website",
    images: [
      {
        url: "/ai-tools/smb-owner-hero.webp",
        width: 900,
        height: 900,
        alt: "Business Doctor AI interface and small business analysis",
      },
    ],
  },
};

const USE_CASES = [
  {
    vertical: "Retail & Clothing Shops",
    benefit: "Detect seasonal dead-stock lock-up and markdown margin erosion.",
  },
  {
    vertical: "Salons & Beauty Businesses",
    benefit: "Evaluate stylist payroll share and shop rent coverage.",
  },
  {
    vertical: "Restaurants & Bakeries",
    benefit: "Spot high ingredient wastage, overhead strain, and cash burn.",
  },
  {
    vertical: "Grocery & Kirana Stores",
    benefit: "Protect razor-thin margins and fast-moving stock liquidity.",
  },
  {
    vertical: "Wholesalers & Distributors",
    benefit: "Flag slow customer receivable cycles delaying working capital.",
  },
  {
    vertical: "Small Manufacturers & Services",
    benefit: "Review fixed overhead pressure and prioritize 90-day fixes.",
  },
];

const FAQS = [
  {
    q: "Do I need accounting software to use Business Doctor AI?",
    a: "No. You can enter rough monthly figures in ₹—sales, stock purchases, shop rent/bills, and staff salaries—using Simple Mode in English, Tamil, or Tanglish.",
  },
  {
    q: "Does Business Doctor AI store or upload my financial numbers?",
    a: "No. In the current interactive preview, all calculations and structured diagnostics run strictly inside your browser session memory without transmitting or saving your data.",
  },
  {
    q: "How are recommendations generated?",
    a: "Every finding and recommendation is produced by deterministic financial formulas and structured small-business rules grounded in your entered numbers, showing its supporting evidence, assumptions, and limitations.",
  },
  {
    q: "Are subscriptions or payments required?",
    a: "No. Business Doctor AI is currently open as a free interactive preview while paid accounts and future forecasting modules are still in development.",
  },
];

export default function BusinessDoctorLandingPage() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: "https://wisdodesigns.com",
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "AI Tools",
          item: "https://wisdodesigns.com/ai-tools",
        },
        {
          "@type": "ListItem",
          position: 3,
          name: "Business Doctor AI",
          item: "https://wisdodesigns.com/ai-tools/business-doctor",
        },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "Business Doctor AI",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      url: "https://wisdodesigns.com/ai-tools/business-doctor",
      description:
        "Small business financial and operational analysis tool for reviewing revenue, expense breakdown, inventory risk, and prioritized action plans.",
      publisher: {
        "@type": "Organization",
        name: "WISDO TECH",
        url: "https://wisdodesigns.com",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQS.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.a,
        },
      })),
    },
  ];

  return (
    <div className="bg-[#FAF9F5] text-[#111827] min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* ===== PRODUCT HERO ===== */}
      <section className="pt-28 pb-16 sm:pt-36 sm:pb-20 px-4 sm:px-6 lg:px-8 bg-[#063529] text-white border-b border-[#144739]">
        <div className="max-w-7xl mx-auto">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs text-[#B8CFC7] mb-8"
          >
            <Link href="/" className="hover:text-white">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link href="/ai-tools" className="hover:text-white">
              AI Tools
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-[#E4CFA0] font-medium">
              Business Doctor AI
            </span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0B4234] border border-[#1E5C4B] text-[11px] font-semibold text-[#E4CFA0]">
                <Activity className="w-3.5 h-3.5" />
                <span>Early Preview · Session-Local</span>
              </div>

              <h1 className="font-editorial text-4xl sm:text-5xl font-semibold leading-[1.08] tracking-tight text-white">
                Business Doctor{" "}
                <em className="italic text-[#E6D3A3]">AI</em>
              </h1>

              <p className="text-base sm:text-lg text-[#D7E6E0] leading-relaxed max-w-xl">
                A guided small business analysis tool that reviews your monthly sales, expenses, inventory, and cash obligations to uncover risks and build a clear 90-day action plan.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/ai-tools/business-doctor/app"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#E4CFA0] hover:bg-[#DEC389] text-[#082F29] text-sm font-semibold transition-colors"
                >
                  <span>Launch Business Doctor App</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/ai-tools/profit-intelligence"
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-lg border border-[#2C6857] bg-[#083B2E]/70 hover:bg-[#0B4A3A] text-white text-sm font-medium transition-colors"
                >
                  <span>See Profit Intelligence AI</span>
                </Link>
              </div>
            </div>

            {/* Product Interface Preview (Server-rendered static preview matching Screen 02) */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl bg-[#F6F8F7] text-[#111827] border border-[#1F5C4C] p-4 sm:p-5 shadow-xl">
                <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB] text-xs">
                  <span className="font-semibold text-[#064E3B]">
                    Business Overview Workspace (Sample Preview)
                  </span>
                  <span className="text-[#64748B]">₹ INR</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-3.5">
                  {[
                    { label: "Monthly Revenue", val: "₹6,80,000" },
                    { label: "Operating Profit", val: "₹85,000" },
                    { label: "Operating Margin", val: "12.5%" },
                    { label: "Total Expenses", val: "₹5,95,000" },
                  ].map((k) => (
                    <div
                      key={k.label}
                      className="rounded-lg bg-white border border-[#E5E7EB] p-2.5"
                    >
                      <span className="text-[10.5px] text-[#64748B] block">
                        {k.label}
                      </span>
                      <span className="mt-0.5 text-sm font-bold text-[#111827] tabular-nums block">
                        {k.val}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                  <div className="rounded-lg bg-white border border-[#E5E7EB] p-3 flex items-center gap-3">
                    <svg viewBox="0 0 80 80" aria-hidden="true" className="w-16 h-16 shrink-0">
                      <circle cx="40" cy="40" r="28" fill="none" stroke="#E5E7EB" strokeWidth="10" />
                      <circle
                        cx="40"
                        cy="40"
                        r="28"
                        fill="none"
                        stroke="#064E3B"
                        strokeWidth="10"
                        strokeDasharray="108 176"
                        transform="rotate(-90 40 40)"
                      />
                    </svg>
                    <div className="text-[11px] space-y-1 text-[#475569]">
                      <p className="font-semibold text-[#111827]">
                        Expense Breakdown
                      </p>
                      <p>Stock / Materials · 61.3%</p>
                      <p>Operating Bills · 19.8%</p>
                    </div>
                  </div>
                  <div className="rounded-lg bg-white border border-[#E5E7EB] p-3 text-[11px] space-y-1.5">
                    <p className="font-semibold text-[#111827]">Key Findings</p>
                    <p className="text-[#92400E]">
                      • Inventory holding period is elevated
                    </p>
                    <p className="text-[#064E3B]">
                      • Positive operating surplus retained
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== FEATURES & HOW IT WORKS ===== */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white border-b border-[#E5E7EB]">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div>
              <h2 className="text-2xl font-bold text-[#111827]">
                How Business Doctor AI Works
              </h2>
              <p className="mt-2 text-sm text-[#64748B] leading-relaxed">
                Designed for shop, salon, restaurant, and small business owners without accounting jargon.
              </p>
            </div>
            <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-6">
              {[
                {
                  step: "01",
                  title: "Select Business Type",
                  desc: "Choose your category so insights reflect your inventory, payroll, and credit realities.",
                },
                {
                  step: "02",
                  title: "Enter Monthly Numbers",
                  desc: "Share sales, purchases, rent, staff salaries, and optional stock or cash figures in ₹.",
                },
                {
                  step: "03",
                  title: "Review Action Plan",
                  desc: "Inspect cost shares, risk flags, and a prioritized 90-day plan with supporting evidence.",
                },
              ].map((s) => (
                <div
                  key={s.step}
                  className="rounded-xl border border-[#E5E7EB] bg-[#FAF9F5] p-5"
                >
                  <span className="text-xs font-bold text-[#064E3B]">
                    STEP {s.step}
                  </span>
                  <h3 className="mt-1.5 text-base font-bold text-[#111827]">
                    {s.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-[#64748B] leading-relaxed">
                    {s.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Supported Indian SMB Use Cases */}
          <div className="pt-10 border-t border-[#E5E7EB]">
            <h2 className="text-xl font-bold text-[#111827] mb-6">
              Supported Small Business Use Cases
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {USE_CASES.map((u) => (
                <div
                  key={u.vertical}
                  className="rounded-xl border border-[#E5E7EB] p-5 flex items-start gap-3"
                >
                  <Check className="w-4 h-4 text-[#064E3B] shrink-0 mt-1" />
                  <div>
                    <h3 className="text-sm font-bold text-[#111827]">
                      {u.vertical}
                    </h3>
                    <p className="mt-1 text-xs text-[#64748B] leading-relaxed">
                      {u.benefit}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===== FAQ & AVAILABILITY DISCLOSURE ===== */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto space-y-10">
          <div>
            <h2 className="text-2xl font-bold text-[#111827] mb-6">
              Frequently Asked Questions
            </h2>
            <div className="space-y-4">
              {FAQS.map((item) => (
                <div
                  key={item.q}
                  className="rounded-xl border border-[#E5E7EB] bg-white p-5"
                >
                  <h3 className="text-sm font-bold text-[#111827]">{item.q}</h3>
                  <p className="mt-1.5 text-xs sm:text-sm text-[#64748B] leading-relaxed">
                    {item.a}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[#C6DFD3] bg-[#EDF5F1] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#064E3B] shrink-0 mt-0.5" />
              <p className="text-xs text-[#082F29] leading-relaxed">
                <strong>Availability Disclosure:</strong> Interactive preview runs exact accounting ratios and structured SMB diagnostic rules locally in your browser. Historical time-series forecasting requires 12+ months of historical sales data and is not yet active.
              </p>
            </div>
            <Link
              href="/ai-tools/business-doctor/app"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#064E3B] hover:bg-[#083B2E] text-white text-xs font-semibold shrink-0"
            >
              <span>Launch App</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
