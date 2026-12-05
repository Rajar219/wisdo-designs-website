"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Download,
  FileText,
  GripVertical,
  Loader2,
  Plus,
  RotateCcw,
  RotateCw,
  ShieldCheck,
  Trash2,
  Upload,
  XCircle,
} from "lucide-react";
import type { AIToolDefinition } from "../../lib/ai-tools/registry";
import {
  inspectPdfBuffer,
  mergePdfBuffers,
  splitPdfBuffer,
  rotatePdfBuffer,
  organizePdfBuffer,
  imagesToPdfBuffer,
  parsePageRangeExpression,
  type PdfOutputArtifact,
} from "../../lib/ai-tools/batch-a/pdf-processor";
import { transcodeImageForPdf } from "../../lib/ai-tools/batch-a/image-processor";
import {
  FILE_SECURITY_LIMITS,
  sanitizeFilename,
} from "../../lib/ai-tools/security/file-validator";
import {
  consumeToolWorkflowHandoff,
  stageToolWorkflowHandoff,
} from "../../lib/tools-preferences";
import { ToolVisualIcon } from "./ToolVisualIcon";

interface LoadedPdfItem {
  id: string;
  fileName: string;
  bytes: Uint8Array;
  pageCount: number;
  byteLength: number;
}

interface LoadedImageForPdfItem {
  id: string;
  fileName: string;
  bytes: Uint8Array;
  kind: "png" | "jpeg";
  previewUrl: string;
  byteLength: number;
}

interface OrganizePageItem {
  key: string;
  sourcePageNumber: number;
  extraRotationDeg: 0 | 90 | 180 | 270;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function PdfStageWorkspace({ tool }: { tool: AIToolDefinition }) {
  const router = useRouter();
  const isImageToPdf = tool.slug === "image-to-pdf";
  const isMultiPdf = tool.slug === "merge-pdf";

  const [pdfItems, setPdfItems] = useState<LoadedPdfItem[]>([]);
  const [imageItems, setImageItems] = useState<LoadedImageForPdfItem[]>([]);
  const [organizePages, setOrganizePages] = useState<OrganizePageItem[]>([]);
  const [handoffBanner, setHandoffBanner] = useState<string | null>(null);

  // Tool options
  const [splitMode, setSplitMode] = useState<"range" | "all">("range");
  const [splitRangeText, setSplitRangeText] = useState("1");
  const [rotateAngle, setRotateAngle] = useState<90 | 180 | 270>(90);
  const [rotateTargetMode, setRotateTargetMode] = useState<"all" | "range">(
    "all"
  );
  const [rotateRangeText, setRotateRangeText] = useState("1");
  const [pageSize, setPageSize] = useState<"a4" | "letter" | "fit">("a4");
  const [marginPt, setMarginPt] = useState<number>(24);

  // Drag-reorder index
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  // Runtime state
  const [dragActive, setDragActive] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [outputArtifact, setOutputArtifact] = useState<{
    artifact: PdfOutputArtifact;
    downloadUrl: string;
  } | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const urlsToRevokeRef = useRef<string[]>([]);

  useEffect(() => {
    const handoff = consumeToolWorkflowHandoff(tool.slug);
    if (handoff && handoff.files.length > 0) {
      setHandoffBanner(`Loaded output from ${handoff.sourceToolName}.`);
      void handleFilesAdded(handoff.files);
    }
    const urls = urlsToRevokeRef.current;
    return () => {
      abortRef.current?.abort();
      for (const u of urls) {
        URL.revokeObjectURL(u);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tool.slug]);

  const clearOutputUrl = () => {
    if (outputArtifact?.downloadUrl) {
      URL.revokeObjectURL(outputArtifact.downloadUrl);
    }
    setOutputArtifact(null);
  };

  const resetWorkspace = () => {
    abortRef.current?.abort();
    for (const img of imageItems) {
      URL.revokeObjectURL(img.previewUrl);
    }
    clearOutputUrl();
    setPdfItems([]);
    setImageItems([]);
    setOrganizePages([]);
    setHandoffBanner(null);
    setErrorMsg(null);
    setProgressPct(0);
    setProcessing(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleFilesAdded = async (fileList: FileList | File[] | null) => {
    if (!fileList || fileList.length === 0) return;
    setErrorMsg(null);
    clearOutputUrl();

    const files = Array.from(fileList);

    if (isImageToPdf) {
      let runningBytes = imageItems.reduce((s, i) => s + i.byteLength, 0);
      const nextItems: LoadedImageForPdfItem[] = [];

      for (const file of files) {
        if (
          imageItems.length + nextItems.length >=
          FILE_SECURITY_LIMITS.maxBatchFiles
        ) {
          setErrorMsg(
            `Maximum ${FILE_SECURITY_LIMITS.maxBatchFiles} images allowed per batch.`
          );
          break;
        }
        runningBytes += file.size;
        if (runningBytes > FILE_SECURITY_LIMITS.maxBatchTotalBytes) {
          setErrorMsg("Total batch size exceeds 80 MB session limit.");
          break;
        }
        try {
          const transcoded = await transcodeImageForPdf(file);
          const copy = new Uint8Array(transcoded.bytes.byteLength);
          copy.set(transcoded.bytes);
          const blob = new Blob([copy], {
            type: transcoded.kind === "png" ? "image/png" : "image/jpeg",
          });
          const previewUrl = URL.createObjectURL(blob);
          urlsToRevokeRef.current.push(previewUrl);
          nextItems.push({
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            fileName: transcoded.fileName,
            bytes: copy,
            kind: transcoded.kind,
            previewUrl,
            byteLength: copy.byteLength,
          });
        } catch (err) {
          setErrorMsg(
            err instanceof Error
              ? err.message
              : `Could not read "${sanitizeFilename(file.name)}".`
          );
          return;
        }
      }

      if (nextItems.length > 0) {
        setImageItems((prev) => [...prev, ...nextItems]);
      }
      return;
    }

    const filesToRead = isMultiPdf ? files : [files[0]];
    const baseBytes = isMultiPdf
      ? pdfItems.reduce((s, p) => s + p.byteLength, 0)
      : 0;
    let totalBytes = baseBytes;
    const loaded: LoadedPdfItem[] = [];

    for (const file of filesToRead) {
      if (
        isMultiPdf &&
        pdfItems.length + loaded.length >= FILE_SECURITY_LIMITS.maxBatchFiles
      ) {
        setErrorMsg(
          `Maximum ${FILE_SECURITY_LIMITS.maxBatchFiles} PDFs allowed per merge.`
        );
        break;
      }
      totalBytes += file.size;
      if (totalBytes > FILE_SECURITY_LIMITS.maxBatchTotalBytes) {
        setErrorMsg("Total batch size exceeds 80 MB session limit.");
        break;
      }
      try {
        const buf = new Uint8Array(await file.arrayBuffer());
        const info = await inspectPdfBuffer(buf, file.name);
        loaded.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          fileName: info.fileName,
          bytes: buf,
          pageCount: info.pageCount,
          byteLength: info.byteLength,
        });
      } catch (err) {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : `Failed to validate "${sanitizeFilename(file.name)}".`
        );
        return;
      }
    }

    if (loaded.length > 0) {
      if (isMultiPdf) {
        setPdfItems((prev) => [...prev, ...loaded]);
      } else {
        const first = loaded[0];
        setPdfItems([first]);
        if (tool.slug === "split-pdf") {
          setSplitRangeText(
            first.pageCount > 1 ? `1-${Math.min(2, first.pageCount)}` : "1"
          );
        }
        if (tool.slug === "organize-pdf") {
          setOrganizePages(
            Array.from({ length: first.pageCount }, (_, idx) => ({
              key: `p-${idx + 1}-${Date.now()}`,
              sourcePageNumber: idx + 1,
              extraRotationDeg: 0,
            }))
          );
        }
      }
    }
  };

  const reorderByIndices = <T,>(list: T[], from: number, to: number): T[] => {
    if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) {
      return list;
    }
    const copy = [...list];
    const [picked] = copy.splice(from, 1);
    copy.splice(to, 0, picked);
    return copy;
  };

  const handleExecute = async () => {
    setErrorMsg(null);
    clearOutputUrl();
    const controller = new AbortController();
    abortRef.current = controller;
    setProcessing(true);
    setProgressPct(10);

    try {
      let result: PdfOutputArtifact;

      if (tool.slug === "merge-pdf") {
        result = await mergePdfBuffers(
          pdfItems.map((p) => ({ bytes: p.bytes, fileName: p.fileName })),
          { signal: controller.signal, onProgress: setProgressPct }
        );
      } else if (tool.slug === "split-pdf") {
        const doc = pdfItems[0];
        result = await splitPdfBuffer(
          doc.bytes,
          doc.fileName,
          splitMode === "all"
            ? { kind: "all" }
            : { kind: "range", rangeText: splitRangeText },
          { signal: controller.signal, onProgress: setProgressPct }
        );
      } else if (tool.slug === "rotate-pdf") {
        const doc = pdfItems[0];
        const targets =
          rotateTargetMode === "all"
            ? "all"
            : parsePageRangeExpression(rotateRangeText, doc.pageCount);
        result = await rotatePdfBuffer(
          doc.bytes,
          doc.fileName,
          rotateAngle,
          targets,
          { signal: controller.signal, onProgress: setProgressPct }
        );
      } else if (tool.slug === "organize-pdf") {
        const doc = pdfItems[0];
        result = await organizePdfBuffer(
          doc.bytes,
          doc.fileName,
          organizePages.map((p) => ({
            sourcePageNumber: p.sourcePageNumber,
            extraRotationDeg: p.extraRotationDeg,
          })),
          { signal: controller.signal, onProgress: setProgressPct }
        );
      } else {
        result = await imagesToPdfBuffer(
          imageItems.map((i) => ({
            bytes: i.bytes,
            fileName: i.fileName,
            kind: i.kind,
          })),
          {
            pageSize,
            marginPt,
            signal: controller.signal,
            onProgress: setProgressPct,
          }
        );
      }

      const copy = new Uint8Array(result.bytes.byteLength);
      copy.set(result.bytes);
      const blob = new Blob([copy], { type: result.mimeType });
      const downloadUrl = URL.createObjectURL(blob);
      urlsToRevokeRef.current.push(downloadUrl);
      setOutputArtifact({ artifact: result, downloadUrl });
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setErrorMsg("Processing cancelled.");
      } else {
        setErrorMsg(
          err instanceof Error ? err.message : "Failed to process file."
        );
      }
    } finally {
      setProcessing(false);
    }
  };

  const forwardPdfToNextTool = (targetSlug: string) => {
    if (!outputArtifact || outputArtifact.artifact.mimeType !== "application/pdf") {
      return;
    }
    const copy = new Uint8Array(outputArtifact.artifact.bytes.byteLength);
    copy.set(outputArtifact.artifact.bytes);
    const nextFile = new File([copy], outputArtifact.artifact.fileName, {
      type: "application/pdf",
    });
    stageToolWorkflowHandoff({
      targetSlug,
      files: [nextFile],
      sourceToolName: tool.name,
    });
    router.push(`/tools/${targetSlug}`);
  };

  const hasInputs = isImageToPdf ? imageItems.length > 0 : pdfItems.length > 0;
  const readyToProcess =
    !processing &&
    (isImageToPdf
      ? imageItems.length >= 1
      : tool.slug === "merge-pdf"
        ? pdfItems.length >= 2
        : tool.slug === "organize-pdf"
          ? pdfItems.length === 1 && organizePages.length > 0
          : pdfItems.length === 1);

  return (
    <div className="space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        multiple={isMultiPdf || isImageToPdf}
        accept={
          isImageToPdf
            ? "image/png,image/jpeg,image/webp,image/gif"
            : "application/pdf,.pdf"
        }
        onChange={(e) => {
          const picked = e.target.files ? Array.from(e.target.files) : null;
          e.currentTarget.value = "";
          if (picked && picked.length > 0) {
            void handleFilesAdded(picked);
          }
        }}
        className="hidden"
        id="wisdo-pdf-file-input"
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

      {handoffBanner && (
        <div className="max-w-3xl mx-auto rounded-xl bg-blue-50 border border-blue-200 px-4 py-2.5 text-xs text-blue-900 flex items-center justify-between">
          <span>{handoffBanner}</span>
          <button
            type="button"
            onClick={() => setHandoffBanner(null)}
            className="text-blue-700 font-semibold"
          >
            OK
          </button>
        </div>
      )}

      {/* ===== STAGE 3: PROCESSED RESULT ===== */}
      {outputArtifact ? (
        <div className="max-w-2xl mx-auto rounded-3xl bg-white border border-slate-200 shadow-sm p-7 sm:p-10 text-center space-y-6">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 text-[#2563EB] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-7 h-7" />
          </div>

          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              Your file is ready!
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              {outputArtifact.artifact.fileName} ·{" "}
              {outputArtifact.artifact.pageCountSummary} ·{" "}
              {formatBytes(outputArtifact.artifact.bytes.byteLength)}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href={outputArtifact.downloadUrl}
              download={outputArtifact.artifact.fileName}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-base font-bold shadow-md shadow-blue-600/20 transition-all"
            >
              <Download className="w-5 h-5" />
              <span>Download Result</span>
            </a>
            <button
              type="button"
              onClick={resetWorkspace}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-4 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Start Over</span>
            </button>
          </div>

          {/* Multi-Tool Workflow Chaining */}
          {outputArtifact.artifact.mimeType === "application/pdf" && (
            <div className="pt-5 border-t border-slate-100 space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Continue in another tool
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {["split-pdf", "rotate-pdf", "organize-pdf"]
                  .filter((slug) => slug !== tool.slug)
                  .map((nextSlug) => (
                    <button
                      key={nextSlug}
                      type="button"
                      onClick={() => forwardPdfToNextTool(nextSlug)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-200 text-xs font-semibold text-slate-800 transition-colors cursor-pointer"
                    >
                      <span>
                        {nextSlug === "split-pdf"
                          ? "Split PDF"
                          : nextSlug === "rotate-pdf"
                            ? "Rotate PDF"
                            : "Organize Pages"}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#2563EB]" />
                    </button>
                  ))}
              </div>
            </div>
          )}
        </div>
      ) : !hasInputs ? (
        /* ===== STAGE 1: CLEAN CENTERED UPLOAD PROMPT (ILOVEPDF STYLE) ===== */
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            void handleFilesAdded(e.dataTransfer.files);
          }}
          className={`max-w-3xl mx-auto rounded-3xl border-2 border-dashed p-8 sm:p-14 text-center transition-all ${
            dragActive
              ? "border-[#2563EB] bg-blue-50/70 scale-[1.01]"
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
              htmlFor="wisdo-pdf-file-input"
              className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-base font-bold shadow-lg shadow-blue-600/20 cursor-pointer transition-all hover:scale-[1.01]"
            >
              <Upload className="w-5 h-5" />
              <span>
                {isImageToPdf
                  ? "Select images"
                  : isMultiPdf
                    ? "Select PDF files"
                    : "Select PDF file"}
              </span>
            </label>
          </div>

          <p className="mt-4 text-xs text-slate-500">
            or drop {isImageToPdf ? "images" : "PDFs"} directly here
          </p>

          <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11.5px] text-slate-500">
            <span>Formats: {tool.acceptedFormats.join(", ")}</span>
            <span>Max 25 MB/file · Up to {FILE_SECURITY_LIMITS.maxBatchFiles} files</span>
            <span className="inline-flex items-center gap-1 text-slate-700 font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-[#2563EB]" />
              Browser-local · Never uploaded
            </span>
          </div>
        </div>
      ) : (
        /* ===== STAGE 2: TASK-FOCUSED WORKSPACE ===== */
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <ToolVisualIcon slug={tool.slug} size="sm" />
              <div>
                <h1 className="text-lg sm:text-xl font-bold text-slate-900">
                  {tool.name}
                </h1>
                <p className="text-xs text-slate-500">
                  {isMultiPdf || isImageToPdf
                    ? "Drag cards or use arrows to reorder before processing."
                    : tool.tagline}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {(isMultiPdf || isImageToPdf) && (
                <label
                  htmlFor="wisdo-pdf-file-input"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#2563EB] text-xs font-bold cursor-pointer transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add More</span>
                </label>
              )}
              <button
                type="button"
                onClick={resetWorkspace}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Canvas */}
            <div className="lg:col-span-8 rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 space-y-3">
              {isImageToPdf ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {imageItems.map((item, idx) => (
                    <div
                      key={item.id}
                      draggable
                      onDragStart={() => setDragIndex(idx)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => {
                        if (dragIndex !== null) {
                          setImageItems((prev) =>
                            reorderByIndices(prev, dragIndex, idx)
                          );
                          setDragIndex(null);
                        }
                      }}
                      className="flex items-center justify-between gap-2.5 p-2.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:border-blue-300 cursor-grab active:cursor-grabbing"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <GripVertical className="w-4 h-4 text-slate-400 shrink-0" />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.previewUrl}
                          alt={item.fileName}
                          className="w-11 h-11 rounded-lg object-cover border border-slate-200 shrink-0 bg-white"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-900 truncate">
                            {idx + 1}. {item.fileName}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {formatBytes(item.byteLength)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setImageItems((prev) =>
                              reorderByIndices(prev, idx, idx - 1)
                            )
                          }
                          disabled={idx === 0}
                          aria-label="Move up"
                          className="p-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-35"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setImageItems((prev) =>
                              reorderByIndices(prev, idx, idx + 1)
                            )
                          }
                          disabled={idx === imageItems.length - 1}
                          aria-label="Move down"
                          className="p-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-35"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            URL.revokeObjectURL(item.previewUrl);
                            setImageItems((prev) =>
                              prev.filter((x) => x.id !== item.id)
                            );
                          }}
                          aria-label="Remove image"
                          className="p-1.5 rounded-lg border border-slate-200 bg-white text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : tool.slug === "organize-pdf" ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
                  {organizePages.map((pg, idx) => (
                    <div
                      key={pg.key}
                      draggable
                      onDragStart={() => setDragIndex(idx)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => {
                        if (dragIndex !== null) {
                          setOrganizePages((prev) =>
                            reorderByIndices(prev, dragIndex, idx)
                          );
                          setDragIndex(null);
                        }
                      }}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 hover:border-blue-300 p-3 flex flex-col justify-between gap-2.5 cursor-grab active:cursor-grabbing"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <GripVertical className="w-4 h-4 text-slate-400 shrink-0" />
                          <div>
                            <p className="text-xs font-bold text-slate-900">
                              Slot {idx + 1} · Page {pg.sourcePageNumber}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              Rotation: +{pg.extraRotationDeg}°
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center justify-end gap-1 pt-2 border-t border-slate-200/70">
                        <button
                          type="button"
                          onClick={() =>
                            setOrganizePages((prev) =>
                              reorderByIndices(prev, idx, idx - 1)
                            )
                          }
                          disabled={idx === 0}
                          aria-label="Move page earlier"
                          className="p-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-35"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setOrganizePages((prev) =>
                              reorderByIndices(prev, idx, idx + 1)
                            )
                          }
                          disabled={idx === organizePages.length - 1}
                          aria-label="Move page later"
                          className="p-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-35"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setOrganizePages((prev) =>
                              prev.map((item, i) =>
                                i === idx
                                  ? {
                                      ...item,
                                      extraRotationDeg: (((item.extraRotationDeg +
                                        90) %
                                        360) as 0 | 90 | 180 | 270),
                                    }
                                  : item
                              )
                            )
                          }
                          aria-label="Rotate page 90 degrees"
                          className="p-1.5 rounded-lg border border-slate-200 bg-white text-blue-600"
                        >
                          <RotateCw className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setOrganizePages((prev) =>
                              prev.filter((_, i) => i !== idx)
                            )
                          }
                          aria-label="Delete page"
                          className="p-1.5 rounded-lg border border-slate-200 bg-white text-red-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-2.5">
                  {pdfItems.map((item, idx) => (
                    <div
                      key={item.id}
                      draggable={isMultiPdf}
                      onDragStart={() => setDragIndex(idx)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => {
                        if (isMultiPdf && dragIndex !== null) {
                          setPdfItems((prev) =>
                            reorderByIndices(prev, dragIndex, idx)
                          );
                          setDragIndex(null);
                        }
                      }}
                      className={`flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 ${
                        isMultiPdf
                          ? "hover:border-blue-300 cursor-grab active:cursor-grabbing"
                          : ""
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {isMultiPdf && (
                          <GripVertical className="w-4 h-4 text-slate-400 shrink-0" />
                        )}
                        <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center shrink-0">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                            {isMultiPdf ? `${idx + 1}. ` : ""}
                            {item.fileName}
                          </p>
                          <p className="text-xs text-slate-500">
                            {item.pageCount}{" "}
                            {item.pageCount === 1 ? "page" : "pages"} ·{" "}
                            {formatBytes(item.byteLength)}
                          </p>
                        </div>
                      </div>

                      {isMultiPdf && (
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              setPdfItems((prev) =>
                                reorderByIndices(prev, idx, idx - 1)
                              )
                            }
                            disabled={idx === 0}
                            aria-label="Move up"
                            className="p-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-35"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setPdfItems((prev) =>
                                reorderByIndices(prev, idx, idx + 1)
                              )
                            }
                            disabled={idx === pdfItems.length - 1}
                            aria-label="Move down"
                            className="p-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-35"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setPdfItems((prev) =>
                                prev.filter((x) => x.id !== item.id)
                              )
                            }
                            aria-label="Remove PDF"
                            className="p-1.5 rounded-lg border border-slate-200 bg-white text-red-600"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right Controls Panel (Tool-specific only) */}
            <div className="lg:col-span-4 rounded-2xl bg-white border border-slate-200 p-5 space-y-5">
              {tool.slug === "merge-pdf" && (
                <div className="text-xs text-slate-600 leading-relaxed">
                  {pdfItems.length < 2 ? (
                    <p className="text-amber-700 font-medium">
                      Add at least one more PDF file to merge documents cleanly.
                    </p>
                  ) : (
                    <p>
                      Ready to combine <strong>{pdfItems.length} PDF files</strong>{" "}
                      (
                      {pdfItems.reduce((s, p) => s + p.pageCount, 0)} pages
                      total) in the sequence shown.
                    </p>
                  )}
                </div>
              )}

              {tool.slug === "split-pdf" && (
                <div className="space-y-3">
                  <span className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                    Split Mode
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setSplitMode("range")}
                      className={`py-2 px-3 rounded-xl border text-xs font-semibold cursor-pointer ${
                        splitMode === "range"
                          ? "bg-[#2563EB] text-white border-[#2563EB]"
                          : "bg-slate-50 text-slate-700 border-slate-200"
                      }`}
                    >
                      Page Range
                    </button>
                    <button
                      type="button"
                      onClick={() => setSplitMode("all")}
                      className={`py-2 px-3 rounded-xl border text-xs font-semibold cursor-pointer ${
                        splitMode === "all"
                          ? "bg-[#2563EB] text-white border-[#2563EB]"
                          : "bg-slate-50 text-slate-700 border-slate-200"
                      }`}
                    >
                      All Pages (ZIP)
                    </button>
                  </div>

                  {splitMode === "range" && (
                    <div>
                      <label
                        htmlFor="split-range-input"
                        className="block text-xs font-medium text-slate-700 mb-1"
                      >
                        Pages to extract (e.g. 1-3, 5)
                      </label>
                      <input
                        id="split-range-input"
                        type="text"
                        value={splitRangeText}
                        onChange={(e) => setSplitRangeText(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                      />
                    </div>
                  )}
                </div>
              )}

              {tool.slug === "rotate-pdf" && (
                <div className="space-y-4">
                  <div>
                    <span className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                      Rotation Angle
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { val: 90 as const, label: "90° CW" },
                        { val: 180 as const, label: "180°" },
                        { val: 270 as const, label: "90° CCW" },
                      ].map((opt) => (
                        <button
                          key={opt.val}
                          type="button"
                          onClick={() => setRotateAngle(opt.val)}
                          className={`py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                            rotateAngle === opt.val
                              ? "bg-[#2563EB] text-white border-[#2563EB]"
                              : "bg-slate-50 text-slate-700 border-slate-200"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                      Apply To
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setRotateTargetMode("all")}
                        className={`py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                          rotateTargetMode === "all"
                            ? "bg-[#2563EB] text-white border-[#2563EB]"
                            : "bg-slate-50 text-slate-700 border-slate-200"
                        }`}
                      >
                        All Pages
                      </button>
                      <button
                        type="button"
                        onClick={() => setRotateTargetMode("range")}
                        className={`py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                          rotateTargetMode === "range"
                            ? "bg-[#2563EB] text-white border-[#2563EB]"
                            : "bg-slate-50 text-slate-700 border-slate-200"
                        }`}
                      >
                        Selected Pages
                      </button>
                    </div>
                    {rotateTargetMode === "range" && (
                      <input
                        type="text"
                        value={rotateRangeText}
                        onChange={(e) => setRotateRangeText(e.target.value)}
                        placeholder="1, 3-4"
                        aria-label="Rotation page range"
                        className="mt-2 w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                      />
                    )}
                  </div>
                </div>
              )}

              {tool.slug === "organize-pdf" && (
                <p className="text-xs text-slate-600 leading-relaxed">
                  <strong>{organizePages.length} pages</strong> in export plan.
                  Drag cards or rotate individual pages before saving.
                </p>
              )}

              {isImageToPdf && (
                <div className="space-y-4">
                  <div>
                    <span className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                      Page Size
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { val: "a4" as const, label: "A4" },
                        { val: "letter" as const, label: "Letter" },
                        { val: "fit" as const, label: "Fit Image" },
                      ].map((opt) => (
                        <button
                          key={opt.val}
                          type="button"
                          onClick={() => setPageSize(opt.val)}
                          className={`py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                            pageSize === opt.val
                              ? "bg-[#2563EB] text-white border-[#2563EB]"
                              : "bg-slate-50 text-slate-700 border-slate-200"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                      Margins
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { val: 0, label: "None" },
                        { val: 24, label: "Standard" },
                        { val: 36, label: "Wide" },
                      ].map((m) => (
                        <button
                          key={m.val}
                          type="button"
                          onClick={() => setMarginPt(m.val)}
                          className={`py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                            marginPt === m.val
                              ? "bg-[#2563EB] text-white border-[#2563EB]"
                              : "bg-slate-50 text-slate-700 border-slate-200"
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {processing && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-600">
                    <span className="flex items-center gap-1.5">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#2563EB]" />
                      Processing locally...
                    </span>
                    <span>{progressPct}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-[#2563EB] transition-all duration-200"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!readyToProcess}
                  onClick={() => void handleExecute()}
                  className="flex-1 py-3.5 px-5 rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-45 disabled:cursor-not-allowed text-white text-sm font-bold shadow-sm transition-all cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  <span>
                    {processing ? "Processing..." : `${tool.shortName} →`}
                  </span>
                </button>
                {processing && (
                  <button
                    type="button"
                    onClick={() => abortRef.current?.abort()}
                    className="py-3.5 px-4 rounded-2xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                )}
              </div>

              <p className="text-[11px] text-slate-500 flex items-center gap-1.5 pt-2 border-t border-slate-100">
                <ShieldCheck className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                <span>Processed privately inside your browser session.</span>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
