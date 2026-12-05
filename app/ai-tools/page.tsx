import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Metadata } from "next";
import {
  Activity,
  ArrowRight,
  BarChart3,
  Check,
  Layers,
  ShieldCheck,
  Store,
  TrendingUp,
  Zap,
} from "lucide-react";

export const metadata: Metadata = {
  title: {
    absolute: "WISDO AI Tools – Business Intelligence for Indian SMBs | WISDO",
  },
  description:
    "Better decisions. Stronger businesses. Explore Business Doctor AI and Profit Intelligence AI—practical business and financial analysis tools built for Indian small and medium businesses.",
  alternates: {
    canonical: "https://wisdodesigns.com/ai-tools",
  },
  openGraph: {
    title: "WISDO AI Tools – Better Decisions. Stronger Businesses.",
    description:
      "Practical business intelligence and profit analysis tools designed for Indian small and medium businesses.",
    url: "https://wisdodesigns.com/ai-tools",
    type: "website",
    images: [
      {
        url: "/ai-tools/smb-owner-hero.webp",
        width: 900,
        height: 900,
        alt: "WISDO AI Tools for Indian small and medium businesses",
      },
    ],
  },
};

const HERO_BENEFITS = [
  {
    icon: BarChart3,
    title: "Business Analysis",
    subtitle: "Understand performance",
  },
  {
    icon: TrendingUp,
    title: "Profit Improvement",
    subtitle: "Find growth opportunities",
  },
  {
    icon: ShieldCheck,
    title: "Risk Detection",
    subtitle: "Identify business risks",
  },
  {
    icon: Zap,
    title: "Action Plans",
    subtitle: "Get practical next steps",
  },
];

export default function AIToolsHubPage() {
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
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "WISDO AI Tools Suite",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Business Doctor AI",
          url: "https://wisdodesigns.com/ai-tools/business-doctor",
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Profit Intelligence AI",
          url: "https://wisdodesigns.com/ai-tools/profit-intelligence",
        },
      ],
    },
  ];

  return (
    <div className="bg-[#FAF9F5] text-[#111827] min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* ===== HERO SECTION (MATCHING REFERENCE SCREEN 01) ===== */}
      <section className="relative pt-24 sm:pt-28 lg:pt-32 bg-[#063529] text-white overflow-hidden">
        {/* Subtle Editorial Forest-Emerald Sweep */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_25%_35%,rgba(16,98,74,0.45),transparent_58%),radial-gradient(ellipse_at_85%_80%,rgba(6,78,59,0.55),transparent_60%)] pointer-events-none"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center pb-10 lg:pb-14">
            {/* Left Editorial Copy */}
            <div className="lg:col-span-6 space-y-5 py-4 lg:py-8">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#DEC88E]">
                WISDO AI TOOLS
              </p>

              <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[3.6rem] font-semibold leading-[1.08] tracking-[-0.02em] text-white">
                Better decisions.
                <br />
                Stronger{" "}
                <em className="italic font-semibold text-[#E6D3A3]">
                  businesses.
                </em>
              </h1>

              <p className="text-base sm:text-lg text-[#D1E0DA] leading-relaxed max-w-lg">
                Practical business intelligence tools designed for Indian small and medium businesses.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href="#our-ai-tools"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#E4CFA0] hover:bg-[#DEC389] text-[#082F29] text-sm font-semibold transition-colors shadow-xs"
                >
                  <span>Explore AI Tools</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
                <Link
                  href="/ai-tools/business-doctor"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-[#2C6857] bg-[#083B2E]/70 hover:bg-[#0B4A3A] text-[#F3F7F5] text-sm font-medium transition-colors"
                >
                  <span>Business Doctor AI</span>
                </Link>
              </div>
            </div>

            {/* Right: Floating Business Insight Card + Indian SMB Owner Portrait */}
            <div className="lg:col-span-6 relative">
              <div className="relative rounded-2xl overflow-hidden border border-[#195344] bg-[#052920] min-h-[340px] sm:min-h-[390px] flex items-end justify-end">
                {/* SMB Owner Portrait */}
                <Image
                  src="/ai-tools/smb-owner-hero.webp"
                  alt="Indian small business owner standing inside shop"
                  width={900}
                  height={900}
                  priority
                  sizes="(max-width: 1024px) 100vw, 560px"
                  className="w-full h-[340px] sm:h-[390px] object-cover object-top select-none"
                />
                {/* Soft Left Blend */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-r from-[#063529]/90 via-[#063529]/35 to-transparent pointer-events-none"
                />

                {/* Overlaid Illustrative Business Insight Card */}
                <div className="absolute left-4 bottom-4 sm:left-6 sm:bottom-6 w-[250px] sm:w-[275px] rounded-xl bg-[#072C22]/95 border border-[#276150] p-4 shadow-xl text-white">
                  <div className="flex items-center justify-between text-[11px] text-[#B8CFC7] pb-2 border-b border-[#194A3D]">
                    <span className="font-medium text-white">
                      Business Insight
                    </span>
                    <span>Sample Preview</span>
                  </div>

                  <div className="mt-2.5 flex items-baseline justify-between gap-2">
                    <div>
                      <span className="text-[11px] text-[#B8CFC7] block">
                        Operating Profit
                      </span>
                      <span className="text-xl font-bold text-white tabular-nums">
                        ₹85,000
                      </span>
                    </div>
                    <span className="text-xs font-semibold text-[#6EE7B7] tabular-nums">
                      12.5% margin
                    </span>
                  </div>

                  {/* Subtle Sparkline */}
                  <svg
                    viewBox="0 0 220 38"
                    aria-hidden="true"
                    className="w-full h-9 mt-2"
                  >
                    <defs>
                      <linearGradient id="heroSparkFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#10B981" stopOpacity="0.32" />
                        <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M4 32 L46 27 L92 29 L136 16 L178 19 L216 6 L216 38 L4 38 Z"
                      fill="url(#heroSparkFill)"
                    />
                    <path
                      d="M4 32 L46 27 L92 29 L136 16 L178 19 L216 6"
                      fill="none"
                      stroke="#34D399"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>

                  <ul className="mt-2 space-y-1 text-[11px] text-[#D1E0DA]">
                    <li className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-[#34D399] shrink-0" />
                      <span>Review inventory cost</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-[#34D399] shrink-0" />
                      <span>Improve gross margin</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-[#34D399] shrink-0" />
                      <span>Prioritized 90-day plan</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Concise Business Benefit Columns */}
        <div className="bg-[#052920] border-t border-[#144739]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-2 lg:grid-cols-4 gap-6">
            {HERO_BENEFITS.map((b) => {
              const Icon = b.icon;
              return (
                <div key={b.title} className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[#0B4234] border border-[#1E5C4B] text-[#DEC88E] flex items-center justify-center shrink-0">
                    <Icon className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-white">
                      {b.title}
                    </h2>
                    <p className="text-xs text-[#A9C2B9] mt-0.5">
                      {b.subtitle}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===== OUR AI TOOLS — TWO DISTINCT SHOWCASE PANELS ===== */}
      <section
        id="our-ai-tools"
        className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8 bg-[#FAF9F5]"
      >
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#064E3B] mb-2">
                OUR AI TOOLS
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-[#111827]">
                Business Intelligence for Growing Businesses
              </h2>
            </div>
            <p className="lg:col-span-6 text-sm sm:text-base text-[#64748B] leading-relaxed lg:text-right max-w-xl lg:ml-auto">
              Practical, easy-to-use tools that help you analyze, plan and grow your business with confidence.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-7">
            {/* Showcase 1: Business Doctor AI (Deep Forest Green Identity) */}
            <article className="rounded-2xl bg-gradient-to-br from-[#082F29] to-[#064E3B] text-white p-7 sm:p-8 flex flex-col justify-between shadow-sm border border-[#134E3F]">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-[#0D5B47] border border-[#24735D] text-[#E4CFA0] flex items-center justify-center shrink-0">
                      <Activity className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                        Business Doctor AI
                      </h3>
                      <p className="text-xs text-[#B6D0C7] mt-0.5">
                        Operations &amp; Financial Health
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#E4CFA0] text-[#082F29] text-[11px] font-semibold shrink-0">
                    Early Preview
                  </span>
                </div>

                <p className="mt-4 text-sm text-[#D7E6E0] leading-relaxed">
                  Complete business health review with expense breakdown, risk flags, and a personalized 90-day action plan.
                </p>

                <div className="mt-6 grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                  <ul className="sm:col-span-7 space-y-2.5 text-sm text-[#E7F1ED]">
                    {[
                      "Revenue & Profitability Analysis",
                      "Expense & Cost Review",
                      "Operational Risk Detection",
                      "Growth Recommendations",
                    ].map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-[#34D399] shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Rising Bar Preview Graphic */}
                  <div className="sm:col-span-5 rounded-xl bg-[#05241D]/70 border border-[#1B5747] p-4">
                    <svg
                      viewBox="0 0 160 88"
                      aria-hidden="true"
                      className="w-full h-auto"
                    >
                      <rect x="12" y="54" width="16" height="28" rx="3" fill="#1F6D58" />
                      <rect x="38" y="42" width="16" height="40" rx="3" fill="#1F6D58" />
                      <rect x="64" y="34" width="16" height="48" rx="3" fill="#2A8B6F" />
                      <rect x="90" y="24" width="16" height="58" rx="3" fill="#34D399" />
                      <rect x="116" y="14" width="16" height="68" rx="3" fill="#6EE7B7" />
                      <path
                        d="M16 46 Q68 28 124 8"
                        fill="none"
                        stroke="#E4CFA0"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="mt-7 pt-5 border-t border-[#175545] flex flex-wrap items-center justify-between gap-3">
                <Link
                  href="/ai-tools/business-doctor"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E4CFA0] hover:bg-[#DEC389] text-[#082F29] text-sm font-semibold transition-colors"
                >
                  <span>Explore Business Doctor AI</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/ai-tools/business-doctor/app"
                  className="text-xs font-medium text-[#D7E6E0] hover:text-white underline underline-offset-4"
                >
                  Open App Workspace
                </Link>
              </div>
            </article>

            {/* Showcase 2: Profit Intelligence AI (Warm Ivory & Forest Green Identity) */}
            <article className="rounded-2xl bg-white border border-[#E5E7EB] p-7 sm:p-8 flex flex-col justify-between shadow-sm">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-[#F3EFE2] border border-[#E4CFA0] text-[#064E3B] flex items-center justify-center shrink-0">
                      <Layers className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-[#111827]">
                        Profit Intelligence AI
                      </h3>
                      <p className="text-xs text-[#64748B] mt-0.5">
                        Pricing, Margins &amp; Break-Even
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#F3EFE2] text-[#064E3B] border border-[#E5DFC9] text-[11px] font-semibold shrink-0">
                    Preview
                  </span>
                </div>

                <p className="mt-4 text-sm text-[#475569] leading-relaxed">
                  Analyze selling prices, discounts, unit costs, and break-even volumes to evaluate profit improvement scenarios.
                </p>

                <div className="mt-6 grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                  {/* Donut Margin Preview Graphic */}
                  <div className="sm:col-span-5 rounded-xl bg-[#FAF9F5] border border-[#E5E7EB] p-4 flex flex-col items-center justify-center">
                    <svg
                      viewBox="0 0 110 110"
                      aria-hidden="true"
                      className="w-24 h-24"
                    >
                      <circle
                        cx="55"
                        cy="55"
                        r="40"
                        fill="none"
                        stroke="#E5E7EB"
                        strokeWidth="12"
                      />
                      <circle
                        cx="55"
                        cy="55"
                        r="40"
                        fill="none"
                        stroke="#064E3B"
                        strokeWidth="12"
                        strokeDasharray="175 251"
                        strokeLinecap="round"
                        transform="rotate(-90 55 55)"
                      />
                      <text
                        x="55"
                        y="52"
                        textAnchor="middle"
                        className="fill-[#111827] text-[14px] font-bold"
                      >
                        Margin
                      </text>
                      <text
                        x="55"
                        y="67"
                        textAnchor="middle"
                        className="fill-[#64748B] text-[9.5px]"
                      >
                        Sample View
                      </text>
                    </svg>
                  </div>

                  <ul className="sm:col-span-7 space-y-2.5 text-sm text-[#1E293B]">
                    {[
                      "Pricing Scenarios",
                      "Break-even Analysis",
                      "Discount Impact",
                      "Profit Improvement",
                    ].map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-[#064E3B] shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-7 pt-5 border-t border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3">
                <Link
                  href="/ai-tools/profit-intelligence"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#064E3B] hover:bg-[#083B2E] text-white text-sm font-semibold transition-colors"
                >
                  <span>Explore Profit Intelligence AI</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/ai-tools/profit-intelligence/app"
                  className="text-xs font-medium text-[#064E3B] hover:underline underline-offset-4"
                >
                  Open App Workspace
                </Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* ===== BOTTOM TRUST & INDIAN SMB STRIP ===== */}
      <section className="bg-[#063529] text-white border-t border-[#144739] py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-lg bg-[#0B4234] border border-[#1E5C4B] text-[#DEC88E] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">
                Your data stays private and secure.
              </h3>
              <p className="text-xs text-[#B8CFC7] mt-0.5 leading-relaxed">
                Preview calculations run locally inside your browser session and are not stored or transmitted.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 md:border-l md:border-[#195344] md:pl-8">
            <div className="w-10 h-10 rounded-lg bg-[#0B4234] border border-[#1E5C4B] text-[#DEC88E] flex items-center justify-center shrink-0">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">
                Built for Indian Businesses.
              </h3>
              <p className="text-xs text-[#B8CFC7] mt-0.5 leading-relaxed">
                Retail, Salon, Restaurant, Bakery, Grocery, Wholesale, Manufacturing, and Service businesses (₹).
              </p>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto mt-6 pt-5 border-t border-[#144739] text-[11.5px] text-[#A9C2B9]">
          Preview disclosure: Financial ratios, break-even calculations, and structured business diagnostics run deterministically on your entered figures. Historical sales forecasting and automated machine-learning insights remain disabled until validated with real historical data.
        </div>
      </section>
    </div>
  );
}
