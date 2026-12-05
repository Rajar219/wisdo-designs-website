"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Cpu, Search, Wrench, X } from "lucide-react";
import { getAllAITools } from "../lib/ai-tools/registry";

interface GlobalToolSearchModalProps {
  open: boolean;
  onClose: () => void;
}

export function GlobalToolSearchModal({
  open,
  onClose,
}: GlobalToolSearchModalProps) {
  const [query, setQuery] = useState("");
  const router = useRouter();
  const allTools = useMemo(() => getAllAITools(), []);

  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [open, onClose]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sorted = [...allTools].sort((a, b) => {
      const aLive = a.status !== "coming_soon" ? 0 : 1;
      const bLive = b.status !== "coming_soon" ? 0 : 1;
      return aLive - bLive || a.order - b.order;
    });
    if (!q) return sorted.slice(0, 12);
    return sorted
      .filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q) ||
          t.tagline.toLowerCase().includes(q) ||
          t.acceptedFormats.some((f) => f.toLowerCase().includes(q))
      )
      .slice(0, 12);
  }, [allTools, query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[200] bg-[#08152F]/50 backdrop-blur-xs flex items-start justify-center pt-16 sm:pt-24 px-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Quick search tools"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden"
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-100">
          <Search className="w-4 h-4 text-blue-600 shrink-0" />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search utilities & AI tools (e.g., Merge PDF, Compressor, Business Doctor)..."
            className="flex-1 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto divide-y divide-slate-100">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No matching tools found for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            filtered.map((tool) => {
              const isLive = tool.status !== "coming_soon";
              const isUtil = tool.surface === "utility";
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => {
                    onClose();
                    setQuery("");
                    router.push(isLive ? tool.appRoute : tool.route);
                  }}
                  className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-blue-50/70 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        isUtil
                          ? "bg-blue-50 text-blue-600"
                          : "bg-[#08152F] text-sky-400"
                      }`}
                    >
                      {isUtil ? (
                        <Wrench className="w-4 h-4" />
                      ) : (
                        <Cpu className="w-4 h-4" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {tool.name}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {isUtil ? "WISDO Tools" : "WISDO AI Tools"} · {tool.category}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`text-[10.5px] font-semibold px-2 py-0.5 rounded-full ${
                        isLive
                          ? "bg-blue-50 text-blue-700"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {tool.status === "live"
                        ? "Ready"
                        : tool.status === "interactive_preview"
                          ? "Preview"
                          : "Coming Soon"}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="px-4 py-2 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
          <span>Tip: Press Ctrl + K anywhere to jump directly to a tool</span>
          <span>ESC to close</span>
        </div>
      </div>
    </div>
  );
}
