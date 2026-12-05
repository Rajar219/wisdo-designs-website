import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Metadata } from "next";
import {
  Activity,
  ArrowRight,
  BarChart3,
  Check,
  Clock,
  FileText,
  Image as ImageIcon,
  Layers,
  ShieldCheck,
  Store,
  TrendingUp,
  Zap,
} from "lucide-react";
import {
  getAIPlatformTools,
  type AIToolDefinition,
} from "../lib/ai-tools/registry";
import { AdSlotPlaceholder } from "./components/AdSlotPlaceholder";

export const metadata: Metadata = {
  title: {
    absolute: "WISDO AI Tools – Business Intelligence for Indian SMBs | WISDO TECH",
  },
  description:
    "Better decisions. Stronger businesses. Practical intelligence tools designed for Indian small and growing businesses — Business Doctor AI and Profit Intelligence AI.",
  alternates: {
    canonical: "https://wisdodesigns.com/ai-tools",
  },
  openGraph: {
    title: "WISDO AI Tools – Better Decisions. Stronger Businesses.",
    description:
      "Practical business intelligence tools designed for Indian small and growing businesses.",
    url: "https://wisdodesigns.com/ai-tools",
    type: "website",
    images: [
      {
        url: "/ai-tools/smb-woman-owner.webp",
        width: 960,
        height: 640,
        alt: "Indian small business owners using WISDO AI Tools",
      },
    ],
  },
};

const HERO_PILLARS = [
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

const AI_DOMAIN_SHOWCASES = [
  {
    id: "business-intelligence",
    title: "Business Intelligence",
    subtitle: "Retail, Wholesale & Services",
    image: "/ai-tools/smb-owner-hero.webp",
    imageAlt: "Indian grocery and retail store proprietor",
    description:
      "Examine monthly sales, stock turnover, fixed costs, and pricing margins with deterministic ₹ calculations and structured diagnostics.",
    primaryAction: {
      label: "Start Business Doctor",
      href: "/ai-tools/business-doctor/app",
    },
    icon: TrendingUp,
    verified: true,
  },
  {
    id: "document-intelligence",
    title: "Document Intelligence",
    subtitle: "Invoices, Bills & Contracts",
    image: "/ai-tools/smb-bakery-cafe.webp",
    imageAlt: "Indian bakery and cafe owner reviewing store counter",
    description:
      "Browser-local text extraction (OCR) and document reading tools tailored for bills, supplier statements, and shop paperwork.",
    primaryAction: null,
    icon: FileText,
    verified: false,
  },
  {
    id: "image-intelligence",
    title: "Image Intelligence",
    subtitle: "Salons, Fashion & Product Catalogs",
    image: "/ai-tools/smb-salon-studio.webp",
    imageAlt: "Indian beauty salon studio founder",
    description:
      "Clean storefront photos, receipt cleanup, and catalog imagery verification queued cleanly behind licensing and quality checks.",
    primaryAction: null,
    icon: ImageIcon,
    verified: false,
  },
  {
    id: "creative-intelligence",
    title: "Creative Intelligence",
    subtitle: "Catalog Staging & Visual Assets",
    image: "/ai-tools/smb-woman-owner.webp",
    imageAlt: "Indian boutique owner inside retail store",
    description:
      "Studio product photography templates and catalog enhancement modules planned for future merchant workflows.",
    primaryAction: null,
    icon: Layers,
    verified: false,
  },
];

export default function AIToolsHubPage() {
  const aiTools = getAIPlatformTools();
  const verifiedAiTools = aiTools.filter((t) => t.status !== "coming_soon");
  const comingSoonAiTools = aiTools.filter((t) => t.status === "coming_soon");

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
      itemListElement: verifiedAiTools.map((t: AIToolDefinition, idx: number) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: t.name,
        url: `https://wisdodesigns.com${t.route}`,
      })),
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8F6F0] text-[#0F172A] font-inter">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* ===== EMERALD GREEN & CHAMPAGNE GOLD HERO SECTION ===== */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#062D24] via-[#083A2F] to-[#0B4437] text-white pt-24 sm:pt-28 border-b border-[#165947]">
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-10 sm:pb-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Editorial Headline */}
            <div className="lg:col-span-5 space-y-5">
              <span className="inline-block text-[11px] font-bold tracking-[0.2em] uppercase text-[#E5C991]">
                WISDO AI TOOLS
              </span>

              <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[54px] font-bold tracking-tight leading-[1.06] text-white">
                Better decisions.
                <span className="block mt-1">
                  Stronger{" "}
                  <em className="italic text-[#E5C991] font-editorial">
                    businesses.
                  </em>
                </span>
              </h1>

              <p className="text-base sm:text-lg text-[#D5E6DF] leading-relaxed max-w-md">
                Practical intelligence tools designed for Indian small and
                growing businesses.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3.5">
                <a
                  href="#our-ai-tools"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#E5C991] hover:bg-[#EDD8AC] text-[#062D24] text-sm font-bold shadow-md transition-colors"
                >
                  <span>Explore AI Tools</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
                <Link
                  href="/ai-tools/business-doctor/app"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#062D24]/70 hover:bg-[#0B4437] border border-[#2C6B59] text-white text-sm font-semibold transition-colors"
                >
                  <span>Business Doctor AI</span>
                </Link>
              </div>
            </div>

            {/* Right Split Business Photography + Curved Champagne Arc + Illustrative Overlay */}
            <div className="lg:col-span-7 relative">
              <div className="relative rounded-3xl overflow-hidden border border-[#1E5B4B] bg-[#062D24] shadow-2xl h-[340px] sm:h-[390px] grid grid-cols-2">
                {/* Left Store / Boutique Owner */}
                <div className="relative h-full overflow-hidden">
                  <Image
                    src="/ai-tools/smb-woman-owner.webp"
                    alt="Indian retail boutique proprietor"
                    fill
                    priority
                    sizes="(max-width: 1024px) 50vw, 360px"
                    className="object-cover object-top brightness-95 contrast-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#062D24]/65 via-transparent to-transparent" />
                </div>

                {/* Right Store / Grocery Owner */}
                <div className="relative h-full overflow-hidden border-l border-[#E5C991]/40">
                  <Image
                    src="/ai-tools/smb-owner-hero.webp"
                    alt="Indian grocery and specialty store proprietor"
                    fill
                    priority
                    sizes="(max-width: 1024px) 50vw, 360px"
                    className="object-cover object-top brightness-95 contrast-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#062D24]/55 via-transparent to-transparent" />
                </div>

                {/* Champagne-Gold Curved Accent Swoosh */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 800 390"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 w-full h-full"
                >
                  <path
                    d="M350,390 C445,270 430,115 535,0"
                    fill="none"
                    stroke="#E5C991"
                    strokeOpacity="0.85"
                    strokeWidth="4"
                  />
                  <path
                    d="M0,335 C220,380 510,275 800,320 L800,390 L0,390 Z"
                    fill="#062D24"
                    fillOpacity="0.82"
                  />
                  <path
                    d="M0,335 C220,380 510,275 800,320"
                    fill="none"
                    stroke="#E5C991"
                    strokeOpacity="0.8"
                    strokeWidth="2.5"
                  />
                </svg>

                {/* Clearly Labelled Illustrative Sample Card */}
                <div className="absolute bottom-4 left-4 sm:bottom-5 sm:left-6 z-20 w-[235px] sm:w-[270px] rounded-2xl bg-[#062D24]/95 border border-[#2C6B59] p-3.5 sm:p-4 shadow-xl">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-[#D5E6DF]">
                      Business Insight
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#0B4437] border border-[#2C6B59] text-[9.5px] font-semibold text-[#E5C991]">
                      Illustrative Sample
                    </span>
                  </div>

                  <div className="mt-2 flex items-baseline justify-between gap-2">
                    <div>
                      <p className="text-[10px] text-[#A8C8BC]">
                        Operating Profit
                      </p>
                      <p className="text-lg sm:text-xl font-extrabold text-white tabular-nums">
                        ₹85,000
                      </p>
                    </div>
                    <span className="text-[11px] font-bold text-[#34D399]">
                      12.5% margin
                    </span>
                  </div>

                  <svg
                    viewBox="0 0 200 38"
                    aria-hidden="true"
                    className="w-full h-8 mt-2"
                  >
                    <defs>
                      <linearGradient
                        id="emeraldSparkGrad"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="#16866B" stopOpacity="0.55" />
                        <stop offset="100%" stopColor="#16866B" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M4,32 L42,27 L80,29 L118,17 L156,19 L196,6 L196,36 L4,36 Z"
                      fill="url(#emeraldSparkGrad)"
                    />
                    <polyline
                      points="4,32 42,27 80,29 118,17 156,19 196,6"
                      fill="none"
                      stroke="#34D399"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* 4 Value Pillars Strip */}
          <div className="mt-10 pt-7 border-t border-[#165947] grid grid-cols-2 lg:grid-cols-4 gap-5">
            {HERO_PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-start gap-3">
                  <span className="w-9 h-9 rounded-xl bg-[#0B4437] border border-[#1E5B4B] text-[#E5C991] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {item.title}
                    </p>
                    <p className="text-xs text-[#B9D4CA] mt-0.5">
                      {item.subtitle}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===== OUR AI TOOLS — FLAGSHIP BUSINESS INTELLIGENCE SHOWCASE ===== */}
      <section
        id="our-ai-tools"
        className="py-14 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-[#E6E0D4]"
      >
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-end">
            <div className="lg:col-span-7">
              <p className="text-[11px] font-bold tracking-[0.18em] uppercase text-[#0B4437]">
                OUR AI TOOLS
              </p>
              <h2 className="font-editorial text-3xl sm:text-[40px] font-bold tracking-tight text-[#0F172A] mt-2 leading-[1.12]">
                Business Intelligence for Growing Businesses
              </h2>
            </div>
            <div className="lg:col-span-5 lg:text-right">
              <p className="text-sm text-[#475569] leading-relaxed max-w-md lg:ml-auto">
                Practical, easy-to-use intelligence workspaces built for Indian store owners, salons, bakeries, and distributors.
              </p>
            </div>
          </div>

          <div className="mt-9 grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Business Doctor AI Card (Deep Emerald Identity) */}
            <article className="rounded-2xl bg-gradient-to-br from-[#062D24] to-[#0B4437] text-white border border-[#185B49] p-7 sm:p-8 flex flex-col justify-between shadow-lg">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <span className="w-11 h-11 rounded-xl bg-[#0F5544] border border-[#23715D] text-[#E5C991] flex items-center justify-center shrink-0">
                      <Activity className="w-5 h-5" />
                    </span>
                    <div>
                      <h3 className="text-xl sm:text-2xl font-bold text-white">
                        Business Doctor AI
                      </h3>
                      <p className="text-xs text-[#B9D4CA] mt-0.5">
                        Guided Step-by-Step Business Health Review
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#0F5544] text-[#E5C991] border border-[#257460] text-[11px] font-semibold shrink-0">
                    Interactive
                  </span>
                </div>

                <p className="mt-4 text-sm text-[#D5E6DF] leading-relaxed">
                  Answer everyday questions in plain language to inspect profit health, spot where money goes, check stock pressure, and get a practical 90-day plan.
                </p>

                <ul className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-[#ECFDF5]">
                  {[
                    "Guided 4-Step Question Flow",
                    "Money Breakdown & Risk Flags",
                    "English / தமிழ் / Tanglish",
                    "Your Next 30 & 90 Days",
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#E5C991] shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7 pt-5 border-t border-[#1A5D4B] flex flex-wrap items-center justify-between gap-3">
                <Link
                  href="/ai-tools/business-doctor/app"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E5C991] hover:bg-[#EDD8AC] text-[#062D24] text-sm font-bold transition-colors"
                >
                  <span>Start New Analysis</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/ai-tools/business-doctor"
                  className="text-xs font-medium text-[#E5C991] hover:underline underline-offset-4"
                >
                  How It Works
                </Link>
              </div>
            </article>

            {/* Profit Intelligence AI Card (Pearl White & Champagne Border) */}
            <article className="rounded-2xl bg-white border border-[#DED8CA] p-7 sm:p-8 flex flex-col justify-between shadow-sm">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <span className="w-11 h-11 rounded-xl bg-[#F8F6F0] border border-[#E5C991] text-[#0B4437] flex items-center justify-center shrink-0">
                      <Layers className="w-5 h-5" />
                    </span>
                    <div>
                      <h3 className="text-xl sm:text-2xl font-bold text-[#0F172A]">
                        Profit Intelligence AI
                      </h3>
                      <p className="text-xs text-[#64748B] mt-0.5">
                        Task-Guided Pricing, Discounts &amp; Break-Even
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#F8F6F0] text-[#0B4437] border border-[#DED5C0] text-[11px] font-semibold shrink-0">
                    Interactive
                  </span>
                </div>

                <p className="mt-4 text-sm text-[#475569] leading-relaxed">
                  Pick the exact question you want answered—calculate margin, check a discount offer, set the right selling price, or find break-even sales.
                </p>

                <ul className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-[#1E293B]">
                  {[
                    "Calculate My Profit",
                    "Find Right Selling Price",
                    "Check Discount Impact",
                    "Break-Even Point Planner",
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#0B4437] shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7 pt-5 border-t border-[#ECE7DC] flex flex-wrap items-center justify-between gap-3">
                <Link
                  href="/ai-tools/profit-intelligence/app"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B4437] hover:bg-[#062D24] text-white text-sm font-bold transition-colors"
                >
                  <span>Choose a Task</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/ai-tools/profit-intelligence"
                  className="text-xs font-medium text-[#0B4437] hover:underline underline-offset-4"
                >
                  How It Works
                </Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* ===== DISTINCT BUSINESS VERTICAL & INTELLIGENCE DOMAINS ===== */}
      <section className="bg-white py-14 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-[#E6E0D4]">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold tracking-[0.18em] uppercase text-[#16866B]">
                INTELLIGENCE DOMAINS
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#0F172A] mt-1">
                Built Around Real Storefront Work
              </h2>
            </div>
            <Link
              href="/tools"
              className="text-xs font-semibold text-[#0B4437] hover:underline underline-offset-4"
            >
              Need everyday PDF or Image utilities? Visit WISDO Tools →
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {AI_DOMAIN_SHOWCASES.map((domain) => {
              const Icon = domain.icon;
              return (
                <article
                  key={domain.id}
                  className="rounded-2xl bg-[#F8F6F0] border border-[#E5DFD2] overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="relative h-40 w-full overflow-hidden">
                      <Image
                        src={domain.image}
                        alt={domain.imageAlt}
                        fill
                        sizes="(max-width: 768px) 100vw, 25vw"
                        className="object-cover object-top"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#062D24]/75 via-[#062D24]/15 to-transparent" />
                      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold">
                          <Icon className="w-3.5 h-3.5 text-[#E5C991]" />
                          <span>{domain.title}</span>
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            domain.verified
                              ? "bg-[#E5C991] text-[#062D24]"
                              : "bg-white/20 text-white"
                          }`}
                        >
                          {domain.verified ? "Live" : "Coming Soon"}
                        </span>
                      </div>
                    </div>

                    <div className="p-4">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#16866B]">
                        {domain.subtitle}
                      </p>
                      <p className="mt-1.5 text-xs text-[#475569] leading-relaxed">
                        {domain.description}
                      </p>
                    </div>
                  </div>

                  <div className="px-4 pb-4 pt-2">
                    {domain.primaryAction ? (
                      <Link
                        href={domain.primaryAction.href}
                        className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0B4437] hover:bg-[#062D24] text-white text-xs font-semibold transition-colors"
                      >
                        <span>{domain.primaryAction.label}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    ) : (
                      <span className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#E5DFD2] text-[11px] font-medium text-[#64748B]">
                        <Clock className="w-3.5 h-3.5" />
                        <span>In Verification Pipeline</span>
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===== COMPACT COMING SOON ROADMAP SECTION ===== */}
      {comingSoonAiTools.length > 0 && (
        <section className="py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
              <div>
                <h2 className="text-sm font-bold uppercase tracking-wider text-[#0F172A]">
                  Upcoming Intelligence Capabilities (Coming Soon)
                </h2>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Scheduled for future release after license, accuracy, and speed verification.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-white border border-[#DED8CA] text-xs font-medium text-[#475569]">
                {comingSoonAiTools.length} planned
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {comingSoonAiTools.map((tool) => (
                <div
                  key={tool.id}
                  className="rounded-xl bg-white border border-[#E5DFD2] px-4 py-3 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#0F172A] truncate">
                      {tool.name}
                    </p>
                    <p className="text-[11px] text-[#64748B] mt-0.5 line-clamp-2">
                      {tool.tagline}
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-[#F8F6F0] border border-[#E5DFD2] text-[10px] font-semibold text-[#64748B] shrink-0">
                    Soon
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-8">
              <AdSlotPlaceholder
                placement="marketplace_footer"
                routePath="/ai-tools"
              />
            </div>
          </div>
        </section>
      )}

      {/* ===== BOTTOM TRUST & INDIAN SMB STRIP ===== */}
      <section className="bg-[#062D24] text-white border-t border-[#165947] py-9 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-lg bg-[#0B4437] border border-[#1E5B4B] text-[#E5C991] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">
                Your business data stays private.
              </h3>
              <p className="text-xs text-[#B9D4CA] mt-0.5 leading-relaxed">
                Financial analysis runs inside your browser session and is never uploaded or stored without your explicit action.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 md:border-l md:border-[#165947] md:pl-8">
            <div className="w-10 h-10 rounded-lg bg-[#0B4437] border border-[#1E5B4B] text-[#E5C991] flex items-center justify-center shrink-0">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">
                Tailored for Indian SMBs (₹).
              </h3>
              <p className="text-xs text-[#B9D4CA] mt-0.5 leading-relaxed">
                Supports Clothing Stores, Supermarkets, Grocery, Salons, Bakeries, Wholesalers, Manufacturing, and Services.
              </p>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto mt-6 pt-5 border-t border-[#144D3D] flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-[#A8C8BC]">
          <span>
            Disclosure: Metrics, break-even calculations, and guidance use exact formulas and grounded SMB rules. Future ML forecasting stays inactive until verified with historical records.
          </span>
          <Link href="/ai-tools/admin" className="text-[#E5C991] hover:underline">
            Governance Console
          </Link>
        </div>
      </section>
    </div>
  );
}
