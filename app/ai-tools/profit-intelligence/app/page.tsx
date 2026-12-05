import React from "react";
import { Metadata } from "next";
import { ProfitIntelligenceDashboard } from "../ProfitIntelligenceDashboard";

export const metadata: Metadata = {
  title: "Profit Intelligence AI Workspace | WISDO",
  description:
    "Interactive Profit Intelligence AI workspace for unit economics, break-even visualization, pricing scenarios, and discount impact.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ProfitIntelligenceAppPage() {
  return <ProfitIntelligenceDashboard />;
}
