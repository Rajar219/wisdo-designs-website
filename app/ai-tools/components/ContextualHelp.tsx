"use client";

import React, { useState } from "react";
import { HelpCircle } from "lucide-react";

interface ContextualHelpProps {
  term: string;
  explanation: string;
}

export function ContextualHelp({ term, explanation }: ContextualHelpProps) {
  const [open, setOpen] = useState(false);

  return (
    <span className="relative inline-flex items-center ml-1.5 align-middle">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        onBlur={() => setOpen(false)}
        aria-label={`Explain ${term}`}
        aria-expanded={open}
        className="inline-flex items-center justify-center w-4 h-4 rounded-full text-[#737873] hover:text-[#0E4D38] focus:outline-none focus:ring-2 focus:ring-[#0E4D38]/25 transition-colors cursor-pointer"
      >
        <HelpCircle className="w-3.5 h-3.5" />
      </button>
      {open && (
        <span
          role="tooltip"
          className="absolute left-0 sm:left-1/2 sm:-translate-x-1/2 bottom-full mb-2 z-50 w-60 sm:w-64 rounded-lg bg-[#111311] text-[#FAFAF8] text-[11.5px] leading-relaxed p-2.5 shadow-lg border border-[#2B2F2B] font-normal normal-case tracking-normal text-left"
        >
          <span className="font-semibold text-white block mb-0.5">{term}</span>
          {explanation}
        </span>
      )}
    </span>
  );
}
