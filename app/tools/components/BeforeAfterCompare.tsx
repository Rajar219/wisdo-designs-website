"use client";

import React, { useState } from "react";

interface BeforeAfterCompareProps {
  beforeUrl: string;
  afterUrl: string;
  beforeLabel: string;
  afterLabel: string;
  altText: string;
}

export function BeforeAfterCompare({
  beforeUrl,
  afterUrl,
  beforeLabel,
  afterLabel,
  altText,
}: BeforeAfterCompareProps) {
  const [splitPct, setSplitPct] = useState(50);

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between text-[11px] font-semibold">
        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700">
          Before: {beforeLabel}
        </span>
        <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700">
          After: {afterLabel}
        </span>
      </div>

      <div className="relative w-full h-56 sm:h-64 rounded-xl overflow-hidden border border-slate-200 bg-[repeating-conic-gradient(#f1f5f9_0%_25%,#ffffff_0%_50%)] bg-[length:16px_16px] select-none">
        {/* Processed After Layer */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={afterUrl}
          alt={`${altText} after processing`}
          className="absolute inset-0 w-full h-full object-contain pointer-events-none"
        />

        {/* Original Before Layer (Clipped from right) */}
        <div
          className="absolute inset-0 overflow-hidden pointer-events-none"
          style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={beforeUrl}
            alt={`${altText} original`}
            className="w-full h-full object-contain"
          />
        </div>

        {/* Vertical Divider Line */}
        <div
          aria-hidden="true"
          className="absolute top-0 bottom-0 w-0.5 bg-[#2563EB] shadow-sm pointer-events-none"
          style={{ left: `${splitPct}%` }}
        >
          <span className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#2563EB] text-white text-[10px] font-bold flex items-center justify-center shadow">
            ↔
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3 text-xs text-slate-500">
        <span>Original</span>
        <input
          type="range"
          min={5}
          max={95}
          value={splitPct}
          onChange={(e) => setSplitPct(Number(e.target.value))}
          aria-label="Compare before and after image"
          className="flex-1 accent-[#2563EB] cursor-ew-resize"
        />
        <span>Result</span>
      </div>
    </div>
  );
}
