import { NextResponse } from "next/server";
import {
  OFFICIAL_WHATSAPP_NUMBER,
  sanitizePlainText,
  detectSuspiciousContent,
} from "../../lib/security";
import { checkRateLimit } from "../../lib/rate-limiter";

export async function GET(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown-ip";
  const rateLimit = checkRateLimit(`wa_route_${ip}`, 15, 60000);
  if (!rateLimit.allowed) {
    return new NextResponse("Too many requests. Please wait a moment before trying again.", {
      status: 429,
      headers: { "Retry-After": String(rateLimit.retryAfterSeconds || 60) },
    });
  }

  const { searchParams } = new URL(request.url);
  const rawService = searchParams.get("service");

  let text = "Hi Wisdo Tech, I would like to discuss a project.";

  if (rawService) {
    const cleanService = sanitizePlainText(rawService, 80);
    const securityCheck = detectSuspiciousContent(cleanService);

    // Only inject service name if it's safe and contains no links or suspicious schemes
    if (!securityCheck.isSuspicious && cleanService.length > 0) {
      text = `Hi Wisdo Tech, I am interested in your ${cleanService} services and would like to discuss a project.`;
    }
  }

  const url = `https://wa.me/${OFFICIAL_WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  return NextResponse.redirect(url);
}
