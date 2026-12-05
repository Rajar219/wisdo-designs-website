import React from "react";
import type { Metadata } from "next";
import {
  getAllAITools,
  getBatchStatusSummary,
} from "../../lib/ai-tools/registry";
import { AdminConsolePreview } from "./AdminConsolePreview";

export const metadata: Metadata = {
  title: "Admin Governance Preview | WISDO AI Tools",
  description:
    "Internal read-only platform governance, tool availability matrix, and security policy preview.",
  robots: { index: false, follow: false },
};

export default function AIToolsAdminPage() {
  const tools = getAllAITools();
  const summary = getBatchStatusSummary();

  return <AdminConsolePreview tools={tools} summary={summary} />;
}
