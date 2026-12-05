import { NextResponse } from "next/server";
import { getBatchStatusSummary } from "../../../lib/ai-tools/registry";
import { getCommercialPlatformState } from "../../../lib/ai-tools/entitlements";
import { isAdsSystemEnabled } from "../../../lib/ai-tools/platform/ads-config";

export const dynamic = "force-dynamic";

export async function GET() {
  const summary = getBatchStatusSummary();
  const commercial = getCommercialPlatformState();

  return NextResponse.json(
    {
      status: "ok",
      service: "wisdo-ai-tools-platform",
      catalogue: summary,
      paymentsActive: commercial.paymentsActive,
      adsActive: isAdsSystemEnabled(),
      checkedAtIso: new Date().toISOString(),
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "private, no-store",
      },
    }
  );
}
