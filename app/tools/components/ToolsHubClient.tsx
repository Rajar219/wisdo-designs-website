"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Clock,
  FileText,
  FolderKanban,
  Image as ImageIcon,
  LayoutGrid,
  RefreshCw,
  Search,
  Shield,
  Star,
  X,
} from "lucide-react";
import type { AIToolDefinition, ToolCategoryId } from "../../lib/ai-tools/registry";
import {
  toggleFavoriteToolSlug,
  useFavoriteToolSlugs,
  useRecentToolSlugs,
} from "../../lib/tools-preferences";
import { ToolVisualIcon } from "./ToolVisualIcon";

type FilterTabId =
  | "all"
  | "pdf-tools"
  | "pdf-conversion"
  | "image-utilities"
  | "file-conversion"
  | "favorites";

const FILTER_TABS: {
  id: FilterTabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "all", label: "All Tools", icon: LayoutGrid },
  { id: "pdf-tools", label: "PDF Tools", icon: FileText },
  { id: "pdf-conversion", label: "PDF Conversion", icon: RefreshCw },
  { id: "image-utilities", label: "Image Tools", icon: ImageIcon },
  { id: "file-conversion", label: "File Conversion", icon: FolderKanban },
  { id: "favorites", label: "Favourites", icon: Star },
];

export function ToolsHubClient({ tools }: { tools: AIToolDefinition[] }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTab, setSelectedTab] = useState<FilterTabId>("all");
  const recentSlugs = useRecentToolSlugs();
  const favoriteSlugs = useFavoriteToolSlugs();
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const handleSlash = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleSlash);
    return () => window.removeEventListener("keydown", handleSlash);
  }, []);

  const toolMap = useMemo(() => {
    const map = new Map<string, AIToolDefinition>();
    for (const t of tools) map.set(t.slug, t);
    return map;
  }, [tools]);

  const recentTools = useMemo(
    () =>
      recentSlugs
        .map((s) => toolMap.get(s))
        .filter((t): t is AIToolDefinition => Boolean(t && t.status === "live"))
        .slice(0, 4),
    [recentSlugs, toolMap]
  );

  const favoriteSet = useMemo(() => new Set(favoriteSlugs), [favoriteSlugs]);

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tools.filter((tool) => {
      if (selectedTab === "favorites" && !favoriteSet.has(tool.slug)) {
        return false;
      }
      if (
        selectedTab !== "all" &&
        selectedTab !== "favorites" &&
        tool.categoryId !== (selectedTab as ToolCategoryId)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.tagline.toLowerCase().includes(q) ||
        tool.category.toLowerCase().includes(q) ||
        tool.acceptedFormats.some((f) => f.toLowerCase().includes(q))
      );
    });
  }, [tools, searchQuery, selectedTab, favoriteSet]);

  const liveTools = useMemo(
    () => filteredTools.filter((t) => t.status === "live"),
    [filteredTools]
  );

  const comingSoonTools = useMemo(
    () => filteredTools.filter((t) => t.status === "coming_soon"),
    [filteredTools]
  );

  const handleToggleFavorite = (
    e: React.MouseEvent,
    slug: string
  ) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavoriteToolSlug(slug);
  };

  return (
    <div className="min-h-screen bg-[#F7F9FC] text-slate-900 font-inter">
      {/* ===== COMPACT HERO / HEADER BAND WITH SUBTLE BLUE RIBBONS ===== */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white via-[#F9FBFF] to-[#F7F9FC] pt-24 sm:pt-28 pb-7 px-4 sm:px-6 lg:px-8 border-b border-slate-200/70">
        {/* Decorative Subtle Light-Blue Ribbons */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 260"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 w-full h-full opacity-70"
        >
          <defs>
            <linearGradient id="wisdoRibbonLeft" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#DBEAFE" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="wisdoRibbonRight" x1="1" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#EFF6FF" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M-60,40 C160,120 260,210 520,250 L-60,260 Z"
            fill="url(#wisdoRibbonLeft)"
          />
          <path
            d="M1500,30 C1280,100 1160,190 920,255 L1500,260 Z"
            fill="url(#wisdoRibbonRight)"
          />
        </svg>

        <div className="relative z-10 max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6">
            <div className="lg:col-span-2 hidden lg:block" />

            {/* Centered Compact Heading + Universal Search */}
            <div className="lg:col-span-8 text-center">
              <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-slate-900 leading-tight">
                WISDO <span className="text-[#2563EB]">Tools</span>
              </h1>
              <p className="mt-1.5 text-sm sm:text-base text-slate-600">
                Everyday file and image utilities — simple, fast and secure.
              </p>

              {/* Universal Search Bar */}
              <div className="mt-5 max-w-2xl mx-auto relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search a tool... (e.g., Merge PDF, Image Converter, Compress)"
                  aria-label="Search WISDO Tools"
                  className="w-full h-12 pl-11 pr-24 rounded-full bg-white border border-slate-200 shadow-sm text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  >
                    <X className="w-4 h-4" />
                  </button>
                ) : (
                  <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-[11px] font-medium text-slate-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                    Ctrl / K
                  </span>
                )}
              </div>
            </div>

            {/* Compact Subtle 3D Illustration Stack (Desktop Right) */}
            <div className="lg:col-span-2 hidden lg:flex justify-end">
              <div
                aria-hidden="true"
                className="relative w-32 h-24 rounded-2xl bg-white/90 border border-blue-100 shadow-sm p-3 flex items-center justify-center gap-2"
              >
                <div className="w-11 h-14 rounded-lg bg-gradient-to-br from-rose-500 to-red-600 text-white flex flex-col items-center justify-center shadow-sm -rotate-6">
                  <span className="text-[10px] font-extrabold tracking-tight">
                    PDF
                  </span>
                </div>
                <div className="w-11 h-14 rounded-lg bg-gradient-to-br from-sky-500 to-blue-600 text-white flex flex-col items-center justify-center shadow-sm rotate-6">
                  <ImageIcon className="w-5 h-5" />
                </div>
              </div>
            </div>
          </div>

          {/* Horizontal Category Filter Pills */}
          <div className="mt-6 flex items-center justify-start sm:justify-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            {FILTER_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = selectedTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap border transition-all cursor-pointer ${
                    active
                      ? "bg-[#0F172A] text-white border-[#0F172A] shadow-xs"
                      : "bg-white text-slate-700 border-slate-200 hover:border-blue-300 hover:text-blue-700"
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 ${
                      active ? "text-sky-300" : "text-blue-600"
                    }`}
                  />
                  <span>{tab.label}</span>
                  {tab.id === "favorites" && favoriteSlugs.length > 0 && (
                    <span className="ml-0.5 text-[10px] opacity-80">
                      ({favoriteSlugs.length})
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===== MAIN UTILITY GRID (WORKING TOOLS FIRST) ===== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-9 space-y-8">
        {/* Recently Used Quick-Access Row */}
        {recentTools.length > 0 && !searchQuery && selectedTab === "all" && (
          <div className="flex flex-wrap items-center gap-2.5 bg-white border border-slate-200/80 rounded-xl px-4 py-2.5 shadow-2xs">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 mr-1">
              <Clock className="w-3.5 h-3.5 text-blue-600" />
              Recent:
            </span>
            {recentTools.map((rt) => (
              <Link
                key={`recent-${rt.slug}`}
                href={rt.route}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-200 text-xs font-medium text-slate-800 transition-colors"
              >
                <ToolVisualIcon slug={rt.slug} size="sm" />
                <span>{rt.shortName}</span>
              </Link>
            ))}
          </div>
        )}

        {/* Active Live Tools Grid (2 cols mobile, 3 tablet, 4-5-6 cols desktop) */}
        {liveTools.length > 0 ? (
          <div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-5 gap-3.5">
              {liveTools.map((tool) => {
                const isFav = favoriteSet.has(tool.slug);
                return (
                  <Link
                    key={tool.id}
                    href={tool.route}
                    className="group relative rounded-2xl bg-white border border-slate-200/90 hover:border-blue-400 hover:shadow-md hover:shadow-blue-500/5 p-4 flex flex-col justify-between transition-all duration-150"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <ToolVisualIcon slug={tool.slug} size="md" />
                        <button
                          type="button"
                          onClick={(e) => handleToggleFavorite(e, tool.slug)}
                          aria-label={
                            isFav
                              ? `Remove ${tool.name} from favourites`
                              : `Add ${tool.name} to favourites`
                          }
                          className={`p-1 rounded-md transition-colors cursor-pointer ${
                            isFav
                              ? "text-amber-500"
                              : "text-slate-300 opacity-70 group-hover:opacity-100 hover:text-amber-500"
                          }`}
                        >
                          <Star
                            className={`w-3.5 h-3.5 ${
                              isFav ? "fill-amber-400" : ""
                            }`}
                          />
                        </button>
                      </div>

                      <h2 className="mt-3 text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors leading-snug">
                        {tool.name}
                      </h2>
                      <p className="mt-1 text-xs text-slate-500 leading-relaxed line-clamp-2">
                        {tool.tagline}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        ) : (
          filteredTools.length === 0 && (
            <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center">
              <p className="text-sm font-semibold text-slate-900">
                {selectedTab === "favorites"
                  ? "No favourite utilities pinned yet"
                  : "No utilities matched your search"}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {selectedTab === "favorites"
                  ? "Click the star icon on any tool card to pin it here."
                  : "Try searching PDF, Image, Converter, Crop, or Compress."}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedTab("all");
                }}
                className="mt-4 px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold cursor-pointer"
              >
                Show All Tools
              </button>
            </div>
          )
        )}

        {/* Privacy Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#EAF2FF]/70 border border-blue-200/70 px-4 py-3 text-xs text-slate-700">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#2563EB] shrink-0" />
            <span>
              <strong className="text-slate-900">Private by design:</strong> All active PDF &amp; image utilities run locally in your browser without server uploads.{" "}
              <Link href="/data-privacy" className="font-semibold text-[#2563EB] hover:underline">
                Data &amp; File Privacy
              </Link>{" "}
              ·{" "}
              <Link href="/third-party-licenses" className="font-semibold text-[#2563EB] hover:underline">
                Open-Source Notices
              </Link>
            </span>
          </div>
          <Link
            href="/ai-tools"
            className="font-semibold text-[#2563EB] hover:underline shrink-0"
          >
            Looking for Business AI Tools? →
          </Link>
        </div>

        {/* ===== SEPARATE COMING SOON SECTION ===== */}
        {comingSoonTools.length > 0 && (
          <div className="pt-4 border-t border-slate-200">
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                  Coming Soon
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Upcoming document and spreadsheet utilities currently in development.
                </p>
              </div>
              <span className="text-[11px] font-medium text-slate-500 bg-white border border-slate-200 px-2.5 py-1 rounded-full">
                {comingSoonTools.length} in roadmap
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {comingSoonTools.map((tool) => (
                <div
                  key={tool.id}
                  aria-disabled="true"
                  className="rounded-xl bg-white/75 border border-slate-200/80 p-3.5 opacity-85 select-none"
                >
                  <div className="flex items-center justify-between gap-2">
                    <ToolVisualIcon slug={tool.slug} size="sm" />
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[10px] font-semibold text-slate-500">
                      Soon
                    </span>
                  </div>
                  <h3 className="mt-2.5 text-xs font-bold text-slate-800 truncate">
                    {tool.name}
                  </h3>
                  <p className="mt-0.5 text-[11px] text-slate-500 line-clamp-2 leading-snug">
                    {tool.tagline}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
