import { ShieldAlert } from "lucide-react";
import { Metadata } from "next";
import { LegalPageShell } from "../components/LegalPageShell";

export const metadata: Metadata = {
  title: "Acceptable Use Policy",
  description:
    "Lawful usage requirements prohibiting document forgery, unauthorized password cracking, malware payloads, copyright infringement, and automated abuse on WISDO platforms.",
  alternates: { canonical: "https://wisdotech.in/acceptable-use" },
};

export default function AcceptableUsePage() {
  return (
    <LegalPageShell
      title="Acceptable Use Policy"
      version="1.0"
      effectiveDate="December 5, 2026"
      activePath="/acceptable-use"
      icon={<ShieldAlert className="w-6 h-6" />}
      summary="All visitors using WISDO TECH, WISDO Tools, and WISDO AI Tools agree to handle only lawfully authorized files and act cleanly within browser and server safety limits."
    >
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">
          1. Strictly Prohibited Document &amp; Content Uses
        </h2>
        <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-600">
          <li>
            <strong>Unauthorized Access &amp; Cracking:</strong> Attempting to unlock or inspect password-protected PDFs without legal authority or an authorized password supplied directly by the owner. WISDO Tools never performs password cracking or brute-force bypassing.
          </li>
          <li>
            <strong>Forgery &amp; Identity Fraud:</strong> Fabricating, tampering with, or falsifying government IDs, academic certificates, invoices, GST filings, court records, or signed contracts.
          </li>
          <li>
            <strong>Copyright &amp; Watermark Stripping:</strong> Processing third-party copyrighted books, photography, or commercial works without license or stripping legitimate rights notices unlawfully.
          </li>
          <li>
            <strong>Privacy Violations:</strong> Unlawfully extracting or compiling personal data of third parties without a lawful basis.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">
          2. Security &amp; Infrastructure Abuse Prohibitions
        </h2>
        <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-600">
          <li>Uploading spoofed binaries, malformed archives, zip/decompression bombs, macro viruses, or XXE/XSS payloads.</li>
          <li>Automated scraping, DDoS requests, evasion of future rate limits, or unauthorized security scanning against production endpoints.</li>
          <li>Misusing PDF annotation/editing outputs as certified cryptographic redactions (permanent redaction tools remain disabled until verified true stream sanitization is released).</li>
        </ul>
      </section>
    </LegalPageShell>
  );
}
