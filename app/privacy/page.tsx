import { Shield } from "lucide-react";
import { Metadata } from "next";
import Link from "next/link";
import { LegalPageShell } from "../components/LegalPageShell";
import { WISDO_CONTACT } from "../lib/contact-config";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How WISDO TECH handles project enquiries, browser-local utilities on WISDO Tools, financial inputs in WISDO AI Tools, GENESIS AI conversations, cookies, and Indian privacy obligations.",
  alternates: {
    canonical: "https://wisdotech.in/privacy",
  },
};

export default function PrivacyPage() {
  return (
    <LegalPageShell
      title="Privacy Policy"
      version="2.0"
      effectiveDate="December 5, 2026"
      activePath="/privacy-policy"
      icon={<Shield className="w-6 h-6" />}
      summary="This policy covers the main WISDO TECH agency website, WISDO Tools (/tools), WISDO AI Tools (/ai-tools), and GENESIS AI. PDF and image utilities and current Business Intelligence workspaces process files and numbers locally in your browser without uploading them to WISDO servers. Standard hosting connection logs still apply at our edge hosting provider (Vercel)."
    >
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">
          1. Scope &amp; Services Covered
        </h2>
        <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-600">
          <li>
            <strong>WISDO TECH Agency Website:</strong> Main informational pages, Contact (<Link href="/contact" className="text-[#0B4437] font-semibold hover:underline">/contact</Link>), and Project Discovery (<Link href="/quote" className="text-[#0B4437] font-semibold hover:underline">/quote</Link>).
          </li>
          <li>
            <strong>WISDO Tools (<Link href="/tools" className="text-[#0B4437] font-semibold hover:underline">/tools</Link>):</strong> Client-side PDF, image, spreadsheet, JSON, and XML browser utilities.
          </li>
          <li>
            <strong>WISDO AI Tools (<Link href="/ai-tools" className="text-[#0B4437] font-semibold hover:underline">/ai-tools</Link>):</strong> Interactive browser-local Business Doctor AI and Profit Intelligence AI previews.
          </li>
          <li>
            <strong>GENESIS AI Assistant:</strong> Available only on main marketing pages (intentionally hidden inside utility and BI workspaces) to answer website and service questions inside your browser session.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">
          2. Where Processing Occurs &amp; Information Collected
        </h2>
        <div className="space-y-3 text-sm text-slate-600">
          <p>
            <strong>a) Contact &amp; Quotation Submissions:</strong> When you submit our enquiry forms, your name, email address, phone/WhatsApp number, organization name (optional), and project scope are processed to respond to your enquiry. Forms enforce automated malicious link blocking and let you review WhatsApp/Gmail drafts before sending.
          </p>
          <p>
            <strong>b) WISDO Tools File Processing (On-Device):</strong> Files you drop into live PDF, image, Word/Excel/CSV, JSON, and XML utilities are processed strictly inside your browser tab memory and Web Worker. Uploaded files, filenames, and extracted outputs are <strong>not transmitted</strong> to WISDO TECH servers or third-party AI APIs. Object URLs clear when you click Clear / Start Over or close the tab.
          </p>
          <p>
            <strong>c) Business Financial Inputs (On-Device):</strong> Sales figures, material/stock costs, rent, salaries, cash balances, and pricing scenarios entered into Business Doctor AI or Profit Intelligence AI run locally in your browser without server transmission.
          </p>
          <p>
            <strong>d) Hosting &amp; Infrastructure Logs:</strong> Our hosting infrastructure (Vercel Inc.) processes standard HTTP connection metadata (IP address, user agent, requested URL, timestamp) at CDN edge nodes for routing, DDoS mitigation, and security monitoring. We do not claim zero technical telemetry at the HTTP network layer.
          </p>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">
          3. Cookies, Local Storage &amp; Preferences
        </h2>
        <p className="text-sm text-slate-600">
          We store only non-sensitive browser-local preferences in{" "}
          <code className="px-1 py-0.5 rounded bg-slate-100">localStorage</code>{" "}
          (pinned favourite utilities, recently opened utilities, and your explicit consent toggle). Advertising pixels and paid-plan cookies are disabled. Manage or clear these preferences anytime on our{" "}
          <Link href="/cookie-policy" className="text-[#0B4437] font-semibold hover:underline">
            Cookie Policy
          </Link>{" "}
          page.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">
          4. Legal Grounds &amp; Indian Privacy Compliance (DPDP Act 2023)
        </h2>
        <p className="text-sm text-slate-600">
          We process personal information collected via enquiry forms on the basis of your explicit consent and legitimate steps requested prior to service engagement, aligned with the Indian{" "}
          <strong>Information Technology Act, 2000</strong> (SPDI Rules during transition),{" "}
          <strong>CERT-In</strong> security directions, and phased commencement of the{" "}
          <strong>Digital Personal Data Protection (DPDP) Act, 2023</strong> &amp;{" "}
          <strong>DPDP Rules, 2025</strong> (G.S.R. 846(E)). You retain rights to access, correct, update, or request erasure of consultation records, and to withdraw consent at any time.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">
          5. Retention, Third Parties, Security &amp; Children
        </h2>
        <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-600">
          <li>
            <strong>Retention:</strong> Consultation correspondence is retained only while needed to fulfill your inquiry or legal obligations; browser utility files are never stored server-side.
          </li>
          <li>
            <strong>Third-Party Infrastructure:</strong> Vercel Inc. (CDN/hosting), Google LLC (Gmail communication when used), and Meta Platforms Inc. (WhatsApp Web when initiated by you). International CDN routing may involve cross-border edge transit handled under TLS encryption.
          </li>
          <li>
            <strong>Security:</strong> Enforced HTTPS/HSTS, strict CSP headers, file magic-byte verification, XXE blocking, formula neutralization, and input sanitization.
          </li>
          <li>
            <strong>Children:</strong> Services and business utilities are intended for adults and businesses, not knowingly targeted at children under 18.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">
          6. Future Accounts, Analytics &amp; Advertising
        </h2>
        <p className="text-sm text-slate-600">
          Multi-user accounts, database storage, paid subscriptions, and advertisements are currently disabled. Before any future server-side document tool, analytics, or Google AdSense slot is enabled, this policy and explicit user consent prompts will be updated prior to transmission.
        </p>
      </section>

      <section className="pt-4 border-t border-slate-100 space-y-2 text-sm text-slate-600">
        <h2 className="text-lg font-bold text-slate-900">
          7. Privacy Requests &amp; Grievance Contact
        </h2>
        <p>
          For access, correction, erasure, consent withdrawal, or complaints, contact{" "}
          <a
            href={WISDO_CONTACT.mailtoHref}
            className="text-[#0B4437] font-semibold hover:underline"
          >
            {WISDO_CONTACT.email}
          </a>{" "}
          or call/WhatsApp{" "}
          <a
            href={WISDO_CONTACT.telHref}
            className="text-[#0B4437] font-semibold hover:underline"
          >
            {WISDO_CONTACT.phoneDisplay}
          </a>
          , or see our{" "}
          <Link href="/grievance-support" className="text-[#0B4437] font-semibold hover:underline">
            Grievance &amp; Support
          </Link>{" "}
          page. *(Formal legal entity registration type, registered office postal address, and appointed Grievance Officer name will be published here once confirmed in writing by the founder.)*
        </p>
      </section>
    </LegalPageShell>
  );
}
