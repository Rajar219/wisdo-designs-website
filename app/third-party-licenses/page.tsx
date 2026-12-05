import { Scale } from "lucide-react";
import { Metadata } from "next";
import { LegalPageShell } from "../components/LegalPageShell";

export const metadata: Metadata = {
  title: "Third-Party Licenses & Notices",
  description:
    "Open-source software notices and licensing attributions for client-side libraries powering WISDO TECH, WISDO Tools, and WISDO AI Tools.",
  alternates: { canonical: "https://wisdotech.in/third-party-licenses" },
};

const CORE_NOTICES = [
  {
    name: "Next.js",
    version: "16.1.6",
    license: "MIT License",
    copyright: "Copyright (c) Vercel, Inc.",
    role: "Application framework and routing",
  },
  {
    name: "React & React DOM",
    version: "19.2.3",
    license: "MIT License",
    copyright: "Copyright (c) Meta Platforms, Inc. and affiliates.",
    role: "User interface rendering runtime",
  },
  {
    name: "pdf-lib",
    version: "1.17.1",
    license: "MIT License",
    copyright: "Copyright (c) 2019 Andrew Dillon",
    role: "Client-side PDF creation, merging, splitting, rotation & annotations",
  },
  {
    name: "pdfjs-dist (PDF.js)",
    version: "6.5.438",
    license: "Apache License 2.0",
    copyright: "Copyright Mozilla Foundation and contributors",
    role: "Browser Web Worker PDF page rendering & text extraction",
  },
  {
    name: "fflate",
    version: "0.8.3",
    license: "MIT License",
    copyright: "Copyright (c) 2023 Arjun Barrett",
    role: "High-speed ZIP archive & XLSX OOXML compression/parsing",
  },
  {
    name: "docx",
    version: "9.16.2",
    license: "MIT License",
    copyright: "Copyright (c) Dolan Miu",
    role: "Browser OOXML (.docx) Word document generation",
  },
  {
    name: "mammoth",
    version: "1.13.0",
    license: "BSD-2-Clause License",
    copyright: "Copyright (c) Michael Williamson",
    role: "Browser .docx text extraction for Word-to-PDF",
  },
  {
    name: "@pdfsmaller/pdf-encrypt-lite",
    version: "1.2.0",
    license: "MIT License",
    copyright: "Copyright (c) pdfsmaller contributors",
    role: "Browser PDF standard password encryption",
  },
  {
    name: "lucide-react",
    version: "0.577.0",
    license: "ISC License",
    copyright: "Copyright (c) Lucide Contributors / Cole Bemis (Feather)",
    role: "UI vector icons",
  },
  {
    name: "zod",
    version: "4.6.7",
    license: "MIT License",
    copyright: "Copyright (c) Colin McDonnell",
    role: "Runtime schema validation",
  },
  {
    name: "sharp / sharp-libvips (Build / Server Image Optimization)",
    version: "0.34.5 / 0.35.5",
    license: "Apache-2.0 (sharp) / LGPL-3.0-or-later (unmodified dynamic libvips runtime)",
    copyright: "Copyright Lovell Fuller and libvips contributors",
    role: "Server-side Next.js static image optimization (not distributed in client JS)",
  },
  {
    name: "Google Web Fonts (Outfit, Orbitron, Inter, Playfair Display, Mukta Malar)",
    version: "Static Build Subsets",
    license: "SIL Open Font License 1.1 (OFL-1.1)",
    copyright: "Copyright respective font authors",
    role: "Editorial and multilingual typography",
  },
];

export default function ThirdPartyLicensesPage() {
  return (
    <LegalPageShell
      title="Third-Party Open-Source Licenses"
      version="1.0"
      effectiveDate="December 5, 2026"
      activePath="/third-party-licenses"
      icon={<Scale className="w-6 h-6" />}
      summary="WISDO TECH respects open-source creators and retains all required third-party notices. Ownership and copyright of every third-party library remain exclusively with its respective authors."
    >
      <div className="overflow-x-auto rounded-2xl border border-slate-200">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <th className="py-3 px-4 font-bold">Component</th>
              <th className="py-3 px-4 font-bold">Version</th>
              <th className="py-3 px-4 font-bold">License</th>
              <th className="py-3 px-4 font-bold">Purpose &amp; Attribution</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {CORE_NOTICES.map((item) => (
              <tr key={item.name} className="hover:bg-slate-50/70">
                <td className="py-3 px-4 font-bold text-slate-900">
                  {item.name}
                </td>
                <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                  {item.version}
                </td>
                <td className="py-3 px-4 text-[#0B4437] font-semibold">
                  {item.license}
                </td>
                <td className="py-3 px-4 text-slate-600">
                  <p>{item.role}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {item.copyright}
                  </p>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-slate-500">
        Full raw text notices and transitive package attestations are maintained in repository artifact{" "}
        <code className="px-1 py-0.5 bg-slate-100 rounded">THIRD_PARTY_NOTICES.txt</code>.
      </p>
    </LegalPageShell>
  );
}
