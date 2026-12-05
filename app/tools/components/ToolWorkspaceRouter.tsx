"use client";

import React, { useEffect } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowLeft, Star } from "lucide-react";
import type { AIToolDefinition } from "../../lib/ai-tools/registry";
import {
  recordRecentToolSlug,
  toggleFavoriteToolSlug,
  useFavoriteToolSlugs,
} from "../../lib/tools-preferences";
import { ToolVisualIcon } from "./ToolVisualIcon";

const PdfStageWorkspace = dynamic(
  () => import("./PdfStageWorkspace").then((mod) => mod.PdfStageWorkspace),
  {
    ssr: false,
    loading: () => (
      <div className="max-w-3xl mx-auto rounded-3xl border border-slate-200 bg-white p-14 text-center text-sm text-slate-500">
        Initializing PDF workspace...
      </div>
    ),
  }
);

const ImageStageWorkspace = dynamic(
  () => import("./ImageStageWorkspace").then((mod) => mod.ImageStageWorkspace),
  {
    ssr: false,
    loading: () => (
      <div className="max-w-3xl mx-auto rounded-3xl border border-slate-200 bg-white p-14 text-center text-sm text-slate-500">
        Initializing image studio...
      </div>
    ),
  }
);

const DataStageWorkspace = dynamic(
  () => import("./DataStageWorkspace").then((mod) => mod.DataStageWorkspace),
  {
    ssr: false,
    loading: () => (
      <div className="max-w-3xl mx-auto rounded-3xl border border-slate-200 bg-white p-14 text-center text-sm text-slate-500">
        Initializing spreadsheet &amp; data converter...
      </div>
    ),
  }
);

const AdvancedPdfStageWorkspace = dynamic(
  () =>
    import("./AdvancedPdfStageWorkspace").then(
      (mod) => mod.AdvancedPdfStageWorkspace
    ),
  {
    ssr: false,
    loading: () => (
      <div className="max-w-3xl mx-auto rounded-3xl border border-slate-200 bg-white p-14 text-center text-sm text-slate-500">
        Initializing PDF engine...
      </div>
    ),
  }
);

const BATCH_A_PDF_SLUGS = new Set([
  "merge-pdf",
  "split-pdf",
  "rotate-pdf",
  "organize-pdf",
  "image-to-pdf",
]);

const DATA_CONVERSION_SLUGS = new Set([
  "csv-to-excel",
  "excel-to-csv",
  "json-to-csv",
  "xml-to-json",
]);

const ADVANCED_PDF_SLUGS = new Set([
  "pdf-to-image",
  "compress-pdf",
  "pdf-editor",
  "protect-pdf",
  "unlock-pdf",
  "pdf-to-word",
  "pdf-to-excel",
  "word-to-pdf",
]);

interface ToolWorkspaceRouterProps {
  tool: AIToolDefinition;
  siblingTools: AIToolDefinition[];
}

export function ToolWorkspaceRouter({
  tool,
  siblingTools,
}: ToolWorkspaceRouterProps) {
  const favoriteSlugs = useFavoriteToolSlugs();
  const isFavorite = favoriteSlugs.includes(tool.slug);

  useEffect(() => {
    recordRecentToolSlug(tool.slug);
  }, [tool.slug]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Link
            href="/tools"
            className="inline-flex items-center gap-1 hover:text-[#2563EB] font-semibold"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Tools</span>
          </Link>
          <span>›</span>
          <span className="font-semibold text-slate-900">{tool.name}</span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto max-w-full pb-1 no-scrollbar">
          {siblingTools.slice(0, 5).map((sib) => {
            const active = sib.slug === tool.slug;
            return (
              <Link
                key={sib.slug}
                href={sib.route}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap border transition-colors ${
                  active
                    ? "bg-[#2563EB] text-white border-[#2563EB]"
                    : "bg-white text-slate-600 border-slate-200 hover:border-blue-300 hover:text-blue-700"
                }`}
              >
                <ToolVisualIcon slug={sib.slug} size="sm" />
                <span>{sib.shortName}</span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => toggleFavoriteToolSlug(tool.slug)}
            aria-label={isFavorite ? "Remove from favourites" : "Pin to favourites"}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-semibold border cursor-pointer shrink-0 ${
              isFavorite
                ? "bg-amber-50 border-amber-200 text-amber-700"
                : "bg-white border-slate-200 text-slate-600 hover:border-amber-300"
            }`}
          >
            <Star
              className={`w-3.5 h-3.5 ${
                isFavorite ? "fill-amber-400 text-amber-500" : ""
              }`}
            />
            <span className="hidden sm:inline">
              {isFavorite ? "Pinned" : "Pin"}
            </span>
          </button>
        </div>
      </div>

      {BATCH_A_PDF_SLUGS.has(tool.slug) ? (
        <PdfStageWorkspace tool={tool} />
      ) : DATA_CONVERSION_SLUGS.has(tool.slug) ? (
        <DataStageWorkspace tool={tool} />
      ) : ADVANCED_PDF_SLUGS.has(tool.slug) ? (
        <AdvancedPdfStageWorkspace tool={tool} />
      ) : (
        <ImageStageWorkspace tool={tool} />
      )}
    </div>
  );
}
