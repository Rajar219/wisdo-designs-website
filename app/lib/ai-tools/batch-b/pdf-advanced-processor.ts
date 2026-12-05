import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { zipSync } from "fflate";
import mammoth from "mammoth";
import { Document, Packer, Paragraph, PageBreak, HeadingLevel, TextRun } from "docx";
import { encryptPDF } from "@pdfsmaller/pdf-encrypt-lite";
import { buildXlsxWorkbookBytes } from "./xlsx-codec";
import {
  FILE_SECURITY_LIMITS,
  sanitizeFilename,
  validateBinaryBuffer,
} from "../security/file-validator";
import { parsePageRangeExpression } from "../batch-a/pdf-processor";

export interface PdfAnnotationSpec {
  id: string;
  pageNumber: number; // 1-indexed
  kind: "text" | "highlight";
  xPct: number; // 0..95 from left
  yPct: number; // 0..95 from top
  text?: string;
  fontSize?: number;
  widthPct?: number;
  heightPct?: number;
  colorHex?: string;
}

export interface RenderedPdfPageImage {
  pageNumber: number;
  width: number;
  height: number;
  fileName: string;
  mimeType: "image/png" | "image/jpeg";
  bytes: Uint8Array;
  blob: Blob;
}

function checkAborted(signal?: AbortSignal) {
  if (signal?.aborted) {
    throw new DOMException("Processing cancelled by user.", "AbortError");
  }
}

async function getPdfJs() {
  const pdfjs = await import("pdfjs-dist");
  if (typeof window !== "undefined") {
    pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  }
  return pdfjs;
}

function validatePdfSignatureOrThrow(bytes: Uint8Array, fileName: string): string {
  const sig = validateBinaryBuffer({
    bytes,
    fileName,
    allowedKinds: ["pdf"],
  });
  if (!sig.valid) {
    throw new Error(sig.reason ?? "Invalid PDF file.");
  }
  return sig.sanitizedName;
}

/**
 * Renders selected PDF pages to PNG or JPEG images using Mozilla pdfjs-dist in a Web Worker.
 */
export async function renderPdfPagesToImages(
  bytes: Uint8Array,
  fileName: string,
  options: {
    format: "image/png" | "image/jpeg";
    quality?: number;
    scale?: number;
    rangeText?: string;
    onProgress?: (pct: number) => void;
    signal?: AbortSignal;
  }
): Promise<{
  pages: RenderedPdfPageImage[];
  zipArtifact?: { fileName: string; blob: Blob; bytes: Uint8Array };
}> {
  const safeName = validatePdfSignatureOrThrow(bytes, fileName);
  const baseName = safeName.replace(/\.pdf$/i, "");
  const pdfjs = await getPdfJs();

  const loadingTask = pdfjs.getDocument({ data: bytes.slice() });
  const pdf = await loadingTask.promise;

  try {
    const totalPages = pdf.numPages;
    if (totalPages === 0) throw new Error(`"${safeName}" contains 0 pages.`);
    if (totalPages > FILE_SECURITY_LIMITS.maxPdfPages) {
      throw new Error(
        `"${safeName}" has ${totalPages} pages (max ${FILE_SECURITY_LIMITS.maxPdfPages} supported in-browser).`
      );
    }

    const targets = options.rangeText?.trim()
      ? parsePageRangeExpression(options.rangeText, totalPages)
      : Array.from({ length: totalPages }, (_, i) => i + 1);

    const scale = Math.min(2.5, Math.max(0.75, options.scale ?? 1.5));
    const quality = Math.min(1, Math.max(0.4, options.quality ?? 0.9));
    const ext = options.format === "image/png" ? "png" : "jpg";
    const results: RenderedPdfPageImage[] = [];

    for (let i = 0; i < targets.length; i++) {
      checkAborted(options.signal);
      const pageNum = targets[i];
      const page = await pdf.getPage(pageNum);
      const viewport = page.getViewport({ scale });

      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(viewport.width));
      canvas.height = Math.max(1, Math.round(viewport.height));
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas context unavailable.");

      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      await page.render({ canvasContext: ctx, viewport, canvas }).promise;

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error("Image encoding failed."))),
          options.format,
          quality
        );
      });
      const outBytes = new Uint8Array(await blob.arrayBuffer());

      results.push({
        pageNumber: pageNum,
        width: canvas.width,
        height: canvas.height,
        fileName: sanitizeFilename(`${baseName}-page-${pageNum}.${ext}`),
        mimeType: options.format,
        bytes: outBytes,
        blob,
      });

      options.onProgress?.(Math.round(((i + 1) / targets.length) * 100));
    }

    if (results.length > 1) {
      const zipMap: Record<string, Uint8Array> = {};
      for (const r of results) zipMap[r.fileName] = r.bytes;
      const zipped = zipSync(zipMap, { level: 6 });
      const copy = new Uint8Array(zipped.byteLength);
      copy.set(zipped);
      return {
        pages: results,
        zipArtifact: {
          fileName: sanitizeFilename(`${baseName}-images.zip`),
          blob: new Blob([copy], { type: "application/zip" }),
          bytes: copy,
        },
      };
    }

    return { pages: results };
  } finally {
    await loadingTask.destroy();
  }
}

/**
 * Genuine PDF compressor supporting lossless object-stream optimization OR
 * browser JPEG page re-encoding for large scanned documents.
 */
export async function compressPdfBuffer(
  bytes: Uint8Array,
  fileName: string,
  options: {
    mode: "lossless" | "balanced" | "compact";
    onProgress?: (pct: number) => void;
    signal?: AbortSignal;
  }
): Promise<{
  fileName: string;
  bytes: Uint8Array;
  originalBytes: number;
  compressedBytes: number;
  pageCount: number;
}> {
  const safeName = validatePdfSignatureOrThrow(bytes, fileName);
  const baseName = safeName.replace(/\.pdf$/i, "");

  if (options.mode === "lossless") {
    checkAborted(options.signal);
    const src = await PDFDocument.load(bytes, { ignoreEncryption: false });
    const clean = await PDFDocument.create();
    const pages = await clean.copyPages(src, src.getPageIndices());
    for (const p of pages) clean.addPage(p);
    clean.setTitle("");
    clean.setSubject("");
    clean.setKeywords([]);
    clean.setProducer("WISDO Tools");
    clean.setCreator("WISDO Tools");
    options.onProgress?.(70);
    const outBytes = await clean.save({ useObjectStreams: true });
    options.onProgress?.(100);
    return {
      fileName: sanitizeFilename(`${baseName}-optimized.pdf`),
      bytes: outBytes,
      originalBytes: bytes.byteLength,
      compressedBytes: outBytes.byteLength,
      pageCount: pages.length,
    };
  }

  // Balanced / Compact visual rasterization via pdfjs-dist + JPEG stream rebuild
  const scale = options.mode === "balanced" ? 1.25 : 0.95;
  const quality = options.mode === "balanced" ? 0.68 : 0.45;
  const rendered = await renderPdfPagesToImages(bytes, safeName, {
    format: "image/jpeg",
    scale,
    quality,
    signal: options.signal,
    onProgress: (p) => options.onProgress?.(Math.round(p * 0.85)),
  });

  const outPdf = await PDFDocument.create();
  for (const pg of rendered.pages) {
    checkAborted(options.signal);
    const jpg = await outPdf.embedJpg(pg.bytes);
    const page = outPdf.addPage([pg.width, pg.height]);
    page.drawImage(jpg, { x: 0, y: 0, width: pg.width, height: pg.height });
  }
  const outBytes = await outPdf.save({ useObjectStreams: true });
  options.onProgress?.(100);

  return {
    fileName: sanitizeFilename(`${baseName}-compressed.pdf`),
    bytes: outBytes,
    originalBytes: bytes.byteLength,
    compressedBytes: outBytes.byteLength,
    pageCount: rendered.pages.length,
  };
}

/**
 * Visual PDF annotation builder: burns positioned text notes and highlight boxes into PDF pages.
 */
export async function annotatePdfBuffer(
  bytes: Uint8Array,
  fileName: string,
  annotations: PdfAnnotationSpec[],
  signal?: AbortSignal
): Promise<{
  fileName: string;
  bytes: Uint8Array;
  pageCount: number;
}> {
  const safeName = validatePdfSignatureOrThrow(bytes, fileName);
  const baseName = safeName.replace(/\.pdf$/i, "");
  checkAborted(signal);

  const doc = await PDFDocument.load(bytes, { ignoreEncryption: false });
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const pages = doc.getPages();

  for (const ann of annotations) {
    checkAborted(signal);
    const pageIdx = ann.pageNumber - 1;
    if (pageIdx < 0 || pageIdx >= pages.length) continue;
    const page = pages[pageIdx];
    const { width, height } = page.getSize();
    const x = (Math.min(95, Math.max(0, ann.xPct)) / 100) * width;
    const yTopRatio = Math.min(95, Math.max(0, ann.yPct)) / 100;

    if (ann.kind === "text" && ann.text?.trim()) {
      const size = Math.min(48, Math.max(10, ann.fontSize ?? 14));
      const y = height - yTopRatio * height - size;
      page.drawText(ann.text.trim().slice(0, 200), {
        x,
        y: Math.max(12, y),
        size,
        font,
        color:
          ann.colorHex === "#2563EB"
            ? rgb(0.145, 0.388, 0.92)
            : ann.colorHex === "#DC2626"
              ? rgb(0.86, 0.15, 0.15)
              : rgb(0.06, 0.09, 0.16),
      });
    } else if (ann.kind === "highlight") {
      const boxW = ((ann.widthPct ?? 28) / 100) * width;
      const boxH = ((ann.heightPct ?? 6) / 100) * height;
      const y = height - yTopRatio * height - boxH;
      page.drawRectangle({
        x,
        y: Math.max(4, y),
        width: boxW,
        height: boxH,
        color: rgb(0.99, 0.88, 0.28),
        opacity: 0.35,
      });
    }
  }

  const outBytes = await doc.save();
  return {
    fileName: sanitizeFilename(`${baseName}-edited.pdf`),
    bytes: outBytes,
    pageCount: pages.length,
  };
}

/**
 * Extracts selectable PDF text lines page-by-page into a valid OOXML .docx document.
 */
export async function extractPdfToDocxBuffer(
  bytes: Uint8Array,
  fileName: string,
  onProgress?: (pct: number) => void,
  signal?: AbortSignal
): Promise<{
  fileName: string;
  bytes: Uint8Array;
  pageCount: number;
  extractedCharacters: number;
}> {
  const safeName = validatePdfSignatureOrThrow(bytes, fileName);
  const baseName = safeName.replace(/\.pdf$/i, "");
  const pdfjs = await getPdfJs();
  const loadingTask = pdfjs.getDocument({ data: bytes.slice() });
  const pdf = await loadingTask.promise;

  try {
    const total = pdf.numPages;
    const paragraphs: Paragraph[] = [];
    let charCount = 0;

    for (let p = 1; p <= total; p++) {
      checkAborted(signal);
      const page = await pdf.getPage(p);
      const textContent = await page.getTextContent();

      paragraphs.push(
        new Paragraph({
          text: `Page ${p}`,
          heading: HeadingLevel.HEADING_3,
        })
      );

      // Group items sharing approximate Y coordinates into readable lines
      const lines = new Map<number, { x: number; text: string }[]>();
      for (const item of textContent.items) {
        if (!("str" in item) || !item.str.trim()) continue;
        const yBucket = Math.round((item.transform?.[5] ?? 0) / 4) * 4;
        const x = item.transform?.[4] ?? 0;
        if (!lines.has(yBucket)) lines.set(yBucket, []);
        lines.get(yBucket)!.push({ x, text: item.str });
      }

      const sortedY = Array.from(lines.keys()).sort((a, b) => b - a);
      for (const y of sortedY) {
        const lineText = lines
          .get(y)!
          .sort((a, b) => a.x - b.x)
          .map((i) => i.text)
          .join(" ")
          .replace(/\s+/g, " ")
          .trim();
        if (lineText) {
          charCount += lineText.length;
          paragraphs.push(
            new Paragraph({
              children: [new TextRun({ text: lineText, size: 22 })],
            })
          );
        }
      }

      if (p < total) {
        paragraphs.push(new Paragraph({ children: [new PageBreak()] }));
      }
      onProgress?.(Math.round((p / total) * 85));
    }

    const doc = new Document({ sections: [{ children: paragraphs }] });
    const docxBytes = new Uint8Array(await Packer.toArrayBuffer(doc));
    onProgress?.(100);

    return {
      fileName: sanitizeFilename(`${baseName}.docx`),
      bytes: docxBytes,
      pageCount: total,
      extractedCharacters: charCount,
    };
  } finally {
    await loadingTask.destroy();
  }
}

/**
 * Extracts selectable PDF text rows by X/Y position into a real multi-page .xlsx workbook.
 */
export async function extractPdfToXlsxBuffer(
  bytes: Uint8Array,
  fileName: string,
  onProgress?: (pct: number) => void,
  signal?: AbortSignal
): Promise<{
  fileName: string;
  bytes: Uint8Array;
  pageCount: number;
  rowCount: number;
}> {
  const safeName = validatePdfSignatureOrThrow(bytes, fileName);
  const baseName = safeName.replace(/\.pdf$/i, "");
  const pdfjs = await getPdfJs();
  const xlsxTask = pdfjs.getDocument({ data: bytes.slice() });
  const pdf = await xlsxTask.promise;

  try {
    const sheets: { name: string; rows: string[][] }[] = [];
    const total = pdf.numPages;
    let totalRows = 0;

    for (let p = 1; p <= total; p++) {
      checkAborted(signal);
      const page = await pdf.getPage(p);
      const content = await page.getTextContent();
      const sheetRows: string[][] = [];

      const rows = new Map<number, { x: number; text: string }[]>();
      for (const item of content.items) {
        if (!("str" in item) || !item.str.trim()) continue;
        const yBucket = Math.round((item.transform?.[5] ?? 0) / 5) * 5;
        const x = item.transform?.[4] ?? 0;
        if (!rows.has(yBucket)) rows.set(yBucket, []);
        rows.get(yBucket)!.push({ x, text: item.str.trim() });
      }

      const sortedY = Array.from(rows.keys()).sort((a, b) => b - a);
      for (const y of sortedY) {
        const sortedCols = rows.get(y)!.sort((a, b) => a.x - b.x);
        const cells: string[] = [];
        let lastX = -999;
        for (const token of sortedCols) {
          if (cells.length === 0 || token.x - lastX > 18) {
            cells.push(token.text);
          } else {
            cells[cells.length - 1] = `${cells[cells.length - 1]} ${token.text}`;
          }
          lastX = token.x + token.text.length * 4;
        }
        sheetRows.push(cells);
        totalRows++;
      }

      sheets.push({ name: `Page_${p}`, rows: sheetRows });
      onProgress?.(Math.round((p / total) * 85));
    }

    const outBuf = buildXlsxWorkbookBytes(sheets);
    onProgress?.(100);
    return {
      fileName: sanitizeFilename(`${baseName}.xlsx`),
      bytes: outBuf,
      pageCount: total,
      rowCount: totalRows,
    };
  } finally {
    await xlsxTask.destroy();
  }
}

/**
 * Converts a .docx file to a formatted text-flow A4 PDF using mammoth + pdf-lib.
 */
export async function docxBufferToPdfBuffer(
  docxBytes: Uint8Array,
  fileName: string,
  signal?: AbortSignal
): Promise<{
  fileName: string;
  bytes: Uint8Array;
  pageCount: number;
}> {
  const safeName = sanitizeFilename(fileName);
  const baseName = safeName.replace(/\.docx$/i, "");
  checkAborted(signal);

  const ab = docxBytes.buffer.slice(
    docxBytes.byteOffset,
    docxBytes.byteOffset + docxBytes.byteLength
  ) as ArrayBuffer;

  let rawText = "";
  try {
    const res =
      typeof window === "undefined" && typeof Buffer !== "undefined"
        ? await mammoth.extractRawText({ buffer: Buffer.from(docxBytes) })
        : await mammoth.extractRawText({ arrayBuffer: ab });
    rawText = res.value;
  } catch {
    throw new Error(
      `"${safeName}" could not be read as a valid .docx document.`
    );
  }

  const lines = rawText.split(/\r?\n/);
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);

  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const margin = 50;
  const maxWidth = pageWidth - margin * 2;
  const fontSize = 11;
  const lineHeight = 16;

  let page = pdf.addPage([pageWidth, pageHeight]);
  let cursorY = pageHeight - margin;

  const pushLine = (text: string) => {
    if (cursorY < margin + lineHeight) {
      page = pdf.addPage([pageWidth, pageHeight]);
      cursorY = pageHeight - margin;
    }
    if (text.length > 0) {
      page.drawText(text, {
        x: margin,
        y: cursorY,
        size: fontSize,
        font,
        color: rgb(0.08, 0.1, 0.15),
      });
    }
    cursorY -= lineHeight;
  };

  for (const paragraph of lines) {
    checkAborted(signal);
    const trimmed = paragraph.replace(/[^\x20-\x7E\u00A0-\u00FF]/g, " ").trim();
    if (!trimmed) {
      cursorY -= lineHeight * 0.6;
      continue;
    }
    const words = trimmed.split(/\s+/);
    let currentLine = "";
    for (const word of words) {
      const candidate = currentLine ? `${currentLine} ${word}` : word;
      if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
        currentLine = candidate;
      } else {
        pushLine(currentLine);
        currentLine = word;
      }
    }
    if (currentLine) pushLine(currentLine);
  }

  const outBytes = await pdf.save();
  return {
    fileName: sanitizeFilename(`${baseName}.pdf`),
    bytes: outBytes,
    pageCount: pdf.getPageCount(),
  };
}

/**
 * Protects a PDF with a standard user/owner password (RC4-128 via @pdfsmaller/pdf-encrypt-lite).
 */
export async function protectPdfWithPassword(
  bytes: Uint8Array,
  fileName: string,
  userPassword: string
): Promise<{
  fileName: string;
  bytes: Uint8Array;
}> {
  const safeName = validatePdfSignatureOrThrow(bytes, fileName);
  const baseName = safeName.replace(/\.pdf$/i, "");
  if (!userPassword.trim()) {
    throw new Error("Please enter a password.");
  }

  try {
    const encryptedBytes = await encryptPDF(bytes, userPassword, userPassword);
    return {
      fileName: sanitizeFilename(`${baseName}-protected.pdf`),
      bytes: new Uint8Array(encryptedBytes),
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg.toLowerCase().includes("already")) {
      throw new Error(`"${safeName}" is already password-protected.`);
    }
    throw new Error(msg || `Could not encrypt "${safeName}".`);
  }
}

/**
 * Unlocks an encrypted PDF using an authorized user-provided password (never attempts cracking).
 */
export async function unlockPdfWithAuthorizedPassword(
  bytes: Uint8Array,
  fileName: string,
  authorizedPassword: string,
  onProgress?: (pct: number) => void,
  signal?: AbortSignal
): Promise<{
  fileName: string;
  bytes: Uint8Array;
  pageCount: number;
}> {
  const safeName = validatePdfSignatureOrThrow(bytes, fileName);
  const baseName = safeName.replace(/\.pdf$/i, "");
  if (!authorizedPassword) {
    throw new Error("Please enter the authorized password for this PDF.");
  }

  const pdfjs = await getPdfJs();
  const unlockTask = pdfjs.getDocument({
    data: bytes.slice(),
    password: authorizedPassword,
  });
  let pdfDoc;
  try {
    pdfDoc = await unlockTask.promise;
  } catch (err) {
    const name = err && typeof err === "object" && "name" in err ? String(err.name) : "";
    if (name === "PasswordException") {
      throw new Error("Incorrect password—unable to unlock PDF.");
    }
    throw new Error(`"${safeName}" could not be unlocked.`);
  }

  try {
    const total = pdfDoc.numPages;
    const outPdf = await PDFDocument.create();
    for (let p = 1; p <= total; p++) {
      checkAborted(signal);
      const page = await pdfDoc.getPage(p);
      const viewport = page.getViewport({ scale: 1.5 });
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(viewport.width));
      canvas.height = Math.max(1, Math.round(viewport.height));
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas context unavailable.");
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport, canvas }).promise;

      const blob = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error("Render failed"))),
          "image/jpeg",
          0.92
        )
      );
      const jpg = await outPdf.embedJpg(new Uint8Array(await blob.arrayBuffer()));
      const outPage = outPdf.addPage([viewport.width, viewport.height]);
      outPage.drawImage(jpg, {
        x: 0,
        y: 0,
        width: viewport.width,
        height: viewport.height,
      });
      onProgress?.(Math.round((p / total) * 90));
    }

    const outBytes = await outPdf.save();
    onProgress?.(100);
    return {
      fileName: sanitizeFilename(`${baseName}-unlocked.pdf`),
      bytes: outBytes,
      pageCount: total,
    };
  } finally {
    await unlockTask.destroy();
  }
}
