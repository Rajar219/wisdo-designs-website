import React from "react";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, Clock, ShieldCheck } from "lucide-react";
import {
  getAllAITools,
  getAIToolBySlug,
  isUtilityTool,
} from "../../lib/ai-tools/registry";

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
  if (!tool) {
    return {
      title: "Not Found | WISDO AI Tools",
      robots: { index: false, follow: false },
    };
  }
  return {
    title: { absolute: `${tool.name} | WISDO AI Tools` },
    description: tool.description,
    robots:
      tool.indexable && tool.status !== "coming_soon"
        ? { index: true, follow: true }
        : { index: false, follow: true },
  };
}

export default async function AIPlatformSlugPage({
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

  const isAvailable = tool.status !== "coming_soon";

  return (
    <div className="min-h-screen bg-[#F8F6F0] text-[#0F172A] font-inter">
      <section className="bg-gradient-to-br from-[#062D24] to-[#0B4437] text-white pt-28 pb-16 px-4 sm:px-6 lg:px-8 border-b border-[#165947]">
        <div className="max-w-4xl mx-auto">
          <Link
            href="/ai-tools"
            className="inline-flex items-center gap-1.5 text-xs text-[#E5C991] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All AI Tools</span>
          </Link>
          <h1 className="font-editorial text-3xl sm:text-5xl font-bold mt-5">
            {tool.name}
          </h1>
          <p className="mt-4 text-base text-[#D5E6DF] max-w-2xl leading-relaxed">
            {tool.description}
          </p>
          <div className="mt-7">
            {isAvailable ? (
              <Link
                href={tool.appRoute}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#E5C991] text-[#062D24] text-sm font-bold"
              >
                <span>Open {tool.shortName}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <span className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#0B4437] border border-[#23715D] text-xs font-semibold text-[#E5C991]">
                <Clock className="w-4 h-4" />
                <span>Coming Soon · Model Licensing &amp; Quality Check Pending</span>
              </span>
            )}
          </div>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="rounded-2xl bg-white border border-[#DED8CA] p-6 sm:p-8 flex items-start gap-4">
          <ShieldCheck className="w-6 h-6 text-[#0B4437] shrink-0 mt-0.5" />
          <div className="space-y-2 text-sm text-[#334155]">
            <p className="font-bold text-[#0F172A]">
              {isAvailable ? "Key Capabilities" : "Planned Capabilities (Not Yet Live)"}
            </p>
            <ul className="list-disc pl-5 space-y-1">
              {tool.capabilities.map((cap) => (
                <li key={cap}>{cap}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
