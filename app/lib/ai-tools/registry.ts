import type { CommercialTierId } from "./entitlements";

export type AIToolStatus = "live" | "interactive_preview" | "coming_soon";

export type ImplementationBatch = "A" | "B" | "C" | "D" | "E";

export type ProductSurface = "utility" | "ai_platform";

export type AIDomainId =
  | "business-intelligence"
  | "document-ai"
  | "image-intelligence"
  | "creative-ai";

export type ToolCategoryId =
  | "business-intelligence"
  | "pdf-tools"
  | "pdf-conversion"
  | "document-intelligence"
  | "image-intelligence"
  | "image-utilities"
  | "file-conversion";

export type ProcessingRuntime =
  | "browser_local"
  | "browser_hybrid"
  | "server_worker_planned";

export type AIToolIconKey =
  | "stethoscope"
  | "trending-up"
  | "radar"
  | "layers"
  | "file-text"
  | "combine"
  | "scissors"
  | "rotate"
  | "grid"
  | "lock"
  | "unlock"
  | "image"
  | "compress"
  | "crop"
  | "maximize"
  | "stamp"
  | "scan"
  | "languages"
  | "table";

export interface AIToolDefinition {
  id: string;
  slug: string;
  route: string;
  appRoute: string;
  name: string;
  shortName: string;
  tagline: string;
  categoryId: ToolCategoryId;
  category: string;
  batch: ImplementationBatch;
  status: AIToolStatus;
  statusLabel: string;
  runtime: ProcessingRuntime;
  description: string;
  capabilities: string[];
  acceptedFormats: string[];
  minimumTier: CommercialTierId;
  plannedCreditCost: number;
  iconKey: AIToolIconKey;
  featured: boolean;
  indexable: boolean;
  order: number;
  surface?: ProductSurface;
  aiDomain?: AIDomainId;
}

export const TOOL_CATEGORIES: {
  id: ToolCategoryId;
  label: string;
  description: string;
}[] = [
  {
    id: "business-intelligence",
    label: "Business Intelligence",
    description: "Financial health diagnostics, pricing scenarios, and SMB planning.",
  },
  {
    id: "pdf-tools",
    label: "PDF Tools",
    description: "Merge, split, rotate, organize, and manage PDF documents privately.",
  },
  {
    id: "pdf-conversion",
    label: "PDF Conversion",
    description: "Convert images and office documents to and from PDF format.",
  },
  {
    id: "document-intelligence",
    label: "Document Intelligence",
    description: "OCR, summarization, translation, and verified content redaction.",
  },
  {
    id: "image-intelligence",
    label: "Image Intelligence",
    description: "AI background removal, enhancement, and product studio tools.",
  },
  {
    id: "image-utilities",
    label: "Image Utilities",
    description: "Convert, compress, resize, crop, and watermark images in-browser.",
  },
  {
    id: "file-conversion",
    label: "File Conversion",
    description: "Structured spreadsheet and data format conversions.",
  },
];

export const UTILITY_CATEGORY_IDS: ToolCategoryId[] = [
  "pdf-tools",
  "pdf-conversion",
  "image-utilities",
  "file-conversion",
];

export const AI_DOMAIN_META: {
  id: AIDomainId;
  label: string;
  description: string;
}[] = [
  {
    id: "business-intelligence",
    label: "Business Intelligence",
    description:
      "Financial health review, margin scenarios, break-even planning, and SMB diagnostics.",
  },
  {
    id: "document-ai",
    label: "Document AI",
    description:
      "Verified document OCR, summarization, translation, Q&A, and content redaction.",
  },
  {
    id: "image-intelligence",
    label: "Image Intelligence",
    description:
      "Automated background removal, object cleanup, enhancement, and document scanning cleanup.",
  },
  {
    id: "creative-ai",
    label: "Creative AI",
    description:
      "Catalog-ready product studio imagery and marketing composition.",
  },
];

/**
 * Complete 36-tool commercial registry for WISDO Tools & WISDO AI Tools.
 * Strictly tracks accurate batch status so unfinished tools are never presented as live.
 */
const RAW_TOOLS_REGISTRY: AIToolDefinition[] = [
  // ================= BUSINESS INTELLIGENCE (4) =================
  {
    id: "business-doctor",
    slug: "business-doctor",
    route: "/ai-tools/business-doctor",
    appRoute: "/ai-tools/business-doctor/app",
    name: "Business Doctor AI",
    shortName: "Business Doctor",
    tagline: "Financial health review, expense breakdown, risks, and 90-day action plans.",
    categoryId: "business-intelligence",
    category: "Business Intelligence",
    batch: "E",
    status: "interactive_preview",
    statusLabel: "Interactive Preview",
    runtime: "browser_hybrid",
    description:
      "Evaluates monthly sales, costs, payroll, inventory, and cash obligations for Indian small and medium businesses using deterministic math and grounded rules.",
    capabilities: [
      "Revenue & profitability ratio breakdown",
      "Expense concentration & risk flags",
      "Inventory & cash-flow checks",
      "Category-tailored 90-day action plan",
    ],
    acceptedFormats: ["Interactive ₹ Inputs"],
    minimumTier: "free",
    plannedCreditCost: 2,
    iconKey: "stethoscope",
    featured: true,
    indexable: true,
    order: 1,
  },
  {
    id: "profit-intelligence",
    slug: "profit-intelligence",
    route: "/ai-tools/profit-intelligence",
    appRoute: "/ai-tools/profit-intelligence/app",
    name: "Profit Intelligence AI",
    shortName: "Profit Intelligence",
    tagline: "Unit economics, break-even chart, discount impact, and ranked scenarios.",
    categoryId: "business-intelligence",
    category: "Business Intelligence",
    batch: "E",
    status: "interactive_preview",
    statusLabel: "Interactive Preview",
    runtime: "browser_hybrid",
    description:
      "Calculates exact per-unit contribution margin, discount leakage, monthly break-even thresholds, and side-by-side profit improvement scenarios.",
    capabilities: [
      "Exact unit contribution & margin analysis",
      "Interactive break-even visualization",
      "Pricing & discount sensitivity matrices",
      "Constrained scenario ranking",
    ],
    acceptedFormats: ["Interactive ₹ Inputs"],
    minimumTier: "free",
    plannedCreditCost: 1,
    iconKey: "trending-up",
    featured: true,
    indexable: true,
    order: 2,
  },
  {
    id: "sales-forecast-ai",
    slug: "sales-forecast-ai",
    route: "/ai-tools/sales-forecast-ai",
    appRoute: "/ai-tools/sales-forecast-ai/app",
    name: "Sales Forecast AI",
    shortName: "Sales Forecast",
    tagline: "Seasonal sales and festive demand forecasting from historical POS ledgers.",
    categoryId: "business-intelligence",
    category: "Business Intelligence",
    batch: "E",
    status: "coming_soon",
    statusLabel: "Coming Soon · Batch E",
    runtime: "server_worker_planned",
    description:
      "Time-series forecasting with Indian festive calendar regressors—gated until 12+ months of verified merchant sales history are available.",
    capabilities: ["Seasonal trend decomposition", "Festival demand uplift intervals"],
    acceptedFormats: ["CSV", "XLSX"],
    minimumTier: "professional",
    plannedCreditCost: 3,
    iconKey: "radar",
    featured: false,
    indexable: false,
    order: 3,
  },
  {
    id: "inventory-ai",
    slug: "inventory-ai",
    route: "/ai-tools/inventory-ai",
    appRoute: "/ai-tools/inventory-ai/app",
    name: "Inventory AI",
    shortName: "Inventory AI",
    tagline: "SKU-level reorder points, dead-stock alerts, and working capital optimization.",
    categoryId: "business-intelligence",
    category: "Business Intelligence",
    batch: "E",
    status: "coming_soon",
    statusLabel: "Coming Soon · Batch E",
    runtime: "server_worker_planned",
    description:
      "Identifies slow-moving stock, optimal reorder quantities, and supplier lead-time buffers across multi-SKU retail and wholesale catalogs.",
    capabilities: ["ABC/XYZ SKU segmentation", "Reorder point recommendations"],
    acceptedFormats: ["CSV", "XLSX"],
    minimumTier: "professional",
    plannedCreditCost: 3,
    iconKey: "layers",
    featured: false,
    indexable: false,
    order: 4,
  },

  // ================= PDF TOOLS (8) =================
  {
    id: "pdf-editor",
    slug: "pdf-editor",
    route: "/ai-tools/pdf-editor",
    appRoute: "/ai-tools/pdf-editor/app",
    name: "PDF Editor",
    shortName: "PDF Editor",
    tagline: "View, annotate, sign, and insert text into PDF documents.",
    categoryId: "pdf-tools",
    category: "PDF Tools",
    batch: "B",
    status: "coming_soon",
    statusLabel: "Coming Soon · Batch B",
    runtime: "browser_local",
    description: "Interactive page viewer and annotation tools scheduled for Batch B.",
    capabilities: ["Page viewing", "Text & signature annotations"],
    acceptedFormats: ["PDF"],
    minimumTier: "free",
    plannedCreditCost: 0,
    iconKey: "file-text",
    featured: false,
    indexable: false,
    order: 5,
  },
  {
    id: "merge-pdf",
    slug: "merge-pdf",
    route: "/ai-tools/merge-pdf",
    appRoute: "/ai-tools/merge-pdf/app",
    name: "Merge PDF",
    shortName: "Merge PDF",
    tagline: "Combine multiple PDF files in your chosen order directly in your browser.",
    categoryId: "pdf-tools",
    category: "PDF Tools",
    batch: "A",
    status: "live",
    statusLabel: "Available Now · Browser-Local",
    runtime: "browser_local",
    description:
      "Join invoices, contracts, and scanned reports into one clean PDF document without uploading files to external servers.",
    capabilities: [
      "Drag-and-drop multi-file upload",
      "Reorder files before merging",
      "Page count & signature validation",
      "Instant local PDF download",
    ],
    acceptedFormats: ["PDF"],
    minimumTier: "free",
    plannedCreditCost: 0,
    iconKey: "combine",
    featured: true,
    indexable: true,
    order: 6,
  },
  {
    id: "split-pdf",
    slug: "split-pdf",
    route: "/ai-tools/split-pdf",
    appRoute: "/ai-tools/split-pdf/app",
    name: "Split PDF",
    shortName: "Split PDF",
    tagline: "Extract specific page ranges or split every page into separate PDFs.",
    categoryId: "pdf-tools",
    category: "PDF Tools",
    batch: "A",
    status: "live",
    statusLabel: "Available Now · Browser-Local",
    runtime: "browser_local",
    description:
      "Separate multi-page PDF documents into custom page ranges (e.g., 1-3, 5) or download every page as a bundled ZIP archive.",
    capabilities: [
      "Custom page range extraction",
      "Split all pages into ZIP archive",
      "Exact page count verification",
      "Zero server file storage",
    ],
    acceptedFormats: ["PDF"],
    minimumTier: "free",
    plannedCreditCost: 0,
    iconKey: "scissors",
    featured: true,
    indexable: true,
    order: 7,
  },
  {
    id: "compress-pdf",
    slug: "compress-pdf",
    route: "/ai-tools/compress-pdf",
    appRoute: "/ai-tools/compress-pdf/app",
    name: "Compress PDF",
    shortName: "Compress PDF",
    tagline: "Reduce PDF file size while keeping text and images sharp.",
    categoryId: "pdf-tools",
    category: "PDF Tools",
    batch: "B",
    status: "coming_soon",
    statusLabel: "Coming Soon · Batch B",
    runtime: "browser_local",
    description: "Stream & image downsampling optimizer planned for Batch B.",
    capabilities: ["Image downsampling", "Object stream cleanup"],
    acceptedFormats: ["PDF"],
    minimumTier: "free",
    plannedCreditCost: 0,
    iconKey: "compress",
    featured: false,
    indexable: false,
    order: 8,
  },
  {
    id: "rotate-pdf",
    slug: "rotate-pdf",
    route: "/ai-tools/rotate-pdf",
    appRoute: "/ai-tools/rotate-pdf/app",
    name: "Rotate PDF",
    shortName: "Rotate PDF",
    tagline: "Fix upside-down or sideways PDF pages by 90°, 180°, or 270° locally.",
    categoryId: "pdf-tools",
    category: "PDF Tools",
    batch: "A",
    status: "live",
    statusLabel: "Available Now · Browser-Local",
    runtime: "browser_local",
    description:
      "Rotate all pages or specific page selections in scanned PDFs cleanly without re-uploading.",
    capabilities: [
      "Rotate 90° left, 90° right, or 180°",
      "Apply to all pages or selected pages",
      "Preserves original text & vector crispness",
      "Instant local download",
    ],
    acceptedFormats: ["PDF"],
    minimumTier: "free",
    plannedCreditCost: 0,
    iconKey: "rotate",
    featured: false,
    indexable: true,
    order: 9,
  },
  {
    id: "organize-pdf",
    slug: "organize-pdf",
    route: "/ai-tools/organize-pdf",
    appRoute: "/ai-tools/organize-pdf/app",
    name: "Organize PDF",
    shortName: "Organize PDF",
    tagline: "Reorder, duplicate, or remove pages inside any PDF document.",
    categoryId: "pdf-tools",
    category: "PDF Tools",
    batch: "A",
    status: "live",
    statusLabel: "Available Now · Browser-Local",
    runtime: "browser_local",
    description:
      "Rearrange page sequence, remove blank/unwanted pages, or duplicate key sheets before exporting a clean PDF.",
    capabilities: [
      "Visual page slot reordering",
      "Delete or duplicate individual pages",
      "Per-page rotation adjustments",
      "Zero server upload",
    ],
    acceptedFormats: ["PDF"],
    minimumTier: "free",
    plannedCreditCost: 0,
    iconKey: "grid",
    featured: false,
    indexable: true,
    order: 10,
  },
  {
    id: "protect-pdf",
    slug: "protect-pdf",
    route: "/ai-tools/protect-pdf",
    appRoute: "/ai-tools/protect-pdf/app",
    name: "Protect PDF",
    shortName: "Protect PDF",
    tagline: "Encrypt PDF documents with strong AES-256 password protection.",
    categoryId: "pdf-tools",
    category: "PDF Tools",
    batch: "B",
    status: "coming_soon",
    statusLabel: "Coming Soon · Batch B",
    runtime: "browser_local",
    description:
      "Standards-compliant AES-256 PDF encryption (deferred from Batch A until audited cryptographic WASM module is integrated).",
    capabilities: ["AES-256 password encryption", "Print/copy permission flags"],
    acceptedFormats: ["PDF"],
    minimumTier: "free",
    plannedCreditCost: 0,
    iconKey: "lock",
    featured: false,
    indexable: false,
    order: 11,
  },
  {
    id: "unlock-pdf",
    slug: "unlock-pdf",
    route: "/ai-tools/unlock-pdf",
    appRoute: "/ai-tools/unlock-pdf/app",
    name: "Unlock PDF",
    shortName: "Unlock PDF",
    tagline: "Remove password restriction from PDFs using authorized passwords only.",
    categoryId: "pdf-tools",
    category: "PDF Tools",
    batch: "B",
    status: "coming_soon",
    statusLabel: "Coming Soon · Batch B",
    runtime: "browser_local",
    description:
      "Authorized decryption for user-supplied passwords (never attempts brute-force bypassing).",
    capabilities: ["Authorized password removal only"],
    acceptedFormats: ["PDF"],
    minimumTier: "free",
    plannedCreditCost: 0,
    iconKey: "unlock",
    featured: false,
    indexable: false,
    order: 12,
  },

  // ================= PDF CONVERSION (5) =================
  {
    id: "pdf-to-word",
    slug: "pdf-to-word",
    route: "/ai-tools/pdf-to-word",
    appRoute: "/ai-tools/pdf-to-word/app",
    name: "PDF to Word",
    shortName: "PDF to Word",
    tagline: "Convert PDF documents into editable DOCX files preserving layout.",
    categoryId: "pdf-conversion",
    category: "PDF Conversion",
    batch: "D",
    status: "coming_soon",
    statusLabel: "Coming Soon · Batch D",
    runtime: "server_worker_planned",
    description: "Layout-preserving document reconstruction planned for Batch D.",
    capabilities: ["Paragraph & table extraction", "DOCX generation"],
    acceptedFormats: ["PDF"],
    minimumTier: "professional",
    plannedCreditCost: 2,
    iconKey: "file-text",
    featured: false,
    indexable: false,
    order: 13,
  },
  {
    id: "pdf-to-excel",
    slug: "pdf-to-excel",
    route: "/ai-tools/pdf-to-excel",
    appRoute: "/ai-tools/pdf-to-excel/app",
    name: "PDF to Excel",
    shortName: "PDF to Excel",
    tagline: "Extract structured tables from invoices and statements into spreadsheets.",
    categoryId: "pdf-conversion",
    category: "PDF Conversion",
    batch: "D",
    status: "coming_soon",
    statusLabel: "Coming Soon · Batch D",
    runtime: "server_worker_planned",
    description: "Table structure extraction planned for Batch D.",
    capabilities: ["Multi-page table detection", "XLSX export"],
    acceptedFormats: ["PDF"],
    minimumTier: "professional",
    plannedCreditCost: 2,
    iconKey: "table",
    featured: false,
    indexable: false,
    order: 14,
  },
  {
    id: "pdf-to-image",
    slug: "pdf-to-image",
    route: "/ai-tools/pdf-to-image",
    appRoute: "/ai-tools/pdf-to-image/app",
    name: "PDF to Image",
    shortName: "PDF to Image",
    tagline: "Render PDF pages as crisp PNG or JPG images in your browser.",
    categoryId: "pdf-conversion",
    category: "PDF Conversion",
    batch: "B",
    status: "coming_soon",
    statusLabel: "Coming Soon · Batch B",
    runtime: "browser_local",
    description: "Canvas PDF rasterization scheduled for Batch B.",
    capabilities: ["PNG & JPG export", "Custom DPI scale"],
    acceptedFormats: ["PDF"],
    minimumTier: "free",
    plannedCreditCost: 0,
    iconKey: "image",
    featured: false,
    indexable: false,
    order: 15,
  },
  {
    id: "word-to-pdf",
    slug: "word-to-pdf",
    route: "/ai-tools/word-to-pdf",
    appRoute: "/ai-tools/word-to-pdf/app",
    name: "Word to PDF",
    shortName: "Word to PDF",
    tagline: "Convert DOCX documents into print-ready PDF files.",
    categoryId: "pdf-conversion",
    category: "PDF Conversion",
    batch: "D",
    status: "coming_soon",
    statusLabel: "Coming Soon · Batch D",
    runtime: "server_worker_planned",
    description: "Fidelity DOCX-to-PDF rendering planned for Batch D.",
    capabilities: ["Font-consistent PDF export"],
    acceptedFormats: ["DOCX"],
    minimumTier: "free",
    plannedCreditCost: 1,
    iconKey: "file-text",
    featured: false,
    indexable: false,
    order: 16,
  },
  {
    id: "image-to-pdf",
    slug: "image-to-pdf",
    route: "/ai-tools/image-to-pdf",
    appRoute: "/ai-tools/image-to-pdf/app",
    name: "Image to PDF",
    shortName: "Image to PDF",
    tagline: "Turn JPG, PNG, and WebP photos or receipts into a formatted PDF.",
    categoryId: "pdf-conversion",
    category: "PDF Conversion",
    batch: "A",
    status: "live",
    statusLabel: "Available Now · Browser-Local",
    runtime: "browser_local",
    description:
      "Combine product photos, ID scans, or paper bills into an A4, Letter, or fit-to-image PDF directly on your device.",
    capabilities: [
      "Supports JPG, PNG & WebP inputs",
      "A4, US Letter, or Auto-Fit page sizing",
      "Reorder images before exporting",
      "100% browser-local processing",
    ],
    acceptedFormats: ["PNG", "JPG", "JPEG", "WebP"],
    minimumTier: "free",
    plannedCreditCost: 0,
    iconKey: "image",
    featured: true,
    indexable: true,
    order: 17,
  },

  // ================= DOCUMENT INTELLIGENCE (5) =================
  {
    id: "ai-pdf-chat",
    slug: "ai-pdf-chat",
    route: "/ai-tools/ai-pdf-chat",
    appRoute: "/ai-tools/ai-pdf-chat/app",
    name: "AI PDF Chat",
    shortName: "AI PDF Chat",
    tagline: "Ask grounded questions across contracts and manuals with citations.",
    categoryId: "document-intelligence",
    category: "Document Intelligence",
    batch: "D",
    status: "coming_soon",
    statusLabel: "Coming Soon · Batch D",
    runtime: "server_worker_planned",
    description: "Private citation-grounded document Q&A planned for Batch D.",
    capabilities: ["Page-cited answers", "Consent-gated session isolation"],
    acceptedFormats: ["PDF"],
    minimumTier: "professional",
    plannedCreditCost: 3,
    iconKey: "file-text",
    featured: false,
    indexable: false,
    order: 18,
  },
  {
    id: "ai-pdf-summarizer",
    slug: "ai-pdf-summarizer",
    route: "/ai-tools/ai-pdf-summarizer",
    appRoute: "/ai-tools/ai-pdf-summarizer/app",
    name: "AI PDF Summarizer",
    shortName: "PDF Summarizer",
    tagline: "Extract executive summaries, key dates, and action items from PDFs.",
    categoryId: "document-intelligence",
    category: "Document Intelligence",
    batch: "D",
    status: "coming_soon",
    statusLabel: "Coming Soon · Batch D",
    runtime: "server_worker_planned",
    description: "Structured document summarization planned for Batch D.",
    capabilities: ["Key clause extraction", "Plain-language overview"],
    acceptedFormats: ["PDF"],
    minimumTier: "professional",
    plannedCreditCost: 2,
    iconKey: "file-text",
    featured: false,
    indexable: false,
    order: 19,
  },
  {
    id: "document-ocr",
    slug: "document-ocr",
    route: "/ai-tools/document-ocr",
    appRoute: "/ai-tools/document-ocr/app",
    name: "Document OCR",
    shortName: "Document OCR",
    tagline: "Extract searchable English and Tamil text from scanned bills and PDFs.",
    categoryId: "document-intelligence",
    category: "Document Intelligence",
    batch: "C",
    status: "coming_soon",
    statusLabel: "Coming Soon · Batch C",
    runtime: "browser_hybrid",
    description: "Multilingual OCR engine undergoing accuracy & license audit for Batch C.",
    capabilities: ["Searchable text extraction", "Invoice & receipt scanning"],
    acceptedFormats: ["PDF", "PNG", "JPG"],
    minimumTier: "free",
    plannedCreditCost: 1,
    iconKey: "scan",
    featured: false,
    indexable: false,
    order: 20,
  },
  {
    id: "document-translator",
    slug: "document-translator",
    route: "/ai-tools/document-translator",
    appRoute: "/ai-tools/document-translator/app",
    name: "Document Translator",
    shortName: "Translator",
    tagline: "Translate business documents across English, Tamil, and regional languages.",
    categoryId: "document-intelligence",
    category: "Document Intelligence",
    batch: "D",
    status: "coming_soon",
    statusLabel: "Coming Soon · Batch D",
    runtime: "server_worker_planned",
    description: "Business-terminology document translation planned for Batch D.",
    capabilities: ["English ↔ Tamil translation", "Glossary preservation"],
    acceptedFormats: ["PDF", "DOCX", "TXT"],
    minimumTier: "professional",
    plannedCreditCost: 2,
    iconKey: "languages",
    featured: false,
    indexable: false,
    order: 21,
  },
  {
    id: "smart-pdf-redactor",
    slug: "smart-pdf-redactor",
    route: "/ai-tools/smart-pdf-redactor",
    appRoute: "/ai-tools/smart-pdf-redactor/app",
    name: "Smart PDF Redactor",
    shortName: "PDF Redactor",
    tagline: "Permanently strip sensitive text and IDs from PDF content streams.",
    categoryId: "document-intelligence",
    category: "Document Intelligence",
    batch: "D",
    status: "coming_soon",
    statusLabel: "Coming Soon · Batch D",
    runtime: "server_worker_planned",
    description:
      "True content-stream sanitization (never superficial black boxes) planned for Batch D.",
    capabilities: ["Permanent glyph & metadata removal", "PII pattern review"],
    acceptedFormats: ["PDF"],
    minimumTier: "business",
    plannedCreditCost: 2,
    iconKey: "lock",
    featured: false,
    indexable: false,
    order: 22,
  },

  // ================= IMAGE INTELLIGENCE (5) =================
  {
    id: "ai-background-eraser",
    slug: "ai-background-eraser",
    route: "/ai-tools/ai-background-eraser",
    appRoute: "/ai-tools/ai-background-eraser/app",
    name: "AI Background Eraser",
    shortName: "BG Eraser",
    tagline: "Cleanly isolate products and portraits onto transparent backgrounds.",
    categoryId: "image-intelligence",
    category: "Image Intelligence",
    batch: "C",
    status: "coming_soon",
    statusLabel: "Coming Soon · Batch C",
    runtime: "browser_hybrid",
    description: "Segmentation model undergoing commercial license & ONNX verification for Batch C.",
    capabilities: ["Transparent PNG cutout", "Edge refinement"],
    acceptedFormats: ["PNG", "JPG", "WebP"],
    minimumTier: "free",
    plannedCreditCost: 1,
    iconKey: "image",
    featured: false,
    indexable: false,
    order: 23,
  },
  {
    id: "ai-object-eraser",
    slug: "ai-object-eraser",
    route: "/ai-tools/ai-object-eraser",
    appRoute: "/ai-tools/ai-object-eraser/app",
    name: "AI Object Eraser",
    shortName: "Object Eraser",
    tagline: "Remove unwanted clutter or tags from product photos cleanly.",
    categoryId: "image-intelligence",
    category: "Image Intelligence",
    batch: "D",
    status: "coming_soon",
    statusLabel: "Coming Soon · Batch D",
    runtime: "server_worker_planned",
    description: "Inpainting cleanup worker planned for Batch D.",
    capabilities: ["Brush mask removal"],
    acceptedFormats: ["PNG", "JPG", "WebP"],
    minimumTier: "professional",
    plannedCreditCost: 2,
    iconKey: "image",
    featured: false,
    indexable: false,
    order: 24,
  },
  {
    id: "ai-image-enhancer",
    slug: "ai-image-enhancer",
    route: "/ai-tools/ai-image-enhancer",
    appRoute: "/ai-tools/ai-image-enhancer/app",
    name: "AI Image Enhancer",
    shortName: "Image Enhancer",
    tagline: "Sharpen low-resolution catalog photos and improve lighting clarity.",
    categoryId: "image-intelligence",
    category: "Image Intelligence",
    batch: "D",
    status: "coming_soon",
    statusLabel: "Coming Soon · Batch D",
    runtime: "server_worker_planned",
    description: "Super-resolution & noise cleanup planned for Batch D.",
    capabilities: ["2x–4x upscaling", "Low-light noise cleanup"],
    acceptedFormats: ["PNG", "JPG", "WebP"],
    minimumTier: "professional",
    plannedCreditCost: 2,
    iconKey: "image",
    featured: false,
    indexable: false,
    order: 25,
  },
  {
    id: "ai-product-studio",
    slug: "ai-product-studio",
    route: "/ai-tools/ai-product-studio",
    appRoute: "/ai-tools/ai-product-studio/app",
    name: "AI Product Studio",
    shortName: "Product Studio",
    tagline: "Place shop products onto clean studio backdrops for e-commerce.",
    categoryId: "image-intelligence",
    category: "Image Intelligence",
    batch: "D",
    status: "coming_soon",
    statusLabel: "Coming Soon · Batch D",
    runtime: "server_worker_planned",
    description: "Studio lighting & shadow compositing planned for Batch D.",
    capabilities: ["E-commerce backdrop presets", "Catalog batch sizing"],
    acceptedFormats: ["PNG", "JPG", "WebP"],
    minimumTier: "professional",
    plannedCreditCost: 3,
    iconKey: "image",
    featured: false,
    indexable: false,
    order: 26,
  },
  {
    id: "ai-document-cleaner",
    slug: "ai-document-cleaner",
    route: "/ai-tools/ai-document-cleaner",
    appRoute: "/ai-tools/ai-document-cleaner/app",
    name: "AI Document Cleaner",
    shortName: "Document Cleaner",
    tagline: "Remove shadows, folds, and dark backgrounds from phone-scanned bills.",
    categoryId: "image-intelligence",
    category: "Image Intelligence",
    batch: "D",
    status: "coming_soon",
    statusLabel: "Coming Soon · Batch D",
    runtime: "browser_hybrid",
    description: "Adaptive illumination normalization planned for Batch D.",
    capabilities: ["Shadow removal", "High-contrast scan cleanup"],
    acceptedFormats: ["PNG", "JPG", "WebP"],
    minimumTier: "free",
    plannedCreditCost: 1,
    iconKey: "scan",
    featured: false,
    indexable: false,
    order: 27,
  },

  // ================= IMAGE UTILITIES (5) =================
  {
    id: "image-converter",
    slug: "image-converter",
    route: "/ai-tools/image-converter",
    appRoute: "/ai-tools/image-converter/app",
    name: "Image Converter",
    shortName: "Image Converter",
    tagline: "Convert images cleanly between PNG, JPEG, and WebP formats.",
    categoryId: "image-utilities",
    category: "Image Utilities",
    batch: "A",
    status: "live",
    statusLabel: "Available Now · Browser-Local",
    runtime: "browser_local",
    description:
      "Batch-convert product photos, logos, and assets across PNG, JPEG, and WebP locally with quality control and ZIP download.",
    capabilities: [
      "PNG, JPEG & WebP conversion",
      "Batch export as ZIP archive",
      "Background fill when converting PNG -> JPEG",
      "100% browser-local execution",
    ],
    acceptedFormats: ["PNG", "JPG", "JPEG", "WebP", "GIF", "BMP"],
    minimumTier: "free",
    plannedCreditCost: 0,
    iconKey: "image",
    featured: true,
    indexable: true,
    order: 28,
  },
  {
    id: "image-compressor",
    slug: "image-compressor",
    route: "/ai-tools/image-compressor",
    appRoute: "/ai-tools/image-compressor/app",
    name: "Image Compressor",
    shortName: "Image Compressor",
    tagline: "Shrink image file sizes for WhatsApp, websites, and marketplaces.",
    categoryId: "image-utilities",
    category: "Image Utilities",
    batch: "A",
    status: "live",
    statusLabel: "Available Now · Browser-Local",
    runtime: "browser_local",
    description:
      "Reduce photo file sizes while seeing exact before-and-after KB savings directly in your browser.",
    capabilities: [
      "Adjustable compression quality slider",
      "Exact before/after size savings readout",
      "Batch ZIP export",
      "Zero server upload",
    ],
    acceptedFormats: ["PNG", "JPG", "JPEG", "WebP"],
    minimumTier: "free",
    plannedCreditCost: 0,
    iconKey: "compress",
    featured: true,
    indexable: true,
    order: 29,
  },
  {
    id: "image-resizer",
    slug: "image-resizer",
    route: "/ai-tools/image-resizer",
    appRoute: "/ai-tools/image-resizer/app",
    name: "Image Resizer",
    shortName: "Image Resizer",
    tagline: "Resize images by exact pixels, percentage, or social/store presets.",
    categoryId: "image-utilities",
    category: "Image Utilities",
    batch: "A",
    status: "live",
    statusLabel: "Available Now · Browser-Local",
    runtime: "browser_local",
    description:
      "Scale product shots and banners to exact pixel dimensions with optional aspect-ratio lock.",
    capabilities: [
      "Custom width & height with aspect lock",
      "Quick marketplace & social presets",
      "Decompression-bomb dimension guard",
      "Local download in seconds",
    ],
    acceptedFormats: ["PNG", "JPG", "JPEG", "WebP"],
    minimumTier: "free",
    plannedCreditCost: 0,
    iconKey: "maximize",
    featured: false,
    indexable: true,
    order: 30,
  },
  {
    id: "image-cropper",
    slug: "image-cropper",
    route: "/ai-tools/image-cropper",
    appRoute: "/ai-tools/image-cropper/app",
    name: "Image Cropper",
    shortName: "Image Cropper",
    tagline: "Crop photos cleanly to 1:1, 4:3, 16:9, or custom frame regions.",
    categoryId: "image-utilities",
    category: "Image Utilities",
    batch: "A",
    status: "live",
    statusLabel: "Available Now · Browser-Local",
    runtime: "browser_local",
    description:
      "Trim edges or frame product shots using exact aspect ratios or custom crop margins with live preview.",
    capabilities: [
      "1:1 Square, 4:3, 16:9 & Freeform ratios",
      "Live interactive preview",
      "Exact output dimensions readout",
      "Browser-local export",
    ],
    acceptedFormats: ["PNG", "JPG", "JPEG", "WebP"],
    minimumTier: "free",
    plannedCreditCost: 0,
    iconKey: "crop",
    featured: false,
    indexable: true,
    order: 31,
  },
  {
    id: "image-watermark",
    slug: "image-watermark",
    route: "/ai-tools/image-watermark",
    appRoute: "/ai-tools/image-watermark/app",
    name: "Image Watermark",
    shortName: "Image Watermark",
    tagline: "Protect catalog and portfolio photos with custom text watermarks.",
    categoryId: "image-utilities",
    category: "Image Utilities",
    batch: "A",
    status: "live",
    statusLabel: "Available Now · Browser-Local",
    runtime: "browser_local",
    description:
      "Stamp your shop name or copyright text onto images with adjustable opacity, size, angle, and corner or tiled placement.",
    capabilities: [
      "Custom watermark text & color",
      "Corner, center, or diagonal tiled layout",
      "Opacity & font size controls",
      "Batch-ready local export",
    ],
    acceptedFormats: ["PNG", "JPG", "JPEG", "WebP"],
    minimumTier: "free",
    plannedCreditCost: 0,
    iconKey: "stamp",
    featured: false,
    indexable: true,
    order: 32,
  },

  // ================= FILE CONVERSION (4) =================
  {
    id: "csv-to-excel",
    slug: "csv-to-excel",
    route: "/ai-tools/csv-to-excel",
    appRoute: "/ai-tools/csv-to-excel/app",
    name: "CSV to Excel",
    shortName: "CSV to Excel",
    tagline: "Convert UTF-8 CSV exports into clean formatted Excel (.xlsx) sheets.",
    categoryId: "file-conversion",
    category: "File Conversion",
    batch: "B",
    status: "coming_soon",
    statusLabel: "Coming Soon · Batch B",
    runtime: "browser_local",
    description: "Formula-safe spreadsheet export scheduled for Batch B.",
    capabilities: ["CSV injection neutralization", "Auto column widths"],
    acceptedFormats: ["CSV"],
    minimumTier: "free",
    plannedCreditCost: 0,
    iconKey: "table",
    featured: false,
    indexable: false,
    order: 33,
  },
  {
    id: "excel-to-csv",
    slug: "excel-to-csv",
    route: "/ai-tools/excel-to-csv",
    appRoute: "/ai-tools/excel-to-csv/app",
    name: "Excel to CSV",
    shortName: "Excel to CSV",
    tagline: "Export workbook sheets cleanly to UTF-8 CSV files.",
    categoryId: "file-conversion",
    category: "File Conversion",
    batch: "B",
    status: "coming_soon",
    statusLabel: "Coming Soon · Batch B",
    runtime: "browser_local",
    description: "Multi-sheet Excel parser scheduled for Batch B.",
    capabilities: ["Sheet selector", "UTF-8 CSV export"],
    acceptedFormats: ["XLSX", "XLS"],
    minimumTier: "free",
    plannedCreditCost: 0,
    iconKey: "table",
    featured: false,
    indexable: false,
    order: 34,
  },
  {
    id: "json-to-csv",
    slug: "json-to-csv",
    route: "/ai-tools/json-to-csv",
    appRoute: "/ai-tools/json-to-csv/app",
    name: "JSON to CSV",
    shortName: "JSON to CSV",
    tagline: "Flatten structured JSON arrays into clean spreadsheet tables.",
    categoryId: "file-conversion",
    category: "File Conversion",
    batch: "B",
    status: "coming_soon",
    statusLabel: "Coming Soon · Batch B",
    runtime: "browser_local",
    description: "Nested JSON flattener scheduled for Batch B.",
    capabilities: ["Nested key flattening", "Formula-safe escaping"],
    acceptedFormats: ["JSON"],
    minimumTier: "free",
    plannedCreditCost: 0,
    iconKey: "table",
    featured: false,
    indexable: false,
    order: 35,
  },
  {
    id: "xml-to-json",
    slug: "xml-to-json",
    route: "/ai-tools/xml-to-json",
    appRoute: "/ai-tools/xml-to-json/app",
    name: "XML to JSON",
    shortName: "XML to JSON",
    tagline: "Parse GST/Tally XML feeds safely into structured JSON.",
    categoryId: "file-conversion",
    category: "File Conversion",
    batch: "B",
    status: "coming_soon",
    statusLabel: "Coming Soon · Batch B",
    runtime: "browser_local",
    description: "XXE-safe XML parser scheduled for Batch B.",
    capabilities: ["Entity-expansion safe parsing", "Pretty JSON output"],
    acceptedFormats: ["XML"],
    minimumTier: "free",
    plannedCreditCost: 0,
    iconKey: "table",
    featured: false,
    indexable: false,
    order: 36,
  },
];

const UTILITY_CAT_SET = new Set<ToolCategoryId>(UTILITY_CATEGORY_IDS);
const VERIFIED_LIVE_UTILITY_SLUGS = new Set<string>([
  "merge-pdf",
  "split-pdf",
  "rotate-pdf",
  "organize-pdf",
  "image-to-pdf",
  "image-converter",
  "image-compressor",
  "image-resizer",
  "image-cropper",
  "image-watermark",
  "pdf-editor",
  "compress-pdf",
  "protect-pdf",
  "unlock-pdf",
  "pdf-to-word",
  "pdf-to-excel",
  "pdf-to-image",
  "word-to-pdf",
  "csv-to-excel",
  "excel-to-csv",
  "json-to-csv",
  "xml-to-json",
]);

function resolveAIDomain(tool: AIToolDefinition): AIDomainId {
  if (tool.slug === "ai-product-studio") return "creative-ai";
  if (tool.categoryId === "business-intelligence") return "business-intelligence";
  if (tool.categoryId === "document-intelligence") return "document-ai";
  return "image-intelligence";
}

export const AI_TOOLS_REGISTRY: AIToolDefinition[] = RAW_TOOLS_REGISTRY.map(
  (tool) => {
    const isUtil = UTILITY_CAT_SET.has(tool.categoryId);
    if (isUtil) {
      const isLiveUtil = VERIFIED_LIVE_UTILITY_SLUGS.has(tool.slug);
      return {
        ...tool,
        surface: "utility",
        status: isLiveUtil ? "live" : tool.status,
        statusLabel: isLiveUtil ? "Available Now" : tool.statusLabel,
        runtime: "browser_local",
        indexable: isLiveUtil,
        route: `/tools/${tool.slug}`,
        appRoute: `/tools/${tool.slug}`,
      };
    }
    return {
      ...tool,
      surface: "ai_platform",
      aiDomain: resolveAIDomain(tool),
    };
  }
);

export function isUtilityTool(tool: AIToolDefinition): boolean {
  return tool.surface === "utility";
}

export function getAllAITools(): AIToolDefinition[] {
  return [...AI_TOOLS_REGISTRY].sort((a, b) => a.order - b.order);
}

export function getUtilityTools(): AIToolDefinition[] {
  const list = getAllAITools().filter((tool) => tool.surface === "utility");
  return list.sort((a, b) => {
    const aLive = a.status !== "coming_soon" ? 0 : 1;
    const bLive = b.status !== "coming_soon" ? 0 : 1;
    if (aLive !== bLive) return aLive - bLive;
    return a.order - b.order;
  });
}

export function getAIPlatformTools(): AIToolDefinition[] {
  return getAllAITools().filter((tool) => tool.surface === "ai_platform");
}

export function getFeaturedAITools(): AIToolDefinition[] {
  return getAllAITools().filter((tool) => tool.featured);
}

export function getAIToolBySlug(slug: string): AIToolDefinition | undefined {
  return AI_TOOLS_REGISTRY.find((tool) => tool.slug === slug);
}

export function getToolsByCategory(categoryId: ToolCategoryId): AIToolDefinition[] {
  return getAllAITools().filter((tool) => tool.categoryId === categoryId);
}

export function getIndexableToolRoutes(): AIToolDefinition[] {
  return getAllAITools().filter((tool) => tool.indexable && tool.status !== "coming_soon");
}

export function getBatchStatusSummary() {
  const all = getAllAITools();
  return {
    totalTools: all.length,
    liveCount: all.filter((t) => t.status === "live").length,
    interactivePreviewCount: all.filter((t) => t.status === "interactive_preview").length,
    comingSoonCount: all.filter((t) => t.status === "coming_soon").length,
  };
}
