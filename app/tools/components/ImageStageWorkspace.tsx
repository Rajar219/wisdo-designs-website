"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Archive,
  ArrowRight,
  CheckCircle2,
  Download,
  Loader2,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Upload,
  XCircle,
} from "lucide-react";
import type { AIToolDefinition } from "../../lib/ai-tools/registry";
import {
  convertOrCompressImage,
  resizeImageFile,
  cropImageFile,
  watermarkImageFile,
  bundleImagesToZip,
  type OutputImageMime,
  type ProcessedImageItem,
} from "../../lib/ai-tools/batch-a/image-processor";
import {
  FILE_SECURITY_LIMITS,
  sanitizeFilename,
} from "../../lib/ai-tools/security/file-validator";
import {
  consumeToolWorkflowHandoff,
  stageToolWorkflowHandoff,
} from "../../lib/tools-preferences";
import { ToolVisualIcon } from "./ToolVisualIcon";
import { BeforeAfterCompare } from "./BeforeAfterCompare";

interface StagedImageFile {
  id: string;
  file: File;
  safeName: string;
  byteLength: number;
  previewUrl: string;
  naturalWidth: number;
  naturalHeight: number;
}

interface ProcessedRow {
  beforeUrl: string;
  afterUrl: string;
  item: ProcessedImageItem;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function ImageStageWorkspace({ tool }: { tool: AIToolDefinition }) {
  const router = useRouter();
  const [stagedFiles, setStagedFiles] = useState<StagedImageFile[]>([]);
  const [results, setResults] = useState<ProcessedRow[]>([]);
  const [selectedCompareIdx, setSelectedCompareIdx] = useState<number>(0);
  const [zipDownload, setZipDownload] = useState<{
    fileName: string;
    url: string;
  } | null>(null);
  const [handoffBanner, setHandoffBanner] = useState<string | null>(null);

  // Controls
  const [outputMime, setOutputMime] = useState<OutputImageMime>("image/webp");
  const [quality, setQuality] = useState<number>(
    tool.slug === "image-compressor" ? 0.72 : 0.9
  );
  const [targetWidth, setTargetWidth] = useState<number>(1080);
  const [targetHeight, setTargetHeight] = useState<number>(1080);
  const [lockAspect, setLockAspect] = useState<boolean>(true);
  const [cropXPct, setCropXPct] = useState<number>(10);
  const [cropYPct, setCropYPct] = useState<number>(10);
  const [cropWPct, setCropWPct] = useState<number>(80);
  const [cropHPct, setCropHPct] = useState<number>(80);
  const [watermarkText, setWatermarkText] = useState<string>("WISDO STUDIO");
  const [watermarkPlacement, setWatermarkPlacement] = useState<
    "bottom-right" | "center" | "tiled"
  >("bottom-right");
  const [watermarkOpacity, setWatermarkOpacity] = useState<number>(0.45);
  const [watermarkColor, setWatermarkColor] = useState<string>("#FFFFFF");

  const [dragActive, setDragActive] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const trackedUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    const handoff = consumeToolWorkflowHandoff(tool.slug);
    if (handoff && handoff.files.length > 0) {
      setHandoffBanner(`Loaded ${handoff.files.length} image(s) from ${handoff.sourceToolName}.`);
      void handleFilesAdded(handoff.files);
    }
    const urls = trackedUrlsRef.current;
    return () => {
      abortRef.current?.abort();
      for (const u of urls) {
        URL.revokeObjectURL(u);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tool.slug]);

  const clearOutputs = () => {
    for (const r of results) {
      URL.revokeObjectURL(r.afterUrl);
    }
    if (zipDownload?.url) {
      URL.revokeObjectURL(zipDownload.url);
    }
    setResults([]);
    setZipDownload(null);
    setSelectedCompareIdx(0);
  };

  const resetSession = () => {
    abortRef.current?.abort();
    for (const f of stagedFiles) {
      URL.revokeObjectURL(f.previewUrl);
    }
    clearOutputs();
    setStagedFiles([]);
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
    clearOutputs();

    const files = Array.from(fileList);
    let runningBytes = stagedFiles.reduce((s, f) => s + f.byteLength, 0);
    const additions: StagedImageFile[] = [];

    for (const file of files) {
      if (
        stagedFiles.length + additions.length >=
        FILE_SECURITY_LIMITS.maxBatchFiles
      ) {
        setErrorMsg(
          `Maximum ${FILE_SECURITY_LIMITS.maxBatchFiles} images allowed per batch.`
        );
        break;
      }
      if (file.size > FILE_SECURITY_LIMITS.maxFileSizeBytes) {
        setErrorMsg(`"${sanitizeFilename(file.name)}" exceeds 25 MB limit.`);
        continue;
      }
      runningBytes += file.size;
      if (runningBytes > FILE_SECURITY_LIMITS.maxBatchTotalBytes) {
        setErrorMsg("Total batch exceeds 80 MB session limit.");
        break;
      }

      try {
        const bitmap = await createImageBitmap(file);
        const w = bitmap.width;
        const h = bitmap.height;
        bitmap.close();
        if (
          w > FILE_SECURITY_LIMITS.maxImageDimensionPx ||
          h > FILE_SECURITY_LIMITS.maxImageDimensionPx
        ) {
          setErrorMsg(
            `"${sanitizeFilename(file.name)}" (${w}×${h}) exceeds dimension limit.`
          );
          continue;
        }
        const previewUrl = URL.createObjectURL(file);
        trackedUrlsRef.current.push(previewUrl);
        additions.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          file,
          safeName: sanitizeFilename(file.name),
          byteLength: file.size,
          previewUrl,
          naturalWidth: w,
          naturalHeight: h,
        });
      } catch {
        setErrorMsg(
          `"${sanitizeFilename(file.name)}" could not be decoded as PNG, JPG, WEBP, GIF, or BMP.`
        );
      }
    }

    if (additions.length > 0) {
      setStagedFiles((prev) => {
        const merged = [...prev, ...additions];
        if (prev.length === 0 && tool.slug === "image-resizer") {
          setTargetWidth(additions[0].naturalWidth);
          setTargetHeight(additions[0].naturalHeight);
        }
        return merged;
      });
    }
  };

  const handleWidthChange = (nextW: number) => {
    const cleanW = Math.max(1, Math.min(8000, nextW || 1));
    setTargetWidth(cleanW);
    if (lockAspect && stagedFiles[0]) {
      const ratio = stagedFiles[0].naturalHeight / stagedFiles[0].naturalWidth;
      setTargetHeight(Math.max(1, Math.round(cleanW * ratio)));
    }
  };

  const handleHeightChange = (nextH: number) => {
    const cleanH = Math.max(1, Math.min(8000, nextH || 1));
    setTargetHeight(cleanH);
    if (lockAspect && stagedFiles[0]) {
      const ratio = stagedFiles[0].naturalWidth / stagedFiles[0].naturalHeight;
      setTargetWidth(Math.max(1, Math.round(cleanH * ratio)));
    }
  };

  const handleProcess = async () => {
    if (stagedFiles.length === 0) return;
    setErrorMsg(null);
    clearOutputs();
    const controller = new AbortController();
    abortRef.current = controller;
    setProcessing(true);
    setProgressPct(5);

    const processedRows: ProcessedRow[] = [];

    try {
      for (let i = 0; i < stagedFiles.length; i++) {
        const staged = stagedFiles[i];
        let item: ProcessedImageItem;

        if (tool.slug === "image-converter" || tool.slug === "image-compressor") {
          item = await convertOrCompressImage(staged.file, {
            outputMime,
            quality,
            suffix: tool.slug === "image-compressor" ? "compressed" : "converted",
            signal: controller.signal,
          });
        } else if (tool.slug === "image-resizer") {
          item = await resizeImageFile(staged.file, {
            targetWidth,
            targetHeight,
            outputMime,
            quality,
            signal: controller.signal,
          });
        } else if (tool.slug === "image-cropper") {
          item = await cropImageFile(
            staged.file,
            {
              xPct: cropXPct,
              yPct: cropYPct,
              wPct: cropWPct,
              hPct: cropHPct,
            },
            { outputMime, quality, signal: controller.signal }
          );
        } else {
          item = await watermarkImageFile(staged.file, {
            text: watermarkText,
            opacity: watermarkOpacity,
            fontSizePx: 32,
            color: watermarkColor,
            placement: watermarkPlacement,
            outputMime,
            quality,
            signal: controller.signal,
          });
        }

        const afterUrl = URL.createObjectURL(item.blob);
        trackedUrlsRef.current.push(afterUrl);
        processedRows.push({ beforeUrl: staged.previewUrl, afterUrl, item });
        setProgressPct(Math.round(((i + 1) / stagedFiles.length) * 100));
      }

      setResults(processedRows);

      if (processedRows.length > 1) {
        const zip = bundleImagesToZip(
          processedRows.map((r) => r.item),
          `wisdo-${tool.slug}.zip`
        );
        const zipUrl = URL.createObjectURL(zip.blob);
        trackedUrlsRef.current.push(zipUrl);
        setZipDownload({ fileName: zip.fileName, url: zipUrl });
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setErrorMsg("Processing cancelled.");
      } else {
        setErrorMsg(
          err instanceof Error ? err.message : "Failed to process image(s)."
        );
      }
    } finally {
      setProcessing(false);
    }
  };

  const forwardImagesToNextTool = (targetSlug: string) => {
    if (results.length === 0) return;
    const files = results.map((r) => {
      const copy = new Uint8Array(r.item.bytes.byteLength);
      copy.set(r.item.bytes);
      return new File([copy], r.item.outputName, { type: r.item.mimeType });
    });
    stageToolWorkflowHandoff({
      targetSlug,
      files,
      sourceToolName: tool.name,
    });
    router.push(`/tools/${targetSlug}`);
  };

  const activeCompare = results[selectedCompareIdx] ?? results[0];

  return (
    <div className="space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/png,image/jpeg,image/webp,image/gif,image/bmp"
        onChange={(e) => {
          const picked = e.target.files ? Array.from(e.target.files) : null;
          e.currentTarget.value = "";
          if (picked && picked.length > 0) {
            void handleFilesAdded(picked);
          }
        }}
        className="hidden"
        id="wisdo-image-file-input"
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

      {/* ===== STAGE 3: RESULT + BEFORE/AFTER COMPARISON + CHAINING ===== */}
      {results.length > 0 && activeCompare ? (
        <div className="max-w-4xl mx-auto rounded-3xl bg-white border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
                  Processed {results.length}{" "}
                  {results.length === 1 ? "image" : "images"}
                </h2>
                <p className="text-xs text-slate-500">
                  EXIF metadata stripped automatically · Interactive comparison ready
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {zipDownload && (
                <a
                  href={zipDownload.url}
                  download={zipDownload.fileName}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold shadow-sm"
                >
                  <Archive className="w-4 h-4" />
                  <span>Download All (ZIP)</span>
                </a>
              )}
              {results.length === 1 && (
                <a
                  href={activeCompare.afterUrl}
                  download={activeCompare.item.outputName}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold shadow-sm"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Result</span>
                </a>
              )}
              <button
                type="button"
                onClick={resetSession}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Start Over</span>
              </button>
            </div>
          </div>

          {/* Interactive Before / After Visual Slider */}
          <BeforeAfterCompare
            beforeUrl={activeCompare.beforeUrl}
            afterUrl={activeCompare.afterUrl}
            beforeLabel={formatBytes(activeCompare.item.originalBytes)}
            afterLabel={`${formatBytes(activeCompare.item.outputBytes)} (${activeCompare.item.width}×${activeCompare.item.height})`}
            altText={activeCompare.item.outputName}
          />

          {/* Output List */}
          <div className="space-y-2">
            {results.map((r, idx) => {
              const deltaPct =
                r.item.originalBytes > 0
                  ? Math.round(
                      ((r.item.outputBytes - r.item.originalBytes) /
                        r.item.originalBytes) *
                        100
                    )
                  : 0;
              const isSelected = idx === selectedCompareIdx;
              return (
                <div
                  key={`${r.item.outputName}-${idx}`}
                  onClick={() => setSelectedCompareIdx(idx)}
                  className={`flex items-center justify-between gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                    isSelected
                      ? "bg-blue-50/70 border-blue-300"
                      : "bg-slate-50 border-slate-200 hover:border-blue-200"
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate">
                      {r.item.outputName}
                    </p>
                    <p className="text-[11px] text-slate-600">
                      {r.item.width} × {r.item.height} px ·{" "}
                      {formatBytes(r.item.originalBytes)} →{" "}
                      {formatBytes(r.item.outputBytes)} (
                      {deltaPct <= 0
                        ? `${Math.abs(deltaPct)}% smaller`
                        : `+${deltaPct}%`}
                      )
                    </p>
                  </div>
                  <a
                    href={r.afterUrl}
                    download={r.item.outputName}
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-[#2563EB] text-xs font-semibold text-[#2563EB] shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </a>
                </div>
              );
            })}
          </div>

          {/* Multi-Tool Workflow Chaining */}
          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Next Step Workflow
            </span>
            <div className="flex flex-wrap gap-2">
              {[
                { slug: "image-to-pdf", label: "Convert to PDF" },
                { slug: "image-compressor", label: "Compress" },
                { slug: "image-cropper", label: "Crop" },
                { slug: "image-watermark", label: "Add Watermark" },
              ]
                .filter((x) => x.slug !== tool.slug)
                .map((next) => (
                  <button
                    key={next.slug}
                    type="button"
                    onClick={() => forwardImagesToNextTool(next.slug)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-200 text-xs font-semibold text-slate-800 cursor-pointer"
                  >
                    <span>{next.label}</span>
                    <ArrowRight className="w-3 h-3 text-[#2563EB]" />
                  </button>
                ))}
            </div>
          </div>
        </div>
      ) : stagedFiles.length === 0 ? (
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
              htmlFor="wisdo-image-file-input"
              className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-base font-bold shadow-lg shadow-blue-600/20 cursor-pointer transition-all hover:scale-[1.01]"
            >
              <Upload className="w-5 h-5" />
              <span>Select images</span>
            </label>
          </div>

          <p className="mt-4 text-xs text-slate-500">
            or drop PNG, JPG, WEBP, GIF, or BMP images here
          </p>

          <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11.5px] text-slate-500">
            <span>Formats: {tool.acceptedFormats.join(", ")}</span>
            <span>Max 25 MB/file · Batch up to {FILE_SECURITY_LIMITS.maxBatchFiles}</span>
            <span className="inline-flex items-center gap-1 text-slate-700 font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-[#2563EB]" />
              Browser-local · EXIF stripped
            </span>
          </div>
        </div>
      ) : (
        /* ===== STAGE 2: TASK-FOCUSED IMAGE WORKSPACE ===== */
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <ToolVisualIcon slug={tool.slug} size="sm" />
              <div>
                <h1 className="text-lg sm:text-xl font-bold text-slate-900">
                  {tool.name}
                </h1>
                <p className="text-xs text-slate-500">
                  {stagedFiles.length}{" "}
                  {stagedFiles.length === 1 ? "image" : "images"} selected
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <label
                htmlFor="wisdo-image-file-input"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#2563EB] text-xs font-bold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add More</span>
              </label>
              <button
                type="button"
                onClick={resetSession}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Canvas: Live Crop Visual Preview OR Batch Thumbnails */}
            <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 space-y-4">
              {tool.slug === "image-cropper" && stagedFiles[0] && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>Live Crop Region Preview</span>
                    <span>
                      {cropWPct}% × {cropHPct}% area
                    </span>
                  </div>
                  <div className="relative w-full h-64 rounded-xl bg-slate-900/95 overflow-hidden flex items-center justify-center">
                    <div className="relative inline-block max-w-full max-h-64">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={stagedFiles[0].previewUrl}
                        alt={stagedFiles[0].safeName}
                        className="max-h-64 w-auto object-contain block opacity-55"
                      />
                      <div
                        style={{
                          left: `${cropXPct}%`,
                          top: `${cropYPct}%`,
                          width: `${cropWPct}%`,
                          height: `${cropHPct}%`,
                        }}
                        className="absolute border-2 border-[#38BDF8] bg-white/15 shadow-[0_0_0_9999px_rgba(8,21,47,0.45)] pointer-events-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {stagedFiles.map((f) => (
                  <div
                    key={f.id}
                    className="flex items-center justify-between gap-2.5 p-2.5 rounded-xl border border-slate-200 bg-slate-50/70"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={f.previewUrl}
                        alt={f.safeName}
                        className="w-12 h-12 rounded-lg object-cover border border-slate-200 bg-white shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">
                          {f.safeName}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {f.naturalWidth} × {f.naturalHeight} ·{" "}
                          {formatBytes(f.byteLength)}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        URL.revokeObjectURL(f.previewUrl);
                        setStagedFiles((prev) =>
                          prev.filter((x) => x.id !== f.id)
                        );
                      }}
                      aria-label="Remove image"
                      className="p-1.5 rounded-lg border border-slate-200 bg-white text-red-600 hover:bg-red-50 shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Controls Panel (Focused per tool) */}
            <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-5 space-y-5">
              {tool.slug === "image-resizer" && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Target Dimensions
                    </span>
                    <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={lockAspect}
                        onChange={(e) => setLockAspect(e.target.checked)}
                        className="accent-[#2563EB]"
                      />
                      <span>Lock Ratio</span>
                    </label>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="resize-w-input"
                        className="block text-xs font-medium text-slate-700 mb-1"
                      >
                        Width (px)
                      </label>
                      <input
                        id="resize-w-input"
                        type="number"
                        min={1}
                        max={8000}
                        value={targetWidth}
                        onChange={(e) =>
                          handleWidthChange(Number(e.target.value))
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="resize-h-input"
                        className="block text-xs font-medium text-slate-700 mb-1"
                      >
                        Height (px)
                      </label>
                      <input
                        id="resize-h-input"
                        type="number"
                        min={1}
                        max={8000}
                        value={targetHeight}
                        onChange={(e) =>
                          handleHeightChange(Number(e.target.value))
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { label: "1080×1080", w: 1080, h: 1080 },
                      { label: "1200×630", w: 1200, h: 630 },
                      { label: "800×800", w: 800, h: 800 },
                    ].map((p) => (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => {
                          setLockAspect(false);
                          setTargetWidth(p.w);
                          setTargetHeight(p.h);
                        }}
                        className="px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 text-[11px] font-medium text-slate-700 hover:border-blue-400"
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {tool.slug === "image-cropper" && (
                <div className="space-y-3">
                  <span className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                    Crop Presets &amp; Bounds
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { label: "Center 80%", x: 10, y: 10, w: 80, h: 80 },
                      { label: "Square Focus", x: 15, y: 15, w: 70, h: 70 },
                      { label: "16:9 Banner", x: 0, y: 22, w: 100, h: 56 },
                    ].map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          setCropXPct(preset.x);
                          setCropYPct(preset.y);
                          setCropWPct(preset.w);
                          setCropHPct(preset.h);
                        }}
                        className="px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-700 hover:border-blue-400"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <label>
                      <span className="text-slate-700 font-medium">
                        X Offset ({cropXPct}%)
                      </span>
                      <input
                        type="range"
                        min={0}
                        max={80}
                        value={cropXPct}
                        onChange={(e) => setCropXPct(Number(e.target.value))}
                        className="w-full mt-1 accent-[#2563EB]"
                      />
                    </label>
                    <label>
                      <span className="text-slate-700 font-medium">
                        Y Offset ({cropYPct}%)
                      </span>
                      <input
                        type="range"
                        min={0}
                        max={80}
                        value={cropYPct}
                        onChange={(e) => setCropYPct(Number(e.target.value))}
                        className="w-full mt-1 accent-[#2563EB]"
                      />
                    </label>
                    <label>
                      <span className="text-slate-700 font-medium">
                        Width ({cropWPct}%)
                      </span>
                      <input
                        type="range"
                        min={10}
                        max={100}
                        value={cropWPct}
                        onChange={(e) => setCropWPct(Number(e.target.value))}
                        className="w-full mt-1 accent-[#2563EB]"
                      />
                    </label>
                    <label>
                      <span className="text-slate-700 font-medium">
                        Height ({cropHPct}%)
                      </span>
                      <input
                        type="range"
                        min={10}
                        max={100}
                        value={cropHPct}
                        onChange={(e) => setCropHPct(Number(e.target.value))}
                        className="w-full mt-1 accent-[#2563EB]"
                      />
                    </label>
                  </div>
                </div>
              )}

              {tool.slug === "image-watermark" && (
                <div className="space-y-3">
                  <div>
                    <label
                      htmlFor="watermark-text-box"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Watermark Text
                    </label>
                    <input
                      id="watermark-text-box"
                      type="text"
                      maxLength={80}
                      value={watermarkText}
                      onChange={(e) => setWatermarkText(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: "bottom-right" as const, label: "Corner" },
                      { id: "center" as const, label: "Diagonal" },
                      { id: "tiled" as const, label: "Tiled" },
                    ].map((pl) => (
                      <button
                        key={pl.id}
                        type="button"
                        onClick={() => setWatermarkPlacement(pl.id)}
                        className={`py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                          watermarkPlacement === pl.id
                            ? "bg-[#2563EB] text-white border-[#2563EB]"
                            : "bg-slate-50 text-slate-700 border-slate-200"
                        }`}
                      >
                        {pl.label}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-3 items-center">
                    <label className="text-xs">
                      <span className="text-slate-700 font-medium">
                        Opacity ({Math.round(watermarkOpacity * 100)}%)
                      </span>
                      <input
                        type="range"
                        min={0.1}
                        max={0.9}
                        step={0.05}
                        value={watermarkOpacity}
                        onChange={(e) =>
                          setWatermarkOpacity(Number(e.target.value))
                        }
                        className="w-full mt-1 accent-[#2563EB]"
                      />
                    </label>
                    <div className="text-xs">
                      <span className="block text-slate-700 font-medium mb-1">
                        Color
                      </span>
                      <div className="flex gap-2">
                        {["#FFFFFF", "#0F172A", "#38BDF8"].map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => setWatermarkColor(c)}
                            aria-label={`Select color ${c}`}
                            style={{ backgroundColor: c }}
                            className={`w-6 h-6 rounded-full border ${
                              watermarkColor === c
                                ? "ring-2 ring-[#2563EB] ring-offset-1"
                                : "border-slate-300"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Output Format & Compression Slider */}
              <div className="space-y-3 pt-1">
                <span className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                  Output Format
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { mime: "image/webp" as const, label: "WEBP" },
                    { mime: "image/jpeg" as const, label: "JPEG" },
                    { mime: "image/png" as const, label: "PNG" },
                  ].map((fmt) => (
                    <button
                      key={fmt.mime}
                      type="button"
                      onClick={() => setOutputMime(fmt.mime)}
                      className={`py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                        outputMime === fmt.mime
                          ? "bg-[#2563EB] text-white border-[#2563EB]"
                          : "bg-slate-50 text-slate-700 border-slate-200"
                      }`}
                    >
                      {fmt.label}
                    </button>
                  ))}
                </div>

                {outputMime !== "image/png" && (
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-medium text-slate-700">
                        Quality Level
                      </span>
                      <span className="font-bold text-slate-900">
                        {Math.round(quality * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.3}
                      max={1}
                      step={0.02}
                      value={quality}
                      onChange={(e) => setQuality(Number(e.target.value))}
                      className="w-full accent-[#2563EB]"
                    />
                  </div>
                )}
              </div>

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
                  disabled={processing || stagedFiles.length === 0}
                  onClick={() => void handleProcess()}
                  className="flex-1 py-3.5 px-5 rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-45 text-white text-sm font-bold shadow-sm transition-all cursor-pointer"
                >
                  {processing ? "Processing..." : `${tool.shortName} →`}
                </button>
                {processing && (
                  <button
                    type="button"
                    onClick={() => abortRef.current?.abort()}
                    className="py-3.5 px-4 rounded-2xl border border-slate-200 text-xs font-semibold text-slate-700"
                  >
                    Cancel
                  </button>
                )}
              </div>

              <p className="text-[11px] text-slate-500 flex items-center gap-1.5 pt-2 border-t border-slate-100">
                <ShieldCheck className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                <span>Browser-local canvas processing. Zero server uploads.</span>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
