import { LifeBuoy } from "lucide-react";
import { Metadata } from "next";
import { LegalPageShell } from "../components/LegalPageShell";

export const metadata: Metadata = {
  title: "Grievance & Support",
  description:
    "How to reach WISDO TECH for privacy requests, content removal notices, technical support, and customer grievances.",
  alternates: { canonical: "https://wisdotech.in/grievance-support" },
};

export default function GrievanceSupportPage() {
  return (
    <LegalPageShell
      title="Grievance Redressal & Support"
      version="1.0"
      effectiveDate="December 5, 2026"
      activePath="/grievance-support"
      icon={<LifeBuoy className="w-6 h-6" />}
      summary="For customer support, privacy requests, consent withdrawal, copyright notices, or service grievances regarding WISDO TECH, WISDO Tools, or WISDO AI Tools, please contact our official desk directly."
    >
      <section className="rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-2 text-sm text-slate-700">
        <p>
          <strong>Brand / Operator:</strong> WISDO TECH
        </p>
        <p>
          <strong>Official Email:</strong>{" "}
          <a
            href="mailto:wisdotech1@gmail.com"
            className="text-[#0B4437] font-bold hover:underline"
          >
            wisdotech1@gmail.com
          </a>
        </p>
        <p>
          <strong>Operating Location:</strong> Chennai, Tamil Nadu, India
        </p>
        <p className="text-xs text-slate-500 pt-2 border-t border-slate-200">
          Pending Founder Confirmation: Named Grievance Officer contact details, formal business registration classification, and registered postal address will be published prior to paid commercial launch under Indian IT/DPDP Rules.
        </p>
      </section>

      <section className="space-y-2 text-sm text-slate-600">
        <h2 className="text-lg font-bold text-slate-900">
          Response Procedure
        </h2>
        <p>
          Please include the page URL (`/tools/...`, `/ai-tools/...`, or main website), a clear description of your inquiry or personal-data erasure request, and an active return email address. Do not attach confidential passwords or sensitive financial documents when emailing support.
        </p>
      </section>
    </LegalPageShell>
  );
}
