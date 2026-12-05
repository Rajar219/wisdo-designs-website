export type CommercialTierId = "free" | "professional" | "business" | "credits";

export type BillingActivationState = "preview_disabled";

export interface PlanEntitlementLimits {
  maxFileSizeMb: number;
  maxBatchFiles: number;
  monthlyAiCredits: number;
  adFree: boolean;
  advancedToolsAccess: boolean;
  monthlyUsageAllowanceLabel: string;
}

export interface CommercialTierDefinition {
  id: CommercialTierId;
  name: string;
  badge: string;
  tagline: string;
  billingModel: "free_tier" | "monthly_subscription" | "pay_as_you_go";
  plannedPriceLabel: string;
  plannedCadence: string;
  highlighted?: boolean;
  quotaSummary: string;
  limits: PlanEntitlementLimits;
  features: string[];
  intendedFor: string;
}

/**
 * Server-side commercial entitlement contract.
 * Preview builds do NOT enforce subscriptions in browser storage;
 * live checks will execute strictly on authenticated server routes.
 */
export interface EntitlementSubject {
  userId: string;
  organizationId: string;
  activeTier: CommercialTierId;
  creditBalance: number;
}

export interface EntitlementVerificationContext {
  toolId: string;
  action: "deterministic_preview" | "ai_diagnostic_run" | "export_report" | "batch_utility";
  requestedAtIso: string;
}

export interface EntitlementDecision {
  allowed: boolean;
  tier: CommercialTierId;
  reason: string;
  remainingQuota: number | null;
  requiresServerVerification: true;
}

export interface UsageLedgerEntry {
  ledgerId: string;
  organizationId: string;
  toolId: string;
  engineId: string;
  creditsConsumed: number;
  billingMode: "quota" | "credits" | "preview_unmetered";
  createdAtIso: string;
}

export interface PaymentVerificationContract {
  provider: "pending_selection";
  webhookSignatureHeader: string;
  serverVerifiedOnly: true;
  paymentsActive: false;
}

export interface EntitlementVerifier {
  verifyAccess(
    subject: EntitlementSubject | null,
    context: EntitlementVerificationContext
  ): Promise<EntitlementDecision>;
}

export const COMMERCIAL_TIERS: CommercialTierDefinition[] = [
  {
    id: "free",
    name: "Free",
    badge: "Public Preview",
    tagline: "Browser-local PDF & image utilities plus limited AI intelligence previews.",
    billingModel: "free_tier",
    plannedPriceLabel: "₹0",
    plannedCadence: "Free public access",
    quotaSummary: "Up to 25 MB/file · 5 files/batch · Ad-supported (when ads activate)",
    limits: {
      maxFileSizeMb: 25,
      maxBatchFiles: 5,
      monthlyAiCredits: 5,
      adFree: false,
      advancedToolsAccess: false,
      monthlyUsageAllowanceLabel: "Unlimited browser-local Batch A utilities · 5 monthly AI runs (planned)",
    },
    features: [
      "All Batch A PDF & image utilities in-browser",
      "Business Doctor & Profit Intelligence previews",
      "Up to 25 MB per file and 5 files per batch",
      "Zero server retention of uploaded documents",
    ],
    intendedFor: "Solo founders, students, and small shops handling daily files.",
  },
  {
    id: "professional",
    name: "Pro",
    badge: "Planned Tier",
    tagline: "Ad-free workspace, larger batches, and full AI intelligence credits.",
    billingModel: "monthly_subscription",
    plannedPriceLabel: "Pricing TBA",
    plannedCadence: "Per workspace / month",
    highlighted: true,
    quotaSummary: "Up to 100 MB/file · 25 files/batch · Ad-free · AI credits",
    limits: {
      maxFileSizeMb: 100,
      maxBatchFiles: 25,
      monthlyAiCredits: 100,
      adFree: true,
      advancedToolsAccess: true,
      monthlyUsageAllowanceLabel: "100 monthly AI credits · Higher batch limits (planned)",
    },
    features: [
      "Completely advertisement-free workspace",
      "Up to 100 MB per file and 25-file batch runs",
      "100 monthly AI intelligence & OCR credits (planned)",
      "Saved business workspace snapshots (encrypted)",
    ],
    intendedFor: "Retailers, salons, restaurants, and growing service firms.",
  },
  {
    id: "business",
    name: "Business",
    badge: "Planned Tier",
    tagline: "Multi-seat organization, priority AI workers, and team controls.",
    billingModel: "monthly_subscription",
    plannedPriceLabel: "Pricing TBA",
    plannedCadence: "Multi-seat organization",
    quotaSummary: "Up to 250 MB/file · 50 files/batch · Ad-free · Team roles",
    limits: {
      maxFileSizeMb: 250,
      maxBatchFiles: 50,
      monthlyAiCredits: 500,
      adFree: true,
      advancedToolsAccess: true,
      monthlyUsageAllowanceLabel: "500 monthly AI credits · Priority worker queue (planned)",
    },
    features: [
      "Advertisement-free multi-seat organization workspace",
      "Up to 250 MB per file & 50-file batch processing",
      "Multi-branch P&L and inventory intelligence (Batch E)",
      "Priority worker queue & audit logs",
    ],
    intendedFor: "Wholesalers, multi-outlet brands, and mid-sized enterprises.",
  },
  {
    id: "credits",
    name: "Pay-Per-Use Credits",
    badge: "Future Option",
    tagline: "On-demand AI processing credits without a recurring subscription.",
    billingModel: "pay_as_you_go",
    plannedPriceLabel: "Pay-Per-Run",
    plannedCadence: "Prepaid credit packs",
    quotaSummary: "Metered per AI OCR, background removal, or forecast run",
    limits: {
      maxFileSizeMb: 100,
      maxBatchFiles: 20,
      monthlyAiCredits: 0,
      adFree: false,
      advancedToolsAccess: true,
      monthlyUsageAllowanceLabel: "Consumes prepaid server-verified credits per AI run",
    },
    features: [
      "Purchase AI credit packs only when needed",
      "Server-verified usage ledger with transparent unit cost",
      "Combinable with Free or Pro plans",
      "Ideal for seasonal inventory or tax-season reviews",
    ],
    intendedFor: "Seasonal merchants, consultants, and periodic audits.",
  },
];

export function getPlanLimits(tier: CommercialTierId): PlanEntitlementLimits {
  const found = COMMERCIAL_TIERS.find((t) => t.id === tier);
  return found ? found.limits : COMMERCIAL_TIERS[0].limits;
}

export function getCommercialPlatformState() {
  return {
    billingActivation: "preview_disabled" as BillingActivationState,
    paymentsActive: false as const,
    enforcementMode: "server_verification_pending" as const,
    previewAccessNote:
      "Subscriptions, credit purchases, and payment gateways are currently inactive during platform preview. Future tier enforcement will execute exclusively on authenticated server endpoints.",
  };
}
