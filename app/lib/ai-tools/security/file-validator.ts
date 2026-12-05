export const FILE_SECURITY_LIMITS = {
  maxFileSizeBytes: 25 * 1024 * 1024, // 25 MB default Free limit
  maxBatchTotalBytes: 80 * 1024 * 1024, // 80 MB total batch guard
  maxBatchFiles: 20,
  maxPdfPages: 250,
  maxImageDimensionPx: 10_000,
  maxImagePixels: 40_000_000, // 40 MP decompression bomb guard
} as const;

export type SupportedBinaryKind = "pdf" | "png" | "jpeg" | "webp" | "gif" | "bmp";

export interface FileSignatureValidationResult {
  valid: boolean;
  detectedKind: SupportedBinaryKind | null;
  sanitizedName: string;
  reason?: string;
}

/**
 * Strips path traversal, control chars, and unsafe markup characters from filenames.
 */
export function sanitizeFilename(rawName: string, fallback = "document"): string {
  const base = rawName.split(/[/\\]/).pop() ?? fallback;
  const cleaned = base
    .replace(/[\x00-\x1F\x7F]/g, "")
    .replace(/[<>:"|?*]/g, "_")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned || cleaned === "." || cleaned === "..") {
    return fallback;
  }
  return cleaned.slice(0, 120);
}

/**
 * Inspects file magic bytes to prevent extension spoofing or malformed input execution.
 */
export function detectMagicSignature(bytes: Uint8Array): SupportedBinaryKind | null {
  if (bytes.length < 4) return null;

  // PDF: %PDF-
  if (
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46
  ) {
    return "pdf";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "png";
  }

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "jpeg";
  }

  // WebP: RIFF....WEBP
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "webp";
  }

  // GIF: GIF87a / GIF89a
  if (
    bytes.length >= 6 &&
    bytes[0] === 0x47 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x38 &&
    (bytes[4] === 0x37 || bytes[4] === 0x39) &&
    bytes[5] === 0x61
  ) {
    return "gif";
  }

  // BMP: BM
  if (bytes[0] === 0x42 && bytes[1] === 0x4d) {
    return "bmp";
  }

  return null;
}

export function validateBinaryBuffer(params: {
  bytes: Uint8Array;
  fileName: string;
  allowedKinds: SupportedBinaryKind[];
  maxBytes?: number;
}): FileSignatureValidationResult {
  const sanitizedName = sanitizeFilename(params.fileName);
  const maxBytes = params.maxBytes ?? FILE_SECURITY_LIMITS.maxFileSizeBytes;

  if (params.bytes.byteLength === 0) {
    return {
      valid: false,
      detectedKind: null,
      sanitizedName,
      reason: `"${sanitizedName}" is empty (0 bytes).`,
    };
  }

  if (params.bytes.byteLength > maxBytes) {
    const mb = (maxBytes / (1024 * 1024)).toFixed(0);
    return {
      valid: false,
      detectedKind: null,
      sanitizedName,
      reason: `"${sanitizedName}" exceeds the ${mb} MB file size limit.`,
    };
  }

  const detectedKind = detectMagicSignature(params.bytes);
  if (!detectedKind || !params.allowedKinds.includes(detectedKind)) {
    return {
      valid: false,
      detectedKind,
      sanitizedName,
      reason: `"${sanitizedName}" does not match an allowed file signature (${params.allowedKinds.join(", ").toUpperCase()}).`,
    };
  }

  return {
    valid: true,
    detectedKind,
    sanitizedName,
  };
}

export function validateImageDimensions(
  width: number,
  height: number,
  fileName: string
): { valid: boolean; reason?: string } {
  const safeName = sanitizeFilename(fileName);
  if (width <= 0 || height <= 0 || !Number.isFinite(width) || !Number.isFinite(height)) {
    return { valid: false, reason: `"${safeName}" has invalid image dimensions.` };
  }
  if (
    width > FILE_SECURITY_LIMITS.maxImageDimensionPx ||
    height > FILE_SECURITY_LIMITS.maxImageDimensionPx
  ) {
    return {
      valid: false,
      reason: `"${safeName}" (${width}×${height}) exceeds the ${FILE_SECURITY_LIMITS.maxImageDimensionPx}px side safety limit.`,
    };
  }
  if (width * height > FILE_SECURITY_LIMITS.maxImagePixels) {
    return {
      valid: false,
      reason: `"${safeName}" (${width}×${height}) exceeds the 40 MP decompression safety limit.`,
    };
  }
  return { valid: true };
}
