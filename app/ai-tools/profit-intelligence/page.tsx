import React from "react";
import Link from "next/link";
import { Metadata } from "next";
import {
  ArrowRight,
  Check,
  ChevronRight,
  Layers,
  ShieldCheck,
} from "lucide-react";

export const metadata: Metadata = {
  title: {
    absolute: "Profit Intelligence AI – Profit & Pricing Analysis | WISDO",
  },
  description:
    "Calculate unit profit margins, discount leakage, break-even sales targets, and compare pricing scenarios side by side with Profit Intelligence AI from WISDO.",
  alternates: {
    canonical: "https://wisdodesigns.com/ai-tools/profit-intelligence",
  },
  openGraph: {
    title: "Profit Intelligence AI – Profit & Pricing Analysis | WISDO",
    description:
      "Deterministic unit economics, break-even visualization, discount impact, and ranked profit scenarios for Indian SMBs.",
    url: "https://wisdodesigns.com/ai-tools/profit-intelligence",
    type: "website",
    images: [
      {
        url: "/ai-tools/smb-owner-hero.webp",
        width: 900,
        height: 900,
        alt: "Profit Intelligence AI pricing and break-even analysis",
      },
    ],
  },
};

const USE_CASES = [
  {
    title: "Pricing Alternatives",
    desc: "Compare -10% to +15% price adjustments and see the exact unit volume required to protect current monthly profit.",
  },
  {
    title: "Discount Leakage Control",
    desc: "Quantify how flat 10%–25% promotional discounts reduce net margin and push up your monthly break-even requirement.",
  },
  {
    title: "Break-Even Planning",
    desc: "Visualize exact monthly unit and ₹ sales thresholds needed to cover rent, salaries, and product costs.",
  },
  {
    title: "Ranked Improvement Options",
    desc: "Compare feasible pricing, cost, and overhead actions ranked by your chosen profit goal and constraints.",
  },
];

const FAQS = [
  {
    q: "Are the profit and break-even numbers exact?",
    a: "Yes. All unit margins, discount losses, break-even volumes, and scenario comparisons are computed using exact deterministic financial formulas.",
  },
  {
    q: "Does Profit Intelligence AI predict customer demand when prices change?",
    a: "No. Constant-volume tables show arithmetic profit if volume stays the same, along with the minimum volume needed to match current profit. Customer demand is never guessed without validated historical sales data.",
  },
  {
    q: "Can I use this in Tamil or Tanglish?",
    a: "Yes. Inside the Profit Intelligence workspace you can switch seamlessly between English, தமிழ், and Tanglish, as well as Simple and Advanced modes.",
  },
];

export default function ProfitIntelligenceLandingPage() {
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
          name: "Profit Intelligence AI",
          item: "https://wisdodesigns.com/ai-tools/profit-intelligence",
        },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "Profit Intelligence AI",
      applicationCategory: "FinanceApplication",
      operatingSystem: "Web",
      url: "https://wisdodesigns.com/ai-tools/profit-intelligence",
      description:
        "Profit, pricing scenario, discount impact, and break-even analysis tool for small and medium businesses.",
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

      {/* ===== PRODUCT HERO (WARM IVORY + DEEP FOREST GREEN IDENTITY) ===== */}
      <section className="pt-28 pb-16 sm:pt-36 sm:pb-20 px-4 sm:px-6 lg:px-8 bg-white border-b border-[#E5E7EB]">
        <div className="max-w-7xl mx-auto">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs text-[#64748B] mb-8"
          >
            <Link href="/" className="hover:text-[#111827]">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link href="/ai-tools" className="hover:text-[#111827]">
              AI Tools
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-[#064E3B] font-semibold">
              Profit Intelligence AI
            </span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F3EFE2] border border-[#E4CFA0] text-[11px] font-semibold text-[#064E3B]">
                <Layers className="w-3.5 h-3.5" />
                <span>Interactive Preview · Exact Accounting Math</span>
              </div>

              <h1 className="font-editorial text-4xl sm:text-5xl font-semibold leading-[1.08] tracking-tight text-[#111827]">
                Profit Intelligence{" "}
                <em className="italic text-[#064E3B]">AI</em>
              </h1>

              <p className="text-base sm:text-lg text-[#475569] leading-relaxed max-w-xl">
                Understand your real per-unit margin after discounts, visualize your break-even point, and compare constrained profit-improvement scenarios side by side.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/ai-tools/profit-intelligence/app"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#064E3B] hover:bg-[#083B2E] text-white text-sm font-semibold transition-colors"
                >
                  <span>Launch Profit Intelligence App</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/ai-tools/business-doctor"
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-lg border border-[#D1D5DB] bg-white hover:bg-[#F6F8F7] text-[#111827] text-sm font-medium transition-colors"
                >
                  <span>See Business Doctor AI</span>
                </Link>
              </div>
            </div>

            {/* Static Interface Preview matching Screen 03 */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl bg-[#F6F8F7] border border-[#E5E7EB] p-4 sm:p-5 shadow-md">
                <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB] text-xs">
                  <span className="font-semibold text-[#111827]">
                    Profit &amp; Pricing Analysis (Sample Preview)
                  </span>
                  <span className="text-[#064E3B] font-medium">
                    Deterministic
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-3.5">
                  {[
                    { label: "Selling Price", val: "₹699" },
                    { label: "Unit Cost", val: "₹420" },
                    { label: "Profit / Unit", val: "₹279" },
                    { label: "Profit Margin", val: "39.9%" },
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
                  <div className="rounded-lg bg-white border border-[#E5E7EB] p-3">
                    <p className="text-[11px] font-semibold text-[#111827] mb-2">
                      Break-even Analysis
                    </p>
                    <svg viewBox="0 0 220 75" aria-hidden="true" className="w-full h-auto">
                      <line x1="10" y1="60" x2="210" y2="26" stroke="#D97706" strokeWidth="2" />
                      <line x1="10" y1="68" x2="210" y2="12" stroke="#059669" strokeWidth="2" />
                      <circle cx="118" cy="41" r="4" fill="#064E3B" />
                    </svg>
                  </div>

                  <div className="rounded-lg bg-white border border-[#E5E7EB] p-3 text-[11px] space-y-1.5 tabular-nums">
                    <p className="font-semibold text-[#111827]">
                      Pricing Scenarios
                    </p>
                    <div className="flex justify-between text-[#475569]">
                      <span>Current (₹699)</span>
                      <span>₹279 / unit</span>
                    </div>
                    <div className="flex justify-between text-[#064E3B] font-semibold">
                      <span>+5% Price (₹734)</span>
                      <span>₹314 / unit</span>
                    </div>
                    <div className="flex justify-between text-[#064E3B] font-semibold">
                      <span>+10% Price (₹769)</span>
                      <span>₹349 / unit</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== CAPABILITIES & USE CASES ===== */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {USE_CASES.map((u) => (
              <div
                key={u.title}
                className="rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-2"
              >
                <div className="flex items-center gap-2 text-[#064E3B]">
                  <Check className="w-4 h-4 shrink-0" />
                  <h2 className="text-sm font-bold text-[#111827]">{u.title}</h2>
                </div>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  {u.desc}
                </p>
              </div>
            ))}
          </div>

          <div className="max-w-4xl mx-auto space-y-8">
            <div>
              <h2 className="text-2xl font-bold text-[#111827] mb-5">
                Frequently Asked Questions
              </h2>
              <div className="space-y-4">
                {FAQS.map((item) => (
                  <div
                    key={item.q}
                    className="rounded-xl border border-[#E5E7EB] bg-white p-5"
                  >
                    <h3 className="text-sm font-bold text-[#111827]">
                      {item.q}
                    </h3>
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
                  <strong>Availability Disclosure:</strong> All pricing, margin, and break-even outputs are deterministic browser calculations. Predictive demand elasticity remains inactive until historical sales data meets validation thresholds.
                </p>
              </div>
              <Link
                href="/ai-tools/profit-intelligence/app"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#064E3B] hover:bg-[#083B2E] text-white text-xs font-semibold shrink-0"
              >
                <span>Launch App</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
