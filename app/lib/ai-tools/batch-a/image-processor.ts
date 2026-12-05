import { zipSync } from "fflate";
import {
  sanitizeFilename,
  validateBinaryBuffer,
  validateImageDimensions,
} from "../security/file-validator";

export type OutputImageMime = "image/png" | "image/jpeg" | "image/webp";

export interface ProcessedImageItem {
  originalName: string;
  outputName: string;
  originalBytes: number;
  outputBytes: number;
  width: number;
  height: number;
  mimeType: OutputImageMime;
  blob: Blob;
  bytes: Uint8Array;
}

function checkAborted(signal?: AbortSignal) {
  if (signal?.aborted) {
    throw new DOMException("Processing cancelled by user.", "AbortError");
  }
}

function extensionForMime(mime: OutputImageMime): string {
  switch (mime) {
    case "image/png":
      return "png";
    case "image/jpeg":
      return "jpg";
    case "image/webp":
      return "webp";
  }
}

function stripExt(name: string): string {
  return name.replace(/\.(png|jpe?g|webp|gif|bmp)$/i, "");
}

async function decodeSafeBitmap(
  file: File,
  signal?: AbortSignal
): Promise<{ bitmap: ImageBitmap; safeName: string; bytes: Uint8Array }> {
  checkAborted(signal);
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const sig = validateBinaryBuffer({
    bytes,
    fileName: file.name,
    allowedKinds: ["png", "jpeg", "webp", "gif", "bmp"],
  });
  if (!sig.valid) {
    throw new Error(sig.reason ?? "Unsupported image file.");
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(new Blob([bytes]));
  } catch {
    throw new Error(`"${sig.sanitizedName}" could not be decoded as a valid image.`);
  }

  const dimCheck = validateImageDimensions(
    bitmap.width,
    bitmap.height,
    sig.sanitizedName
  );
  if (!dimCheck.valid) {
    bitmap.close();
    throw new Error(dimCheck.reason);
  }

  return { bitmap, safeName: sig.sanitizedName, bytes };
}

async function renderCanvasToBytes(
  canvas: HTMLCanvasElement,
  mimeType: OutputImageMime,
  quality: number
): Promise<{ blob: Blob; bytes: Uint8Array }> {
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => {
        if (!b) reject(new Error("Canvas image encoding failed."));
        else resolve(b);
      },
      mimeType,
      mimeType === "image/png" ? undefined : quality
    );
  });
  const bytes = new Uint8Array(await blob.arrayBuffer());
  return { blob, bytes };
}

/**
 * Converts a browser File (PNG/JPEG/WebP/GIF/BMP) into PNG or JPEG bytes suitable for pdf-lib.
 */
export async function transcodeImageForPdf(
  file: File,
  signal?: AbortSignal
): Promise<{ bytes: Uint8Array; fileName: string; kind: "png" | "jpeg" }> {
  const { bitmap, safeName, bytes } = await decodeSafeBitmap(file, signal);
  const sig = validateBinaryBuffer({
    bytes,
    fileName: safeName,
    allowedKinds: ["png", "jpeg", "webp", "gif", "bmp"],
  });

  if (sig.detectedKind === "png" || sig.detectedKind === "jpeg") {
    bitmap.close();
    return { bytes, fileName: safeName, kind: sig.detectedKind };
  }

  // Transcode WebP/GIF/BMP to PNG in browser Canvas
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    throw new Error("2D Canvas unavailable in this browser.");
  }
  ctx.drawImage(bitmap, 0, 0);
  bitmap.close();
  const out = await renderCanvasToBytes(canvas, "image/png", 1);
  return { bytes: out.bytes, fileName: safeName, kind: "png" };
}

export async function convertOrCompressImage(
  file: File,
  options: {
    outputMime: OutputImageMime;
    quality: number; // 0.1 to 1.0
    suffix?: string;
    signal?: AbortSignal;
  }
): Promise<ProcessedImageItem> {
  const { bitmap, safeName, bytes } = await decodeSafeBitmap(
    file,
    options.signal
  );

  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    throw new Error("Canvas context unavailable.");
  }

  if (options.outputMime === "image/jpeg") {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(bitmap, 0, 0);
  const width = bitmap.width;
  const height = bitmap.height;
  bitmap.close();

  checkAborted(options.signal);
  const encoded = await renderCanvasToBytes(
    canvas,
    options.outputMime,
    Math.min(1, Math.max(0.1, options.quality))
  );

  const ext = extensionForMime(options.outputMime);
  const suffix = options.suffix ?? "";
  const outputName = sanitizeFilename(`${stripExt(safeName)}${suffix}.${ext}`);

  return {
    originalName: safeName,
    outputName,
    originalBytes: bytes.byteLength,
    outputBytes: encoded.bytes.byteLength,
    width,
    height,
    mimeType: options.outputMime,
    blob: encoded.blob,
    bytes: encoded.bytes,
  };
}

export async function resizeImageFile(
  file: File,
  options: {
    targetWidth: number;
    targetHeight: number;
    outputMime: OutputImageMime;
    quality: number;
    signal?: AbortSignal;
  }
): Promise<ProcessedImageItem> {
  const dimCheck = validateImageDimensions(
    options.targetWidth,
    options.targetHeight,
    file.name
  );
  if (!dimCheck.valid) {
    throw new Error(dimCheck.reason);
  }

  const { bitmap, safeName, bytes } = await decodeSafeBitmap(
    file,
    options.signal
  );

  const w = Math.round(options.targetWidth);
  const h = Math.round(options.targetHeight);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    throw new Error("Canvas context unavailable.");
  }

  if (options.outputMime === "image/jpeg") {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, w, h);
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();

  checkAborted(options.signal);
  const encoded = await renderCanvasToBytes(
    canvas,
    options.outputMime,
    options.quality
  );
  const ext = extensionForMime(options.outputMime);
  const outputName = sanitizeFilename(`${stripExt(safeName)}-${w}x${h}.${ext}`);

  return {
    originalName: safeName,
    outputName,
    originalBytes: bytes.byteLength,
    outputBytes: encoded.bytes.byteLength,
    width: w,
    height: h,
    mimeType: options.outputMime,
    blob: encoded.blob,
    bytes: encoded.bytes,
  };
}

export async function cropImageFile(
  file: File,
  cropPct: { xPct: number; yPct: number; wPct: number; hPct: number },
  options: {
    outputMime: OutputImageMime;
    quality: number;
    signal?: AbortSignal;
  }
): Promise<ProcessedImageItem> {
  const { bitmap, safeName, bytes } = await decodeSafeBitmap(
    file,
    options.signal
  );

  const sx = Math.max(0, Math.round((cropPct.xPct / 100) * bitmap.width));
  const sy = Math.max(0, Math.round((cropPct.yPct / 100) * bitmap.height));
  const sw = Math.max(
    1,
    Math.min(bitmap.width - sx, Math.round((cropPct.wPct / 100) * bitmap.width))
  );
  const sh = Math.max(
    1,
    Math.min(bitmap.height - sy, Math.round((cropPct.hPct / 100) * bitmap.height))
  );

  const canvas = document.createElement("canvas");
  canvas.width = sw;
  canvas.height = sh;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    throw new Error("Canvas context unavailable.");
  }

  if (options.outputMime === "image/jpeg") {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, sw, sh);
  }
  ctx.drawImage(bitmap, sx, sy, sw, sh, 0, 0, sw, sh);
  bitmap.close();

  checkAborted(options.signal);
  const encoded = await renderCanvasToBytes(
    canvas,
    options.outputMime,
    options.quality
  );
  const ext = extensionForMime(options.outputMime);
  const outputName = sanitizeFilename(`${stripExt(safeName)}-cropped.${ext}`);

  return {
    originalName: safeName,
    outputName,
    originalBytes: bytes.byteLength,
    outputBytes: encoded.bytes.byteLength,
    width: sw,
    height: sh,
    mimeType: options.outputMime,
    blob: encoded.blob,
    bytes: encoded.bytes,
  };
}

export async function watermarkImageFile(
  file: File,
  options: {
    text: string;
    opacity: number; // 0.1 to 0.9
    fontSizePx: number;
    color: string;
    placement: "bottom-right" | "center" | "tiled";
    outputMime: OutputImageMime;
    quality: number;
    signal?: AbortSignal;
  }
): Promise<ProcessedImageItem> {
  const safeWatermark = options.text.replace(/[\x00-\x1F\x7F]/g, "").trim().slice(0, 80);
  if (!safeWatermark) {
    throw new Error("Please enter watermark text.");
  }

  const { bitmap, safeName, bytes } = await decodeSafeBitmap(
    file,
    options.signal
  );

  const w = bitmap.width;
  const h = bitmap.height;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    throw new Error("Canvas context unavailable.");
  }

  if (options.outputMime === "image/jpeg") {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, w, h);
  }
  ctx.drawImage(bitmap, 0, 0);
  bitmap.close();

  const scaledFontSize = Math.max(
    14,
    Math.min(180, Math.round((options.fontSizePx / 800) * Math.max(w, h)))
  );
  ctx.save();
  ctx.globalAlpha = Math.min(0.95, Math.max(0.08, options.opacity));
  ctx.fillStyle = options.color || "#FFFFFF";
  ctx.font = `600 ${scaledFontSize}px Inter, system-ui, sans-serif`;
  ctx.shadowColor = "rgba(0, 0, 0, 0.25)";
  ctx.shadowBlur = 4;

  if (options.placement === "bottom-right") {
    ctx.textAlign = "right";
    ctx.textBaseline = "bottom";
    ctx.fillText(safeWatermark, w - scaledFontSize * 0.8, h - scaledFontSize * 0.7);
  } else if (options.placement === "center") {
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.translate(w / 2, h / 2);
    ctx.rotate(-Math.PI / 10);
    ctx.fillText(safeWatermark, 0, 0);
  } else {
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const stepX = Math.max(180, scaledFontSize * 5);
    const stepY = Math.max(120, scaledFontSize * 3.5);
    for (let y = -h; y < h * 2; y += stepY) {
      for (let x = -w; x < w * 2; x += stepX) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(-Math.PI / 6);
        ctx.fillText(safeWatermark, 0, 0);
        ctx.restore();
      }
    }
  }
  ctx.restore();

  checkAborted(options.signal);
  const encoded = await renderCanvasToBytes(
    canvas,
    options.outputMime,
    options.quality
  );
  const ext = extensionForMime(options.outputMime);
  const outputName = sanitizeFilename(`${stripExt(safeName)}-watermarked.${ext}`);

  return {
    originalName: safeName,
    outputName,
    originalBytes: bytes.byteLength,
    outputBytes: encoded.bytes.byteLength,
    width: w,
    height: h,
    mimeType: options.outputMime,
    blob: encoded.blob,
    bytes: encoded.bytes,
  };
}

export function bundleImagesToZip(
  items: ProcessedImageItem[],
  zipName = "wisdo-images.zip"
): { fileName: string; blob: Blob; bytes: Uint8Array } {
  const entries: Record<string, Uint8Array> = {};
  const usedNames = new Set<string>();

  items.forEach((item, idx) => {
    let name = item.outputName;
    if (usedNames.has(name)) {
      name = `${idx + 1}-${name}`;
    }
    usedNames.add(name);
    entries[name] = item.bytes;
  });

  const zipped = zipSync(entries, { level: 6 });
  // Copy into a fresh ArrayBuffer so Blob constructor satisfies strict TS BufferSource typing
  const copy = new Uint8Array(zipped.byteLength);
  copy.set(zipped);
  return {
    fileName: sanitizeFilename(zipName),
    blob: new Blob([copy], { type: "application/zip" }),
    bytes: copy,
  };
}
