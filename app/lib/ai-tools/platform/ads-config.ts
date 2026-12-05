import type { CommercialTierId } from "../entitlements";

export interface AdSlotConfig {
  slotId: string;
  placement: "marketplace_footer" | "landing_sidebar" | "landing_below_fold";
  minHeightPx: number;
  label: string;
}

export interface RouteAdPolicy {
  routePattern: string;
  allowAds: boolean;
  reason: string;
}

/**
 * Environment-controlled advertisement activation.
 * Remains strictly OFF (`false`) until founder approval, hosting eligibility verification,
 * and Google AdSense approval.
 */
export function isAdsSystemEnabled(): boolean {
  return process.env.NEXT_PUBLIC_WISDO_ADS_ENABLED === "true";
}

export const ROUTE_AD_POLICIES: RouteAdPolicy[] = [
  {
    routePattern: "/tools",
    allowAds: true,
    reason: "Public WISDO Tools hub may show clean non-intrusive ads outside tool cards once approved.",
  },
  {
    routePattern: "/tools/*",
    allowAds: true,
    reason: "Utility tool pages may place responsive slots cleanly outside the dropzone and active canvas.",
  },
  {
    routePattern: "/ai-tools",
    allowAds: true,
    reason: "Public AI Tools showcase may display below-fold slots once approved.",
  },
  {
    routePattern: "/ai-tools/business-doctor/app",
    allowAds: false,
    reason: "Never display ads inside confidential business diagnostic reports.",
  },
  {
    routePattern: "/ai-tools/profit-intelligence/app",
    allowAds: false,
    reason: "Never display ads inside confidential pricing/margin workspaces.",
  },
  {
    routePattern: "/ai-tools/*/app",
    allowAds: false,
    reason: "Keep advertisements away from active upload, preview, processing, and download controls.",
  },
  {
    routePattern: "/ai-tools/admin",
    allowAds: false,
    reason: "Administrative workspace is strictly ad-free.",
  },
];

export const AD_SLOT_RESERVATIONS: Record<AdSlotConfig["placement"], AdSlotConfig> = {
  marketplace_footer: {
    slotId: "wisdo-tools-marketplace-bottom",
    placement: "marketplace_footer",
    minHeightPx: 100,
    label: "Sponsored",
  },
  landing_sidebar: {
    slotId: "wisdo-tools-landing-rail",
    placement: "landing_sidebar",
    minHeightPx: 250,
    label: "Sponsored",
  },
  landing_below_fold: {
    slotId: "wisdo-tools-landing-footer",
    placement: "landing_below_fold",
    minHeightPx: 100,
    label: "Sponsored",
  },
};

export function shouldRenderAdSlot(params: {
  routePath: string;
  userTier: CommercialTierId;
  adConsentGranted: boolean;
}): { render: boolean; reason: string } {
  if (!isAdsSystemEnabled()) {
    return { render: false, reason: "Ads disabled by environment configuration." };
  }
  if (params.userTier === "professional" || params.userTier === "business") {
    return { render: false, reason: "Ad-free experience for Pro & Business subscribers." };
  }
  if (!params.adConsentGranted) {
    return { render: false, reason: "Waiting for user advertisement consent." };
  }
  if (params.routePath.endsWith("/app") || params.routePath.startsWith("/ai-tools/admin")) {
    return { render: false, reason: "Ads prohibited inside interactive tools, reports, or admin console." };
  }
  return { render: true, reason: "Eligible public page slot." };
}
