/**
 * Centralized official WISDO TECH business contact configuration.
 * All public phone numbers, tel links, WhatsApp links, JSON-LD contact fields,
 * and email references should read from this module to stay consistent.
 */
export const WISDO_CONTACT = {
  brandName: "WISDO TECH",
  email: "wisdotech1@gmail.com",
  mailtoHref: "mailto:wisdotech1@gmail.com",
  phoneDisplay: "+91 83000 89594",
  phoneE164: "+918300089594",
  telHref: "tel:+918300089594",
  whatsappDigits: "918300089594",
  whatsappBaseUrl: "https://wa.me/918300089594",
  whatsappRoutePath: "/api/whatsapp",
  locationShort: "Chennai, India",
  regionCoverage: "Tamil Nadu, Puducherry",
} as const;

export function buildWhatsAppDirectUrl(text?: string): string {
  if (!text || text.trim().length === 0) {
    return WISDO_CONTACT.whatsappBaseUrl;
  }
  return `${WISDO_CONTACT.whatsappBaseUrl}?text=${encodeURIComponent(text)}`;
}
