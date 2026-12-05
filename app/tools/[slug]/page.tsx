import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, Clock } from "lucide-react";
import {
  getAIToolBySlug,
  getUtilityTools,
  isUtilityTool,
} from "../../lib/ai-tools/registry";
import { ToolWorkspaceRouter } from "../components/ToolWorkspaceRouter";
import { AdSlotPlaceholder } from "../../ai-tools/components/AdSlotPlaceholder";

export function generateStaticParams() {
  return getUtilityTools().map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = getAIToolBySlug(slug);
  if (!tool || !isUtilityTool(tool)) {
    return {
      title: "Tool Not Found | WISDO Tools",
      robots: { index: false, follow: false },
    };
  }

  return {
    title: {
      absolute: `${tool.name} – Free Browser Utility | WISDO Tools`,
    },
    description: `${tool.description} Runs 100% inside your browser without uploading files.`,
    alternates: {
      canonical: `https://wisdodesigns.com/tools/${tool.slug}`,
    },
    robots:
      tool.indexable && tool.status === "live"
        ? { index: true, follow: true }
        : { index: false, follow: true },
  };
}

export default async function DynamicUtilityToolPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tool = getAIToolBySlug(slug);

  if (!tool || !isUtilityTool(tool)) {
    notFound();
  }

  if (tool.status !== "live") {
    return (
      <div className="min-h-screen bg-[#F7F9FC] pt-28 pb-16 px-4 sm:px-6 lg:px-8 font-inter">
        <div className="max-w-lg mx-auto rounded-3xl bg-white border border-slate-200 p-8 sm:p-10 text-center space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#2563EB] flex items-center justify-center mx-auto">
            <Clock className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            {tool.name} — Coming Soon
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            {tool.description}
          </p>
          <div className="pt-2 flex justify-center">
            <Link
              href="/tools"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] text-white text-xs font-bold"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Browse Live Tools</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const liveUtilities = getUtilityTools().filter((t) => t.status === "live");
  const isPdfFamily =
    tool.categoryId === "pdf-tools" || tool.categoryId === "pdf-conversion";
  const siblingTools = liveUtilities.filter((t) =>
    isPdfFamily
      ? t.categoryId === "pdf-tools" || t.categoryId === "pdf-conversion"
      : t.categoryId === "image-utilities"
  );

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: `${tool.name} — WISDO Tools`,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any Web Browser",
      offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
      description: tool.description,
      url: `https://wisdodesigns.com/tools/${tool.slug}`,
    },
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
          name: "Tools",
          item: "https://wisdodesigns.com/tools",
        },
        {
          "@type": "ListItem",
          position: 3,
          name: tool.name,
          item: `https://wisdodesigns.com/tools/${tool.slug}`,
        },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-[#F7F9FC] text-slate-900 pt-24 sm:pt-28 pb-14 px-4 sm:px-6 lg:px-8 font-inter">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="max-w-6xl mx-auto space-y-10">
        <ToolWorkspaceRouter tool={tool} siblingTools={siblingTools} />

        {/* Optional Ad Slot Strictly Outside Main Upload/Processing Area */}
        <AdSlotPlaceholder
          placement="landing_below_fold"
          routePath={`/tools/${tool.slug}`}
        />
      </div>
    </div>
  );
}
