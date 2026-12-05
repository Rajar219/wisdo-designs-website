import { PDFDocument, degrees } from "pdf-lib";
import { zipSync } from "fflate";
import {
  FILE_SECURITY_LIMITS,
  sanitizeFilename,
  validateBinaryBuffer,
} from "../security/file-validator";

export interface PdfInspectionResult {
  fileName: string;
  byteLength: number;
  pageCount: number;
  pages: {
    pageNumber: number;
    widthPt: number;
    heightPt: number;
    rotationDeg: number;
  }[];
}

export interface PdfOutputArtifact {
  fileName: string;
  mimeType: "application/pdf" | "application/zip";
  bytes: Uint8Array;
  pageCountSummary: string;
}

function checkAborted(signal?: AbortSignal) {
  if (signal?.aborted) {
    throw new DOMException("Processing cancelled by user.", "AbortError");
  }
}

async function loadSafePdf(
  bytes: Uint8Array,
  fileName: string,
  maxBytes?: number
): Promise<{ pdf: PDFDocument; sanitizedName: string }> {
  const sig = validateBinaryBuffer({
    bytes,
    fileName,
    allowedKinds: ["pdf"],
    maxBytes,
  });
  if (!sig.valid) {
    throw new Error(sig.reason ?? "Invalid PDF file.");
  }

  let pdf: PDFDocument;
  let count = 0;
  try {
    pdf = await PDFDocument.load(bytes, {
      ignoreEncryption: false,
      throwOnInvalidObject: true,
    });
    count = pdf.getPageCount();
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg.toLowerCase().includes("encrypt")) {
      throw new Error(
        `"${sig.sanitizedName}" is password-protected. Please unlock it before using this tool.`
      );
    }
    throw new Error(
      `"${sig.sanitizedName}" could not be parsed—the PDF may be corrupted or malformed.`
    );
  }

  if (count === 0) {
    throw new Error(`"${sig.sanitizedName}" contains 0 pages.`);
  }
  if (count > FILE_SECURITY_LIMITS.maxPdfPages) {
    throw new Error(
      `"${sig.sanitizedName}" has ${count} pages, exceeding the ${FILE_SECURITY_LIMITS.maxPdfPages}-page browser safety limit.`
    );
  }

  return { pdf, sanitizedName: sig.sanitizedName };
}

export async function inspectPdfBuffer(
  bytes: Uint8Array,
  fileName: string
): Promise<PdfInspectionResult> {
  const { pdf, sanitizedName } = await loadSafePdf(bytes, fileName);
  const pages = pdf.getPages().map((page, index) => {
    const { width, height } = page.getSize();
    return {
      pageNumber: index + 1,
      widthPt: Math.round(width),
      heightPt: Math.round(height),
      rotationDeg: page.getRotation().angle,
    };
  });

  return {
    fileName: sanitizedName,
    byteLength: bytes.byteLength,
    pageCount: pages.length,
    pages,
  };
}

export async function mergePdfBuffers(
  files: { bytes: Uint8Array; fileName: string }[],
  options?: {
    onProgress?: (pct: number) => void;
    signal?: AbortSignal;
    outputFileName?: string;
  }
): Promise<PdfOutputArtifact> {
  if (files.length < 2) {
    throw new Error("Please add at least 2 PDF files to merge.");
  }

  const merged = await PDFDocument.create();
  let totalPages = 0;

  for (let i = 0; i < files.length; i++) {
    checkAborted(options?.signal);
    const { pdf } = await loadSafePdf(files[i].bytes, files[i].fileName);
    const indices = pdf.getPageIndices();
    totalPages += indices.length;
    if (totalPages > FILE_SECURITY_LIMITS.maxPdfPages) {
      throw new Error(
        `Combined page count (${totalPages}) exceeds the ${FILE_SECURITY_LIMITS.maxPdfPages}-page browser safety limit.`
      );
    }
    const copied = await merged.copyPages(pdf, indices);
    for (const p of copied) {
      merged.addPage(p);
    }
    options?.onProgress?.(Math.round(((i + 1) / files.length) * 90));
  }

  checkAborted(options?.signal);
  const outBytes = await merged.save();
  options?.onProgress?.(100);

  return {
    fileName: sanitizeFilename(options?.outputFileName ?? "wisdo-merged.pdf"),
    mimeType: "application/pdf",
    bytes: outBytes,
    pageCountSummary: `${totalPages} pages merged from ${files.length} files`,
  };
}

export function parsePageRangeExpression(
  expr: string,
  maxPage: number
): number[] {
  const cleaned = expr.trim();
  if (!cleaned) {
    throw new Error("Please enter at least one page or range (e.g., 1-3, 5).");
  }

  const result: number[] = [];
  const seen = new Set<number>();

  for (const token of cleaned.split(",")) {
    const part = token.trim();
    if (!part) continue;

    if (part.includes("-")) {
      const bounds = part.split("-").map((s) => s.trim());
      if (bounds.length !== 2) {
        throw new Error(`Invalid range "${part}". Use format like 1-3.`);
      }
      const start = Number(bounds[0]);
      const end = Number(bounds[1]);
      if (
        !Number.isInteger(start) ||
        !Number.isInteger(end) ||
        start < 1 ||
        end > maxPage ||
        start > end
      ) {
        throw new Error(
          `Range "${part}" is out of bounds (valid pages: 1 to ${maxPage}).`
        );
      }
      for (let p = start; p <= end; p++) {
        if (!seen.has(p)) {
          seen.add(p);
          result.push(p);
        }
      }
    } else {
      const p = Number(part);
      if (!Number.isInteger(p) || p < 1 || p > maxPage) {
        throw new Error(
          `Page "${part}" is out of bounds (valid pages: 1 to ${maxPage}).`
        );
      }
      if (!seen.has(p)) {
        seen.add(p);
        result.push(p);
      }
    }
  }

  if (result.length === 0) {
    throw new Error("No valid pages selected.");
  }

  return result;
}

export async function splitPdfBuffer(
  bytes: Uint8Array,
  fileName: string,
  mode: { kind: "all" } | { kind: "range"; rangeText: string },
  options?: {
    onProgress?: (pct: number) => void;
    signal?: AbortSignal;
  }
): Promise<PdfOutputArtifact> {
  const { pdf, sanitizedName } = await loadSafePdf(bytes, fileName);
  const pageCount = pdf.getPageCount();
  const baseName = sanitizedName.replace(/\.pdf$/i, "");

  if (mode.kind === "range") {
    const pagesToExtract = parsePageRangeExpression(mode.rangeText, pageCount);
    const outDoc = await PDFDocument.create();
    const indices = pagesToExtract.map((p) => p - 1);
    const copied = await outDoc.copyPages(pdf, indices);
    copied.forEach((p) => outDoc.addPage(p));
    options?.onProgress?.(75);
    checkAborted(options?.signal);
    const outBytes = await outDoc.save();
    options?.onProgress?.(100);
    return {
      fileName: `${baseName}-pages.pdf`,
      mimeType: "application/pdf",
      bytes: outBytes,
      pageCountSummary: `Extracted ${pagesToExtract.length} of ${pageCount} pages`,
    };
  }

  // Split every page into separate PDF inside a ZIP archive
  const zipEntries: Record<string, Uint8Array> = {};
  for (let i = 0; i < pageCount; i++) {
    checkAborted(options?.signal);
    const singleDoc = await PDFDocument.create();
    const [copiedPage] = await singleDoc.copyPages(pdf, [i]);
    singleDoc.addPage(copiedPage);
    const pageBytes = await singleDoc.save();
    const padded = String(i + 1).padStart(3, "0");
    zipEntries[`${baseName}-page-${padded}.pdf`] = pageBytes;
    options?.onProgress?.(Math.round(((i + 1) / pageCount) * 90));
  }

  checkAborted(options?.signal);
  const zipped = zipSync(zipEntries, { level: 6 });
  options?.onProgress?.(100);

  return {
    fileName: `${baseName}-split-pages.zip`,
    mimeType: "application/zip",
    bytes: zipped,
    pageCountSummary: `${pageCount} individual PDFs bundled as ZIP`,
  };
}

export async function rotatePdfBuffer(
  bytes: Uint8Array,
  fileName: string,
  angleDelta: 90 | 180 | 270,
  targetPages: number[] | "all",
  options?: {
    onProgress?: (pct: number) => void;
    signal?: AbortSignal;
  }
): Promise<PdfOutputArtifact> {
  const { pdf, sanitizedName } = await loadSafePdf(bytes, fileName);
  const pages = pdf.getPages();
  const baseName = sanitizedName.replace(/\.pdf$/i, "");

  const selectedSet =
    targetPages === "all" ? null : new Set<number>(targetPages);

  pages.forEach((page, idx) => {
    checkAborted(options?.signal);
    if (!selectedSet || selectedSet.has(idx + 1)) {
      const current = page.getRotation().angle;
      page.setRotation(degrees((current + angleDelta) % 360));
    }
  });

  options?.onProgress?.(75);
  checkAborted(options?.signal);
  const outBytes = await pdf.save();
  options?.onProgress?.(100);

  return {
    fileName: `${baseName}-rotated.pdf`,
    mimeType: "application/pdf",
    bytes: outBytes,
    pageCountSummary: `Rotated ${
      selectedSet ? `${selectedSet.size} selected` : `all ${pages.length}`
    } pages by ${angleDelta}°`,
  };
}

export interface PageOrganizeInstruction {
  sourcePageNumber: number; // 1-based
  extraRotationDeg?: 0 | 90 | 180 | 270;
}

export async function organizePdfBuffer(
  bytes: Uint8Array,
  fileName: string,
  plan: PageOrganizeInstruction[],
  options?: {
    onProgress?: (pct: number) => void;
    signal?: AbortSignal;
  }
): Promise<PdfOutputArtifact> {
  if (plan.length === 0) {
    throw new Error("At least 1 page must remain in the organized PDF.");
  }
  if (plan.length > FILE_SECURITY_LIMITS.maxPdfPages) {
    throw new Error(
      `Organized document (${plan.length} pages) exceeds ${FILE_SECURITY_LIMITS.maxPdfPages}-page limit.`
    );
  }

  const { pdf, sanitizedName } = await loadSafePdf(bytes, fileName);
  const totalSourcePages = pdf.getPageCount();
  const baseName = sanitizedName.replace(/\.pdf$/i, "");

  const outDoc = await PDFDocument.create();
  for (let i = 0; i < plan.length; i++) {
    checkAborted(options?.signal);
    const step = plan[i];
    if (
      !Number.isInteger(step.sourcePageNumber) ||
      step.sourcePageNumber < 1 ||
      step.sourcePageNumber > totalSourcePages
    ) {
      throw new Error(`Invalid source page number: ${step.sourcePageNumber}`);
    }
    const [copied] = await outDoc.copyPages(pdf, [step.sourcePageNumber - 1]);
    if (step.extraRotationDeg) {
      const current = copied.getRotation().angle;
      copied.setRotation(degrees((current + step.extraRotationDeg) % 360));
    }
    outDoc.addPage(copied);
    options?.onProgress?.(Math.round(((i + 1) / plan.length) * 90));
  }

  checkAborted(options?.signal);
  const outBytes = await outDoc.save();
  options?.onProgress?.(100);

  return {
    fileName: `${baseName}-organized.pdf`,
    mimeType: "application/pdf",
    bytes: outBytes,
    pageCountSummary: `${plan.length} pages arranged`,
  };
}

export async function imagesToPdfBuffer(
  images: {
    bytes: Uint8Array;
    fileName: string;
    kind: "png" | "jpeg";
  }[],
  options: {
    pageSize: "a4" | "letter" | "fit";
    marginPt: number;
    outputFileName?: string;
    onProgress?: (pct: number) => void;
    signal?: AbortSignal;
  }
): Promise<PdfOutputArtifact> {
  if (images.length === 0) {
    throw new Error("Please add at least 1 image.");
  }

  const pdf = await PDFDocument.create();

  for (let i = 0; i < images.length; i++) {
    checkAborted(options.signal);
    const item = images[i];
    const sig = validateBinaryBuffer({
      bytes: item.bytes,
      fileName: item.fileName,
      allowedKinds: ["png", "jpeg"],
    });
    if (!sig.valid) {
      throw new Error(sig.reason ?? "Unsupported image for PDF embedding.");
    }

    const embedded =
      sig.detectedKind === "png"
        ? await pdf.embedPng(item.bytes)
        : await pdf.embedJpg(item.bytes);

    const imgW = embedded.width;
    const imgH = embedded.height;

    const margin = Math.max(0, Math.min(72, options.marginPt));

    if (options.pageSize === "fit") {
      const page = pdf.addPage([imgW + margin * 2, imgH + margin * 2]);
      page.drawImage(embedded, {
        x: margin,
        y: margin,
        width: imgW,
        height: imgH,
      });
    } else {
      const pageDims: [number, number] =
        options.pageSize === "a4" ? [595.28, 841.89] : [612, 792];
      const page = pdf.addPage(pageDims);
      const availW = pageDims[0] - margin * 2;
      const availH = pageDims[1] - margin * 2;
      const scale = Math.min(availW / imgW, availH / imgH);
      const drawW = imgW * scale;
      const drawH = imgH * scale;
      const x = (pageDims[0] - drawW) / 2;
      const y = (pageDims[1] - drawH) / 2;
      page.drawImage(embedded, { x, y, width: drawW, height: drawH });
    }

    options.onProgress?.(Math.round(((i + 1) / images.length) * 90));
  }

  checkAborted(options.signal);
  const outBytes = await pdf.save();
  options.onProgress?.(100);

  return {
    fileName: sanitizeFilename(options.outputFileName ?? "wisdo-images.pdf"),
    mimeType: "application/pdf",
    bytes: outBytes,
    pageCountSummary: `${images.length} image(s) placed into PDF`,
  };
}
