"use client";

import React from "react";
import {
  AD_SLOT_RESERVATIONS,
  shouldRenderAdSlot,
  type AdSlotConfig,
} from "../../lib/ai-tools/platform/ads-config";
import type { CommercialTierId } from "../../lib/ai-tools/entitlements";

interface AdSlotPlaceholderProps {
  placement: AdSlotConfig["placement"];
  routePath: string;
  userTier?: CommercialTierId;
  adConsentGranted?: boolean;
}

/**
 * Configurable advertisement slot container.
 * Renders null unless NEXT_PUBLIC_WISDO_ADS_ENABLED === "true",
 * user is on an ad-supported tier, consent is granted, and route permits ads.
 * Reserves exact minHeight when active to maintain CLS <= 0.1.
 */
export function AdSlotPlaceholder({
  placement,
  routePath,
  userTier = "free",
  adConsentGranted = false,
}: AdSlotPlaceholderProps) {
  const decision = shouldRenderAdSlot({
    routePath,
    userTier,
    adConsentGranted,
  });

  if (!decision.render) {
    return null;
  }

  const slot = AD_SLOT_RESERVATIONS[placement];

  return (
    <aside
      aria-label="Advertisement"
      data-slot-id={slot.slotId}
      style={{ minHeight: `${slot.minHeightPx}px` }}
      className="w-full rounded-xl border border-[#E5E7EB] bg-[#FAF9F5] flex flex-col items-center justify-center p-4 text-center"
    >
      <span className="text-[10px] uppercase tracking-widest text-[#94A3B8]">
        {slot.label}
      </span>
    </aside>
  );
}
