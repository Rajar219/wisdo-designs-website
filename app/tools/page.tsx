import React from "react";
import type { Metadata } from "next";
import { getUtilityTools } from "../lib/ai-tools/registry";
import { ToolsHubClient } from "./components/ToolsHubClient";
import { AdSlotPlaceholder } from "../ai-tools/components/AdSlotPlaceholder";

export const metadata: Metadata = {
  title: {
    absolute: "WISDO Tools – Free Browser-Local PDF & Image Utilities | WISDO TECH",
  },
  description:
    "Merge, split, rotate, organize PDFs and convert, compress, resize, crop, or watermark images directly in your browser without uploading files.",
  alternates: {
    canonical: "https://wisdodesigns.com/tools",
  },
  openGraph: {
    title: "WISDO Tools – Everyday File & Image Utilities",
    description:
      "Fast, browser-local PDF and image utilities from WISDO TECH. Simple, private, and free.",
    url: "https://wisdodesigns.com/tools",
    type: "website",
  },
};

export default function WisdoToolsPage() {
  const utilityTools = getUtilityTools();

  return (
    <>
      <ToolsHubClient tools={utilityTools} />
      <div className="bg-[#F7F9FC] px-4 sm:px-6 lg:px-8 pb-6">
        <div className="max-w-7xl mx-auto">
          <AdSlotPlaceholder placement="marketplace_footer" routePath="/tools" />
        </div>
      </div>
    </>
  );
}
