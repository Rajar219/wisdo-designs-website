"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

interface ExpandableDisclosureProps {
  label: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

export function ExpandableDisclosure({
  label,
  children,
  defaultOpen = false,
}: ExpandableDisclosureProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="pt-2 border-t border-[#ECECE7]">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#525852] hover:text-[#111311] transition-colors cursor-pointer"
      >
        <ChevronDown
          className={`w-3.5 h-3.5 transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
        />
        <span>{label}</span>
      </button>
      {open && <div className="mt-2.5 space-y-1.5 text-[12px] text-[#525852]">{children}</div>}
    </div>
  );
}
