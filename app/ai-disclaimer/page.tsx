import { AlertTriangle } from "lucide-react";
import { Metadata } from "next";
import { LegalPageShell } from "../components/LegalPageShell";

export const metadata: Metadata = {
  title: "AI & Financial Disclaimer",
  description:
    "Understand the deterministic calculations, rule-based diagnostics, and informational limits of Business Doctor AI, Profit Intelligence AI, and GENESIS AI.",
  alternates: { canonical: "https://wisdotech.in/ai-disclaimer" },
};

export default function AIDisclaimerPage() {
  return (
    <LegalPageShell
      title="AI & Financial Disclaimer"
      version="1.0"
      effectiveDate="December 5, 2026"
      activePath="/ai-disclaimer"
      icon={<AlertTriangle className="w-6 h-6" />}
      summary="WISDO AI Tools provide informational decision support for small and growing businesses. They are NOT a substitute for a Chartered Accountant, registered financial advisor, tax practitioner, or qualified legal counsel."
    >
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">
          1. Exact Calculations vs. Rules vs. Trained AI Models
        </h2>
        <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-600">
          <li>
            <strong>Deterministic Mathematics:</strong> Margin percentages, monthly operating surplus, break-even unit volumes, and discount leakage tables inside Business Doctor AI and Profit Intelligence AI use exact arithmetic computed strictly from the figures you type. Accuracy depends completely on the accuracy of your inputs.
          </li>
          <li>
            <strong>Grounded SMB Domain Rules:</strong> Risk checks, expense concentration warnings, and 30/90-day priority recommendations follow structured small-business guidelines authored by WISDO TECH. They do not represent trained machine-learning inference.
          </li>
          <li>
            <strong>Machine-Learning Forecasting (Inactive):</strong> Automated demand elasticity and historical sales forecasting remain disabled until validated with sufficient historical records and disclosed explicitly.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">
          2. No Guaranteed Financial Outcomes
        </h2>
        <p className="text-sm text-slate-600">
          What-if pricing scenarios and diagnostic insights illustrate mathematical relationships under steady-volume assumptions. Actual customer demand, supplier terms, GST obligations, local competition, and operating results vary. WISDO TECH does not guarantee profit increases, cost reductions, or tax compliance outcomes.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">
          3. Conversational Assistant Notice (GENESIS AI)
        </h2>
        <p className="text-sm text-slate-600">
          Automated website chat responses provided by GENESIS AI on WISDO TECH marketing pages are informational guidance about WISDO services and may contain mistakes. Formal scope, pricing, and delivery timelines are binding only when executed in a signed Statement of Work.
        </p>
      </section>
    </LegalPageShell>
  );
}
