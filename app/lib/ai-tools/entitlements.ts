export type CommercialTierId = "free" | "professional" | "business" | "credits";

export type BillingActivationState = "preview_disabled";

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
  action: "deterministic_preview" | "ai_diagnostic_run" | "export_report";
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
    name: "Starter Preview",
    badge: "Preview Active",
    tagline: "Essential session-local financial modeling and capped future AI trials.",
    billingModel: "free_tier",
    plannedPriceLabel: "₹0",
    plannedCadence: "Free preview access",
    quotaSummary: "Unlimited deterministic calculators • Capped monthly AI runs on launch",
    features: [
      "Session-local Profit Intelligence financial engine",
      "Business Doctor interactive preview workspace",
      "Up to 5 monthly AI diagnostic runs (planned post-launch)",
      "Zero data retention in browser preview mode",
    ],
    intendedFor: "Solo founders and small shops exploring operational clarity.",
  },
  {
    id: "professional",
    name: "Professional",
    badge: "Planned Tier",
    tagline: "Full diagnostic intelligence and scenario modeling for growing SMBs.",
    billingModel: "monthly_subscription",
    plannedPriceLabel: "Pricing TBA",
    plannedCadence: "Per workspace / month",
    highlighted: true,
    quotaSummary: "Expanded AI runs • Multi-scenario tracking • Structured reports",
    features: [
      "Full Business Doctor AI diagnostic synthesis (upon engine launch)",
      "Profit Intelligence ML elasticity & margin scenarios",
      "Saved workspace snapshots with encrypted server storage",
      "Executive PDF / boardroom brief exports",
    ],
    intendedFor: "Retailers, cafes, D2C brands, and growing service firms.",
  },
  {
    id: "business",
    name: "Business",
    badge: "Planned Tier",
    tagline: "Multi-branch intelligence, team roles, and continuous anomaly monitoring.",
    billingModel: "monthly_subscription",
    plannedPriceLabel: "Pricing TBA",
    plannedCadence: "Multi-seat organization",
    quotaSummary: "Multi-SKU & multi-branch • Role-based access • Priority engine SLA",
    features: [
      "Multi-branch P&L and SKU portfolio comparisons",
      "Team seats with server-enforced access control",
      "Scheduled expense anomaly & margin drift alerts",
      "Dedicated WISDO AI engine throughput allocation",
    ],
    intendedFor: "Multi-outlet businesses, wholesalers, and mid-sized operators.",
  },
  {
    id: "credits",
    name: "Credit-Based Usage",
    badge: "Future Option",
    tagline: "Flexible on-demand diagnostic credits without a fixed monthly plan.",
    billingModel: "pay_as_you_go",
    plannedPriceLabel: "Pay-Per-Run",
    plannedCadence: "Prepaid credit packs",
    quotaSummary: "Metered per AI diagnostic or multi-SKU forecast run",
    features: [
      "Purchase diagnostic credit packs only when needed",
      "Ideal for quarterly reviews or seasonal pricing audits",
      "Server-verified usage ledger with transparent unit cost",
      "Combinable with Starter or Professional workspaces",
    ],
    intendedFor: "Consultants, seasonal merchants, and periodic financial audits.",
  },
];

export function getCommercialPlatformState() {
  return {
    billingActivation: "preview_disabled" as BillingActivationState,
    paymentsActive: false as const,
    enforcementMode: "server_verification_pending" as const,
    previewAccessNote:
      "All commercial subscriptions and payment gateways are currently inactive during platform preview. Future tier enforcement will run exclusively on authenticated server endpoints.",
  };
}
