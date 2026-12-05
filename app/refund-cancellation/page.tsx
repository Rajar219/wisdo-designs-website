import { ReceiptText } from "lucide-react";
import { Metadata } from "next";
import { LegalPageShell } from "../components/LegalPageShell";

export const metadata: Metadata = {
  title: "Refund & Cancellation Policy",
  description:
    "Pre-launch commercial framework for future WISDO AI Tools subscriptions and credits (currently inactive; all active browser tools are free).",
  alternates: { canonical: "https://wisdotech.in/refund-cancellation" },
};

export default function RefundCancellationPage() {
  return (
    <LegalPageShell
      title="Refund & Cancellation Policy (Future Launch Notice)"
      version="1.0-prelaunch"
      effectiveDate="December 5, 2026"
      activePath="/refund-cancellation"
      icon={<ReceiptText className="w-6 h-6" />}
      summary="IMPORTANT NOTICE: Paid subscriptions, credit purchases, and online payment gateways are NOT currently active on WISDO Tools or WISDO AI Tools. All active utilities and business intelligence previews remain free to use."
    >
      <section className="space-y-3 text-sm text-slate-600">
        <h2 className="text-lg font-bold text-slate-900">
          1. Pre-Monetization Status
        </h2>
        <p>
          WISDO TECH does not currently charge subscription fees or sell credits on{" "}
          <code className="px-1 py-0.5 bg-slate-100 rounded">/tools</code> or{" "}
          <code className="px-1 py-0.5 bg-slate-100 rounded">/ai-tools</code>. No automated charges or recurring mandates exist today. For bespoke custom client software agreements, commercial terms are governed solely by individual signed client proposals.
        </p>
      </section>

      <section className="space-y-3 text-sm text-slate-600">
        <h2 className="text-lg font-bold text-slate-900">
          2. Standards for Future Paid SaaS Launch
        </h2>
        <p>
          Before any paid plan or credit pack launches in the future, this policy will be finalized with approved legal and tax counsel and will publish:
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Exact INR pricing, applicable GST invoice breakdown, billing cadence, and plan usage limits prior to checkout.</li>
          <li>Explicit affirmative renewal disclosures—zero pre-checked boxes, zero hidden fees, and one-click online cancellation without dark patterns.</li>
          <li>Clear statutory refund eligibility rules, duplicate-charge reversal windows, and Consumer Protection Act 2019 grievance recourse.</li>
        </ul>
      </section>
    </LegalPageShell>
  );
}
