import { getPlanLimits, type CommercialTierId } from "../entitlements";

export type PlatformUserRole =
  | "anonymous_free"
  | "registered_free"
  | "pro_subscriber"
  | "business_subscriber"
  | "admin";

export interface AuthenticatedSessionContext {
  sessionId: string;
  userId: string | null;
  organizationId: string | null;
  role: PlatformUserRole;
  tier: CommercialTierId;
  emailVerified: boolean;
  issuedAtIso: string;
  expiresAtIso: string;
}

export interface ToolAuthorizationResult {
  allowed: boolean;
  reason: string;
  effectiveLimits: ReturnType<typeof getPlanLimits>;
  showAdvertisements: boolean;
  requiresServerAuth: boolean;
}

/**
 * Server-side authorization contract.
 * Browser-only counters or localStorage flags must NEVER be trusted for paid entitlements.
 */
export function authorizeToolAccess(params: {
  session: AuthenticatedSessionContext | null;
  toolMinimumTier: CommercialTierId;
  requiresServerInference: boolean;
  adsGloballyEnabled: boolean;
}): ToolAuthorizationResult {
  const role: PlatformUserRole = params.session?.role ?? "anonymous_free";
  const tier: CommercialTierId = params.session?.tier ?? "free";
  const limits = getPlanLimits(tier);

  const isPaidOrAdmin =
    role === "pro_subscriber" ||
    role === "business_subscriber" ||
    role === "admin";

  if (params.requiresServerInference && role === "anonymous_free") {
    return {
      allowed: false,
      reason: "Registered account required before server-side AI inference.",
      effectiveLimits: limits,
      showAdvertisements: params.adsGloballyEnabled && !limits.adFree,
      requiresServerAuth: true,
    };
  }

  if (
    params.toolMinimumTier === "business" &&
    role !== "business_subscriber" &&
    role !== "admin"
  ) {
    return {
      allowed: false,
      reason: "Business subscription required for this capability.",
      effectiveLimits: limits,
      showAdvertisements: params.adsGloballyEnabled && !limits.adFree,
      requiresServerAuth: true,
    };
  }

  if (params.toolMinimumTier === "professional" && !isPaidOrAdmin) {
    return {
      allowed: false,
      reason: "Pro or Business subscription required.",
      effectiveLimits: limits,
      showAdvertisements: params.adsGloballyEnabled && !limits.adFree,
      requiresServerAuth: true,
    };
  }

  return {
    allowed: true,
    reason: "Authorized",
    effectiveLimits: limits,
    showAdvertisements: params.adsGloballyEnabled && !limits.adFree,
    requiresServerAuth: false,
  };
}

export function requireAdminSession(
  session: AuthenticatedSessionContext | null
): { ok: true; adminUserId: string } | { ok: false; error: string } {
  if (!session || !session.userId || session.role !== "admin") {
    return {
      ok: false,
      error: "Administrator authentication required.",
    };
  }
  return { ok: true, adminUserId: session.userId };
}
