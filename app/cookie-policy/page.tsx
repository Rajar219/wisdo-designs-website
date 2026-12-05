import { Cookie } from "lucide-react";
import { Metadata } from "next";
import { LegalPageShell } from "../components/LegalPageShell";
import { PrivacyPreferencesWidget } from "../components/PrivacyPreferencesWidget";

export const metadata: Metadata = {
  title: "Cookie & Storage Policy",
  description:
    "How WISDO TECH uses strictly essential browser localStorage and manages future analytics or advertising consent preferences.",
  alternates: { canonical: "https://wisdotech.in/cookie-policy" },
};

export default function CookiePolicyPage() {
  return (
    <LegalPageShell
      title="Cookie & Consent Policy"
      version="1.0"
      effectiveDate="December 5, 2026"
      activePath="/cookie-policy"
      icon={<Cookie className="w-6 h-6" />}
      summary="WISDO TECH currently loads ZERO third-party advertising networks and ZERO cross-site marketing trackers. We only use lightweight local browser storage for utility favourites, recently used shortcuts, and saving your privacy preference."
    >
      <PrivacyPreferencesWidget />

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">
          1. Essential Local Browser Storage
        </h2>
        <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-600">
          <li>
            <code className="px-1 py-0.5 bg-slate-100 rounded">wisdo_tools_recent_v1</code>{" "}
            — Stores up to 6 tool names recently opened in WISDO Tools so you can return quickly. Contains zero file bytes or filenames.
          </li>
          <li>
            <code className="px-1 py-0.5 bg-slate-100 rounded">wisdo_tools_favorites_v1</code>{" "}
            — Stores pinned tool names selected via the star icon.
          </li>
          <li>
            <code className="px-1 py-0.5 bg-slate-100 rounded">wisdo_privacy_prefs_v1</code>{" "}
            — Saves your consent choices cleanly inside your own browser.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">
          2. Future Analytics &amp; Google AdSense Consent Controls
        </h2>
        <p className="text-sm text-slate-600">
          Optional analytics and Google AdSense scripts remain disabled (`NEXT_PUBLIC_WISDO_ADS_ENABLED=false`). If advertising or optional analytics are enabled later, any required regional Consent Management Platform (including IAB TCF signals for EEA/UK/Switzerland traffic and DPDP consent notices for India) will gate optional scripts prior to activation and never share uploaded documents or financial inputs with ad partners.
        </p>
      </section>
    </LegalPageShell>
  );
}
