"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Archive,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  FileText,
  Highlighter,
  Loader2,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Type,
  Upload,
  XCircle,
} from "lucide-react";
import type { AIToolDefinition } from "../../lib/ai-tools/registry";
import {
  annotatePdfBuffer,
  compressPdfBuffer,
  docxBufferToPdfBuffer,
  extractPdfToDocxBuffer,
  extractPdfToXlsxBuffer,
  protectPdfWithPassword,
  renderPdfPagesToImages,
  unlockPdfWithAuthorizedPassword,
  type PdfAnnotationSpec,
} from "../../lib/ai-tools/batch-b/pdf-advanced-processor";
import {
  FILE_SECURITY_LIMITS,
  sanitizeFilename,
} from "../../lib/ai-tools/security/file-validator";
import { ToolVisualIcon } from "./ToolVisualIcon";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function AdvancedPdfStageWorkspace({
  tool,
}: {
  tool: AIToolDefinition;
}) {
  const isWordInput = tool.slug === "word-to-pdf";
  const [fileName, setFileName] = useState<string>("");
  const [rawBytes, setRawBytes] = useState<Uint8Array | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Tool-specific options
  const [imgFormat, setImgFormat] = useState<"image/png" | "image/jpeg">(
    "image/png"
  );
  const [imgScale, setImgScale] = useState<number>(1.5);
  const [imgRange, setImgRange] = useState<string>("");

  const [compressMode, setCompressMode] = useState<
    "lossless" | "balanced" | "compact"
  >("lossless");

  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);

  // PDF Editor preview + annotation state
  const [editorPreviewUrl, setEditorPreviewUrl] = useState<string | null>(null);
  const [editorPageNum, setEditorPageNum] = useState<number>(1);
  const [annotations, setAnnotations] = useState<PdfAnnotationSpec[]>([
    {
      id: "ann-1",
      pageNumber: 1,
      kind: "text",
      xPct: 12,
      yPct: 12,
      text: "APPROVED",
      fontSize: 16,
      colorHex: "#2563EB",
    },
  ]);

  // Output artifacts
  const [binaryResult, setBinaryResult] = useState<{
    fileName: string;
    url: string;
    bytesLength: number;
    summary: string;
  } | null>(null);

  const [pageImagesResult, setPageImagesResult] = useState<{
    pages: {
      pageNumber: number;
      fileName: string;
      url: string;
      width: number;
      height: number;
      bytesLength: number;
    }[];
    zipUrl?: string;
    zipName?: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const urlsRef = useRef<string[]>([]);

  useEffect(() => {
    const urls = urlsRef.current;
    return () => {
      abortRef.current?.abort();
      for (const u of urls) URL.revokeObjectURL(u);
    };
  }, []);

  const clearOutputs = () => {
    if (binaryResult?.url) URL.revokeObjectURL(binaryResult.url);
    if (pageImagesResult) {
      for (const p of pageImagesResult.pages) URL.revokeObjectURL(p.url);
      if (pageImagesResult.zipUrl) URL.revokeObjectURL(pageImagesResult.zipUrl);
    }
    setBinaryResult(null);
    setPageImagesResult(null);
  };

  const resetAll = () => {
    abortRef.current?.abort();
    clearOutputs();
    if (editorPreviewUrl) URL.revokeObjectURL(editorPreviewUrl);
    setEditorPreviewUrl(null);
    setFileName("");
    setRawBytes(null);
    setPassword("");
    setErrorMsg(null);
    setProgressPct(0);
    setProcessing(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const loadPreviewPageForEditor = async (
    bytes: Uint8Array,
    name: string,
    pageNum: number
  ) => {
    try {
      const rendered = await renderPdfPagesToImages(bytes, name, {
        format: "image/png",
        scale: 1.2,
        rangeText: String(pageNum),
      });
      if (rendered.pages[0]) {
        const url = URL.createObjectURL(rendered.pages[0].blob);
        urlsRef.current.push(url);
        setEditorPreviewUrl(url);
        setEditorPageNum(pageNum);
      }
    } catch {
      // Preview unavailable on encrypted or broken PDF; caught cleanly by main execution
    }
  };

  const handleFileSelected = async (file: File) => {
    setErrorMsg(null);
    clearOutputs();
    if (file.size > FILE_SECURITY_LIMITS.maxFileSizeBytes) {
      setErrorMsg(`"${sanitizeFilename(file.name)}" exceeds 25 MB limit.`);
      return;
    }
    const safeName = sanitizeFilename(file.name);
    const bytes = new Uint8Array(await file.arrayBuffer());
    setFileName(safeName);
    setRawBytes(bytes);

    if (tool.slug === "pdf-editor") {
      await loadPreviewPageForEditor(bytes, safeName, 1);
    }
  };

  const handleRun = async () => {
    if (!rawBytes) return;
    setErrorMsg(null);
    clearOutputs();
    const controller = new AbortController();
    abortRef.current = controller;
    setProcessing(true);
    setProgressPct(10);

    try {
      if (tool.slug === "pdf-to-image") {
        const out = await renderPdfPagesToImages(rawBytes, fileName, {
          format: imgFormat,
          scale: imgScale,
          rangeText: imgRange,
          signal: controller.signal,
          onProgress: setProgressPct,
        });
        const pages = out.pages.map((p) => {
          const url = URL.createObjectURL(p.blob);
          urlsRef.current.push(url);
          return {
            pageNumber: p.pageNumber,
            fileName: p.fileName,
            url,
            width: p.width,
            height: p.height,
            bytesLength: p.bytes.byteLength,
          };
        });
        let zipUrl: string | undefined;
        if (out.zipArtifact) {
          zipUrl = URL.createObjectURL(out.zipArtifact.blob);
          urlsRef.current.push(zipUrl);
        }
        setPageImagesResult({
          pages,
          zipUrl,
          zipName: out.zipArtifact?.fileName,
        });
      } else if (tool.slug === "compress-pdf") {
        const out = await compressPdfBuffer(rawBytes, fileName, {
          mode: compressMode,
          signal: controller.signal,
          onProgress: setProgressPct,
        });
        const copy = new Uint8Array(out.bytes.byteLength);
        copy.set(out.bytes);
        const url = URL.createObjectURL(
          new Blob([copy], { type: "application/pdf" })
        );
        urlsRef.current.push(url);
        const diffPct = Math.round(
          ((out.originalBytes - out.compressedBytes) / out.originalBytes) * 100
        );
        setBinaryResult({
          fileName: out.fileName,
          url,
          bytesLength: out.compressedBytes,
          summary: `${out.pageCount} pages · ${formatBytes(out.originalBytes)} → ${formatBytes(out.compressedBytes)} (${diffPct >= 0 ? `${diffPct}% smaller` : "already compact"})`,
        });
      } else if (tool.slug === "pdf-editor") {
        const out = await annotatePdfBuffer(
          rawBytes,
          fileName,
          annotations,
          controller.signal
        );
        const copy = new Uint8Array(out.bytes.byteLength);
        copy.set(out.bytes);
        const url = URL.createObjectURL(
          new Blob([copy], { type: "application/pdf" })
        );
        urlsRef.current.push(url);
        setBinaryResult({
          fileName: out.fileName,
          url,
          bytesLength: copy.byteLength,
          summary: `${out.pageCount} pages · ${annotations.length} annotation(s) saved permanently`,
        });
      } else if (tool.slug === "pdf-to-word") {
        const out = await extractPdfToDocxBuffer(
          rawBytes,
          fileName,
          setProgressPct,
          controller.signal
        );
        const copy = new Uint8Array(out.bytes.byteLength);
        copy.set(out.bytes);
        const url = URL.createObjectURL(
          new Blob([copy], {
            type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          })
        );
        urlsRef.current.push(url);
        setBinaryResult({
          fileName: out.fileName,
          url,
          bytesLength: copy.byteLength,
          summary: `${out.pageCount} pages · ${out.extractedCharacters} characters extracted into Word (.docx)`,
        });
      } else if (tool.slug === "pdf-to-excel") {
        const out = await extractPdfToXlsxBuffer(
          rawBytes,
          fileName,
          setProgressPct,
          controller.signal
        );
        const copy = new Uint8Array(out.bytes.byteLength);
        copy.set(out.bytes);
        const url = URL.createObjectURL(
          new Blob([copy], {
            type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          })
        );
        urlsRef.current.push(url);
        setBinaryResult({
          fileName: out.fileName,
          url,
          bytesLength: copy.byteLength,
          summary: `${out.pageCount} worksheet(s) · ${out.rowCount} tabular rows extracted to Excel (.xlsx)`,
        });
      } else if (tool.slug === "word-to-pdf") {
        const out = await docxBufferToPdfBuffer(
          rawBytes,
          fileName,
          controller.signal
        );
        const copy = new Uint8Array(out.bytes.byteLength);
        copy.set(out.bytes);
        const url = URL.createObjectURL(
          new Blob([copy], { type: "application/pdf" })
        );
        urlsRef.current.push(url);
        setBinaryResult({
          fileName: out.fileName,
          url,
          bytesLength: copy.byteLength,
          summary: `${out.pageCount} A4 pages generated from .docx document`,
        });
      } else if (tool.slug === "protect-pdf") {
        const out = await protectPdfWithPassword(rawBytes, fileName, password);
        const copy = new Uint8Array(out.bytes.byteLength);
        copy.set(out.bytes);
        const url = URL.createObjectURL(
          new Blob([copy], { type: "application/pdf" })
        );
        urlsRef.current.push(url);
        setBinaryResult({
          fileName: out.fileName,
          url,
          bytesLength: copy.byteLength,
          summary: "PDF locked with standard RC4-128 user & owner password",
        });
      } else if (tool.slug === "unlock-pdf") {
        const out = await unlockPdfWithAuthorizedPassword(
          rawBytes,
          fileName,
          password,
          setProgressPct,
          controller.signal
        );
        const copy = new Uint8Array(out.bytes.byteLength);
        copy.set(out.bytes);
        const url = URL.createObjectURL(
          new Blob([copy], { type: "application/pdf" })
        );
        urlsRef.current.push(url);
        setBinaryResult({
          fileName: out.fileName,
          url,
          bytesLength: copy.byteLength,
          summary: `${out.pageCount} pages unlocked using verified authorized password`,
        });
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setErrorMsg("Processing cancelled.");
      } else {
        setErrorMsg(err instanceof Error ? err.message : "Processing failed.");
      }
    } finally {
      setProcessing(false);
    }
  };

  const hasResult = Boolean(binaryResult || pageImagesResult);

  return (
    <div className="space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept={
          isWordInput
            ? ".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            : "application/pdf,.pdf"
        }
        onChange={(e) => {
          const picked = e.target.files?.[0];
          e.currentTarget.value = "";
          if (picked) void handleFileSelected(picked);
        }}
        className="hidden"
        id="wisdo-adv-pdf-input"
      />

      {errorMsg && (
        <div
          role="alert"
          className="max-w-3xl mx-auto rounded-xl border border-red-200 bg-red-50 px-4 py-3 flex items-start justify-between gap-3 text-xs text-red-900"
        >
          <div className="flex items-start gap-2.5">
            <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMsg(null)}
            className="text-red-700 font-semibold hover:underline shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* STAGE 3 RESULT */}
      {hasResult ? (
        <div className="max-w-3xl mx-auto rounded-3xl bg-white border border-slate-200 shadow-sm p-7 sm:p-9 space-y-6">
          {binaryResult && (
            <div className="text-center space-y-5">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 text-[#2563EB] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div>
                <h2 className="text-2xl font-extrabold text-slate-900">
                  Your file is ready!
                </h2>
                <p className="mt-1.5 text-sm text-slate-600">
                  {binaryResult.fileName} · {binaryResult.summary} ·{" "}
                  {formatBytes(binaryResult.bytesLength)}
                </p>
              </div>
              <div className="flex flex-col sm:flex-row justify-center gap-3">
                <a
                  href={binaryResult.url}
                  download={binaryResult.fileName}
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-bold shadow-md"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Result</span>
                </a>
                <button
                  type="button"
                  onClick={resetAll}
                  className="inline-flex items-center justify-center gap-2 px-5 py-4 rounded-2xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Start Over</span>
                </button>
              </div>
            </div>
          )}

          {pageImagesResult && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">
                    Rendered {pageImagesResult.pages.length} page images
                  </h2>
                  <p className="text-xs text-slate-500">
                    Click any page to download individually or grab the ZIP archive
                  </p>
                </div>
                <div className="flex gap-2">
                  {pageImagesResult.zipUrl && pageImagesResult.zipName && (
                    <a
                      href={pageImagesResult.zipUrl}
                      download={pageImagesResult.zipName}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] text-white text-xs font-bold"
                    >
                      <Archive className="w-4 h-4" />
                      <span>Download All (ZIP)</span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={resetAll}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    Start Over
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {pageImagesResult.pages.map((pg) => (
                  <div
                    key={pg.pageNumber}
                    className="rounded-xl border border-slate-200 p-3 bg-slate-50 space-y-2.5"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={pg.url}
                      alt={`Page ${pg.pageNumber}`}
                      className="w-full h-44 object-contain bg-white rounded-lg border border-slate-200"
                    />
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800">
                        Page {pg.pageNumber} ({pg.width}×{pg.height})
                      </span>
                      <a
                        href={pg.url}
                        download={pg.fileName}
                        className="font-bold text-[#2563EB] hover:underline"
                      >
                        Download
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : !rawBytes ? (
        /* STAGE 1 UPLOAD PROMPT */
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            const dropped = e.dataTransfer.files?.[0];
            if (dropped) void handleFileSelected(dropped);
          }}
          className={`max-w-3xl mx-auto rounded-3xl border-2 border-dashed p-8 sm:p-14 text-center transition-all ${
            dragActive
              ? "border-[#2563EB] bg-blue-50/70"
              : "border-slate-300 bg-white hover:border-blue-400 shadow-sm"
          }`}
        >
          <div className="flex justify-center mb-4">
            <ToolVisualIcon slug={tool.slug} size="lg" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            {tool.name}
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-lg mx-auto">
            {tool.tagline}
          </p>

          <div className="mt-7">
            <label
              htmlFor="wisdo-adv-pdf-input"
              className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-base font-bold shadow-lg shadow-blue-600/20 cursor-pointer"
            >
              <Upload className="w-5 h-5" />
              <span>Select {isWordInput ? "Word (.docx)" : "PDF"} file</span>
            </label>
          </div>

          <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11.5px] text-slate-500">
            <span>Formats: {tool.acceptedFormats.join(", ")}</span>
            <span>Max 25 MB · Browser-local worker</span>
            <span className="inline-flex items-center gap-1 text-slate-700 font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-[#2563EB]" />
              Files never uploaded
            </span>
          </div>
        </div>
      ) : (
        /* STAGE 2 TOOL-SPECIFIC SETTINGS */
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Preview Column */}
          <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <FileText className="w-5 h-5 text-[#2563EB] shrink-0" />
                <span className="text-sm font-bold text-slate-900 truncate">
                  {fileName}
                </span>
              </div>
              <button
                type="button"
                onClick={resetAll}
                className="text-xs font-semibold text-slate-600 hover:text-red-600 cursor-pointer"
              >
                Change File
              </button>
            </div>

            {tool.slug === "pdf-editor" && editorPreviewUrl ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Visual Page {editorPageNum} Preview</span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        void loadPreviewPageForEditor(
                          rawBytes,
                          fileName,
                          Math.max(1, editorPageNum - 1)
                        )
                      }
                      disabled={editorPageNum <= 1}
                      className="px-2 py-1 rounded border border-slate-200 disabled:opacity-40"
                    >
                      Prev Page
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void loadPreviewPageForEditor(
                          rawBytes,
                          fileName,
                          editorPageNum + 1
                        )
                      }
                      className="px-2 py-1 rounded border border-slate-200"
                    >
                      Next Page
                    </button>
                  </div>
                </div>

                <div className="relative rounded-xl border border-slate-200 bg-slate-100 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={editorPreviewUrl}
                    alt={`PDF Page ${editorPageNum}`}
                    className="w-full h-auto block"
                  />
                  {annotations
                    .filter((a) => a.pageNumber === editorPageNum)
                    .map((ann) => (
                      <div
                        key={ann.id}
                        style={{
                          left: `${ann.xPct}%`,
                          top: `${ann.yPct}%`,
                          color: ann.colorHex ?? "#0F172A",
                          width:
                            ann.kind === "highlight"
                              ? `${ann.widthPct ?? 28}%`
                              : "auto",
                          height:
                            ann.kind === "highlight"
                              ? `${ann.heightPct ?? 6}%`
                              : "auto",
                        }}
                        className={`absolute pointer-events-none ${
                          ann.kind === "highlight"
                            ? "bg-amber-300/45 border border-amber-500/60"
                            : "font-bold text-sm px-1 bg-white/80 rounded"
                        }`}
                      >
                        {ann.kind === "text" ? ann.text : ""}
                      </div>
                    ))}
                </div>
              </div>
            ) : (
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-5 text-xs text-slate-600 space-y-2">
                <p className="font-semibold text-slate-900">
                  Accurate Conversion Notice
                </p>
                {tool.slug === "pdf-to-word" && (
                  <p>
                    Extracts selectable text lines into a clean Word (.docx) file. Image-only scanned PDFs do not contain selectable text unless processed through OCR first.
                  </p>
                )}
                {tool.slug === "pdf-to-excel" && (
                  <p>
                    Groups aligned text columns by coordinates per page into a genuine .xlsx workbook. Complex multi-row graphics may require manual column refinement.
                  </p>
                )}
                {tool.slug === "word-to-pdf" && (
                  <p>
                    Extracts paragraphs from .docx files cleanly into paginated A4 PDF pages. Complex floating tables or embedded Word Art simplify to clean text layout.
                  </p>
                )}
                {tool.slug === "compress-pdf" && (
                  <p>
                    Lossless optimization cleans object streams without quality loss; Balanced / Compact modes re-render dense image pages into optimized JPEG streams for smaller file size.
                  </p>
                )}
                {tool.slug === "protect-pdf" && (
                  <p>
                    Applies standard RC4-128 PDF password protection inside your browser session so PDF viewers prompt for a password before opening.
                  </p>
                )}
                {tool.slug === "unlock-pdf" && (
                  <p>
                    Only unlocks PDFs when you supply the authorized password directly. Brute-force cracking is intentionally blocked.
                  </p>
                )}
                {tool.slug === "pdf-to-image" && (
                  <p>
                    Renders selected PDF pages cleanly using Mozilla PDF.js Web Worker onto local Canvas images.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Right Controls Column */}
          <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-5 space-y-5">
            {tool.slug === "pdf-to-image" && (
              <div className="space-y-3">
                <span className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                  Image Format
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: "image/png" as const, label: "PNG (Lossless)" },
                    { id: "image/jpeg" as const, label: "JPG (Compact)" },
                  ].map((fmt) => (
                    <button
                      key={fmt.id}
                      type="button"
                      onClick={() => setImgFormat(fmt.id)}
                      className={`py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                        imgFormat === fmt.id
                          ? "bg-[#2563EB] text-white border-[#2563EB]"
                          : "bg-slate-50 text-slate-700 border-slate-200"
                      }`}
                    >
                      {fmt.label}
                    </button>
                  ))}
                </div>
                <label className="block text-xs">
                  <span className="font-semibold text-slate-700">
                    Render Scale ({imgScale}x)
                  </span>
                  <input
                    type="range"
                    min={1}
                    max={2.5}
                    step={0.25}
                    value={imgScale}
                    onChange={(e) => setImgScale(Number(e.target.value))}
                    className="w-full mt-1 accent-[#2563EB]"
                  />
                </label>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Page Range (Blank = All Pages)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 1-3, 5"
                    value={imgRange}
                    onChange={(e) => setImgRange(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>
            )}

            {tool.slug === "compress-pdf" && (
              <div className="space-y-2.5">
                <span className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                  Compression Level
                </span>
                {[
                  {
                    id: "lossless" as const,
                    label: "Lossless Stream Optimization (Keeps Text Crisp)",
                  },
                  {
                    id: "balanced" as const,
                    label: "Balanced Compression (Best for Scanned PDFs)",
                  },
                  {
                    id: "compact" as const,
                    label: "Maximum Size Reduction (Smallest Email File)",
                  },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setCompressMode(opt.id)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                      compressMode === opt.id
                        ? "bg-[#2563EB] text-white border-[#2563EB]"
                        : "bg-slate-50 text-slate-700 border-slate-200"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}

            {tool.slug === "pdf-editor" && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Annotations ({annotations.length})
                  </span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setAnnotations((prev) => [
                          ...prev,
                          {
                            id: `ann-${Date.now()}`,
                            pageNumber: editorPageNum,
                            kind: "text",
                            xPct: 15,
                            yPct: 20 + ((prev.length * 10) % 60),
                            text: "Note",
                            fontSize: 14,
                            colorHex: "#0F172A",
                          },
                        ])
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-[#2563EB] text-[11px] font-bold cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <Type className="w-3 h-3" />
                      <span>Text</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setAnnotations((prev) => [
                          ...prev,
                          {
                            id: `ann-${Date.now()}`,
                            pageNumber: editorPageNum,
                            kind: "highlight",
                            xPct: 12,
                            yPct: 25,
                            widthPct: 35,
                            heightPct: 5,
                          },
                        ])
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 text-[11px] font-bold cursor-pointer"
                    >
                      <Highlighter className="w-3 h-3" />
                      <span>Highlight</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {annotations.map((ann) => (
                    <div
                      key={ann.id}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-700">
                          Page {ann.pageNumber} ·{" "}
                          {ann.kind === "text" ? "Text Label" : "Highlight Box"}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setAnnotations((prev) =>
                              prev.filter((a) => a.id !== ann.id)
                            )
                          }
                          aria-label="Remove annotation"
                          className="text-red-600 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      {ann.kind === "text" && (
                        <input
                          type="text"
                          value={ann.text ?? ""}
                          onChange={(e) =>
                            setAnnotations((prev) =>
                              prev.map((a) =>
                                a.id === ann.id ? { ...a, text: e.target.value } : a
                              )
                            )
                          }
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
                        />
                      )}
                      <div className="grid grid-cols-2 gap-2">
                        <label>
                          <span className="text-[10.5px] text-slate-500">
                            X ({ann.xPct}%)
                          </span>
                          <input
                            type="range"
                            min={2}
                            max={85}
                            value={ann.xPct}
                            onChange={(e) =>
                              setAnnotations((prev) =>
                                prev.map((a) =>
                                  a.id === ann.id
                                    ? { ...a, xPct: Number(e.target.value) }
                                    : a
                                )
                              )
                            }
                            className="w-full accent-[#2563EB]"
                          />
                        </label>
                        <label>
                          <span className="text-[10.5px] text-slate-500">
                            Y ({ann.yPct}%)
                          </span>
                          <input
                            type="range"
                            min={2}
                            max={90}
                            value={ann.yPct}
                            onChange={(e) =>
                              setAnnotations((prev) =>
                                prev.map((a) =>
                                  a.id === ann.id
                                    ? { ...a, yPct: Number(e.target.value) }
                                    : a
                                )
                              )
                            }
                            className="w-full accent-[#2563EB]"
                          />
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {(tool.slug === "protect-pdf" || tool.slug === "unlock-pdf") && (
              <div>
                <label
                  htmlFor="pdf-password-input"
                  className="block text-xs font-bold text-slate-700 mb-1.5"
                >
                  {tool.slug === "protect-pdf"
                    ? "Enter Password to Lock PDF"
                    : "Enter Authorized Password"}
                </label>
                <div className="relative">
                  <input
                    id="pdf-password-input"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            )}

            {processing && (
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#2563EB]" />
                    Processing in browser worker...
                  </span>
                  <span>{progressPct}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-[#2563EB] transition-all"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            )}

            <button
              type="button"
              disabled={processing}
              onClick={() => void handleRun()}
              className="w-full py-3.5 px-5 rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-45 text-white text-sm font-bold shadow-sm cursor-pointer"
            >
              {processing ? "Working..." : `Run ${tool.shortName} →`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
