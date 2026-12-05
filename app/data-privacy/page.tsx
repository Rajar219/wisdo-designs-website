import { HardDrive } from "lucide-react";
import { Metadata } from "next";
import { LegalPageShell } from "../components/LegalPageShell";

export const metadata: Metadata = {
  title: "Data & File Privacy",
  description:
    "How every live utility in WISDO Tools and WISDO AI Tools handles your files, temporary browser memory, and cleanup controls.",
  alternates: { canonical: "https://wisdotech.in/data-privacy" },
};

export default function DataPrivacyPage() {
  return (
    <LegalPageShell
      title="Data & File Privacy Architecture"
      version="1.0"
      effectiveDate="December 5, 2026"
      activePath="/data-privacy"
      icon={<HardDrive className="w-6 h-6" />}
      summary="Every live utility released today under WISDO Tools (22 utilities) and Business Intelligence (2 workspaces) processes files and financial inputs locally inside your browser session—without transmitting uploaded documents or numbers to WISDO servers."
    >
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">
          1. Zero-Upload Browser Processing Guarantee
        </h2>
        <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-600">
          <li>
            <strong>All 22 Live WISDO Tools Utilities</strong> (`merge-pdf`, `split-pdf`, `rotate-pdf`, `organize-pdf`, `compress-pdf`, `pdf-editor`, `protect-pdf`, `unlock-pdf`, `pdf-to-word`, `pdf-to-excel`, `pdf-to-image`, `word-to-pdf`, `image-to-pdf`, `image-converter`, `image-compressor`, `image-resizer`, `image-cropper`, `image-watermark`, `csv-to-excel`, `excel-to-csv`, `json-to-csv`, `xml-to-json`): Run 100% locally using client JS &amp; Web Worker (`pdfjs-dist`). Zero files leave your device.
          </li>
          <li>
            <strong>Image EXIF Metadata Stripping:</strong> Processed image exports re-render through HTML5 Canvas, dropping embedded EXIF GPS location tags and camera serials automatically.
          </li>
          <li>
            <strong>Spreadsheet &amp; XML Guards:</strong> CSV/Excel exports neutralize leading formula prefixes (`=`, `+`, `-`, `@`), and XML parsing strictly blocks `DOCTYPE` / `ENTITY` XXE directives.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">
          2. Memory Lifecycle &amp; Session Clearing
        </h2>
        <p className="text-sm text-slate-600">
          Generated files live only as temporary browser `Blob` object URLs inside tab memory. Clicking <strong>Clear</strong>, <strong>Start Over</strong>, <strong>New Analysis</strong>, or closing your tab immediately revokes temporary URLs and releases memory. No filenames, contents, or entered financial figures are written to analytics or persistent logs.
        </p>
      </section>
    </LegalPageShell>
  );
}
