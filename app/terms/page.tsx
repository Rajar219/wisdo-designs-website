import { FileText } from "lucide-react";
import { Metadata } from "next";
import Link from "next/link";
import { LegalPageShell } from "../components/LegalPageShell";
import { WISDO_CONTACT } from "../lib/contact-config";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "Terms governing the WISDO TECH agency site, WISDO Tools browser utilities, WISDO AI Tools business intelligence previews, user content ownership, and lawful usage.",
  alternates: {
    canonical: "https://wisdotech.in/terms",
  },
};

export default function TermsPage() {
  return (
    <LegalPageShell
      title="Terms & Conditions"
      version="2.0"
      effectiveDate="December 5, 2026"
      activePath="/terms-of-service"
      icon={<FileText className="w-6 h-6" />}
      summary="By accessing wisdotech.in, WISDO Tools (/tools), or WISDO AI Tools (/ai-tools), you agree to these Terms alongside our Privacy Policy and Acceptable Use Policy. You retain full ownership of all documents, images, and business figures processed in your browser."
    >
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">
          1. Scope of Services &amp; Beta / Preview Tools
        </h2>
        <p className="text-sm text-slate-600">
          WISDO TECH operates both bespoke client engineering/design services and open-access software tools under <strong>WISDO Tools</strong> and <strong>WISDO AI Tools</strong>. Free browser utilities and Business Intelligence tools labeled <em>Preview</em> or <em>Interactive</em> are provided without fee during open public evaluation. Unfinished utilities labeled <em>Coming Soon</em> remain disabled until verified.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">
          2. Your Ownership of Files &amp; Business Data
        </h2>
        <p className="text-sm text-slate-600">
          WISDO TECH claims <strong>no ownership rights</strong> over PDFs, Word documents, spreadsheets, images, or business financial inputs you open in WISDO Tools or WISDO AI Tools. Because active Batch tools execute inside your browser, we do not inspect, store, or claim intellectual property over your outputs.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">
          3. Authorized Document Processing &amp; Copyright Responsibilities
        </h2>
        <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-600">
          <li>
            You represent that you own or hold lawful permission/copyright authority to edit, convert, crop, watermark, or extract text from any document processed via our utilities.
          </li>
          <li>
            Our Unlock PDF utility strictly requires entering an authorized password held by the lawful owner. Attempting unauthorized password bypass or document forgery violates our{" "}
            <Link href="/acceptable-use" className="text-[#0B4437] font-semibold hover:underline">
              Acceptable Use Policy
            </Link>
            .
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">
          4. Processing Limitations &amp; Decision Support Disclaimer
        </h2>
        <p className="text-sm text-slate-600">
          Complex PDF formatting conversions (such as PDF↔Word or PDF→Excel) extract text coordinates and selectable structures cleanly rather than guaranteeing pixel-identical desktop publishing fidelity. Business Doctor AI and Profit Intelligence AI depend strictly on figures you enter and serve informational planning only—never regulated tax, audit, or legal advice. Read full details on our{" "}
          <Link href="/ai-disclaimer" className="text-[#0B4437] font-semibold hover:underline">
            AI &amp; Financial Disclaimer
          </Link>
          .
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">
          5. Intellectual Property &amp; Third-Party Open-Source Components
        </h2>
        <p className="text-sm text-slate-600">
          WISDO TECH trademarks, interface design, custom copy, and proprietary software remain owned by WISDO TECH. Third-party open-source libraries embedded in browser tools are governed by their respective licenses documented on our{" "}
          <Link href="/third-party-licenses" className="text-[#0B4437] font-semibold hover:underline">
            Third-Party Licenses
          </Link>{" "}
          page.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">
          6. Consumer Protection &amp; Fair Liability Boundaries
        </h2>
        <p className="text-sm text-slate-600">
          Service uptime may change during maintenance or browser memory limits (`25 MB` max single file). Nothing in these Terms waives non-excludable statutory consumer protection rights or mandatory legal protections under applicable laws of India, including the{" "}
          <strong>Consumer Protection Act, 2019</strong>.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">
          7. Future Paid Subscriptions &amp; Dispute Contact
        </h2>
        <p className="text-sm text-slate-600">
          No paid subscriptions or charges are active today. Future subscription renewals, GST invoices, and cancellations will be governed transparently under published terms at{" "}
          <Link href="/refund-cancellation" className="text-[#0B4437] font-semibold hover:underline">
            Refund &amp; Cancellation Terms
          </Link>
          . Questions or complaints may be addressed to{" "}
          <a href={WISDO_CONTACT.mailtoHref} className="text-[#0B4437] font-semibold hover:underline">
            {WISDO_CONTACT.email}
          </a>{" "}
          or{" "}
          <a href={WISDO_CONTACT.telHref} className="text-[#0B4437] font-semibold hover:underline">
            {WISDO_CONTACT.phoneDisplay}
          </a>
          .
        </p>
      </section>
    </LegalPageShell>
  );
}
