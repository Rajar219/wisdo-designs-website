import React from "react";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, Clock } from "lucide-react";
import {
  getAllAITools,
  getAIToolBySlug,
  isUtilityTool,
} from "../../../lib/ai-tools/registry";

export function generateStaticParams() {
  return getAllAITools()
    .filter(
      (tool) =>
        tool.slug !== "business-doctor" &&
        tool.slug !== "profit-intelligence"
    )
    .map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = getAIToolBySlug(slug);
  return {
    title: tool ? `${tool.name} | WISDO AI Tools` : "WISDO AI Tools",
    robots: { index: false, follow: false },
  };
}

export default async function AIPlatformWorkspacePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tool = getAIToolBySlug(slug);

  if (!tool) {
    notFound();
  }

  if (isUtilityTool(tool)) {
    permanentRedirect(`/tools/${tool.slug}`);
  }

  return (
    <div className="min-h-[100dvh] bg-[#F8F6F0] flex items-center justify-center p-6 font-inter">
      <div className="max-w-md w-full rounded-2xl bg-white border border-[#DED8CA] p-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-[#EAF3EF] text-[#0B4437] flex items-center justify-center mx-auto">
          <Clock className="w-6 h-6" />
        </div>
        <h1 className="text-xl font-bold text-[#0F172A]">
          {tool.name} — Coming Soon
        </h1>
        <p className="text-sm text-[#475569]">
          This intelligence module is scheduled after model licensing, memory, and output verification.
        </p>
        <Link
          href="/ai-tools"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B4437] text-white text-xs font-bold"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to WISDO AI Tools</span>
        </Link>
      </div>
    </div>
  );
}
