import { detectJobSeekingIntent, HIRING_BLOCKED_MESSAGE } from "./hiring-blocker";
import { WISDO_CONTACT, buildWhatsAppDirectUrl } from "./contact-config";

export const OFFICIAL_WHATSAPP_NUMBER = WISDO_CONTACT.whatsappDigits;
export const OFFICIAL_EMAIL = WISDO_CONTACT.email;

export const LINK_POLICY_REJECT_MESSAGE =
  "For security and privacy, web links and external URLs are not permitted in enquiry messages. Please describe your project requirements or reference designs in words without including web links.";

export const ACADEMIC_WORK_BLOCKED_MESSAGE =
  "WISDO TECH provides educational mentorship, architectural guidance, and learning demonstrations only. In accordance with our academic integrity policy, we do not complete, write, or solve academic assignments, homework, dissertations, research papers, or exams on behalf of students.";

const ACADEMIC_COMPLETION_PATTERNS: RegExp[] = [
  /\b(do|complete|write|solve|submit|make)\s+(my\s+)?(?:[a-z]+\s+)?(assignment|homework|dissertation|thesis|research\s+paper|lab\s+work|lab\s+assignment)\b/i,
  /\b(complete|do|build|make)\s+(my\s+)?(?:[a-z]+\s+)?(final\s+year|college|university|school|degree)\s+project\s+(for\s+me|on\s+my\s+behalf)\b/i,
  /\b(ghostwrite|ghostwriting|ghost-writing|buy\s+assignment|paid\s+assignment|pay\s+for\s+assignment)\b/i,
  /\b(take|write|attempt)\s+(my\s+)?(?:[a-z]+\s+)?(exam|test)\s+(for\s+me|on\s+my\s+behalf)\b/i,
  /\b(pay\s+(someone|you)\s+to\s+do\s+my\s+(project|assignment|homework))\b/i,
  /\b(write|do|solve)\s+(my\s+)?(?:[a-z]+\s+)?(paper|thesis|dissertation)\b/i,
];

export function detectAcademicWorkRequest(text: string | undefined | null): boolean {
  if (!text || typeof text !== "string") return false;
  const clean = text.toLowerCase().replace(/[-_./\\,;:!?()[\]{}"'`~]/g, " ").replace(/\s+/g, " ").trim();
  for (const pattern of ACADEMIC_COMPLETION_PATTERNS) {
    if (pattern.test(clean)) return true;
  }
  return false;
}

// Common URL shorteners frequently abused in phishing/spam
const URL_SHORTENERS = [
  "bit.ly",
  "tinyurl.com",
  "t.co",
  "goo.gl",
  "ow.ly",
  "is.gd",
  "buff.ly",
  "cutt.ly",
  "shorturl.at",
  "rb.gy",
  "tiny.cc",
  "rebrand.ly",
  "v.gd",
  "clck.ru",
];

// Unsafe URI schemes that must never be executed or navigated to
const UNSAFE_SCHEMES = [
  "javascript:",
  "data:",
  "vbscript:",
  "file:",
  "blob:",
  "about:",
];

/**
 * Sanitizes input to safe plain text:
 * - Strips any null bytes or non-printable ASCII control characters
 * - Strips HTML tags to prevent markup injection
 * - Enforces a strict maximum length limit
 */
export function sanitizePlainText(input: string | undefined | null, maxLength = 3000): string {
  if (!input || typeof input !== "string") return "";

  // Remove null bytes and non-standard control characters (keep newlines and carriage returns)
  let cleaned = input.replace(/\0/g, "").replace(/[\x01-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "");

  // Strip HTML-like tags
  cleaned = cleaned.replace(/<[^>]*>/g, "");

  // Normalize whitespace while preserving essential newlines
  cleaned = cleaned.replace(/\r\n/g, "\n");

  return cleaned.trim().slice(0, maxLength);
}

/**
 * Inspects all user-entered fields for links, URL shorteners, unsafe URI schemes, or phishing patterns.
 */
export function detectSuspiciousContent(text: string | undefined | null): { isSuspicious: boolean; reason?: string } {
  if (!text || typeof text !== "string") {
    return { isSuspicious: false };
  }

  const lower = text.toLowerCase();

  // 1. Check for unsafe URI schemes
  for (const scheme of UNSAFE_SCHEMES) {
    if (lower.includes(scheme)) {
      return {
        isSuspicious: true,
        reason: `Unsafe URL scheme detected (${scheme}). Navigation is prohibited.`,
      };
    }
  }

  // 2. Check for URL shorteners
  for (const shortener of URL_SHORTENERS) {
    if (lower.includes(shortener)) {
      return {
        isSuspicious: true,
        reason: "URL shorteners are not allowed in enquiry messages for security reasons.",
      };
    }
  }

  // 3. Check for raw IP-based URLs (e.g. http://192.168.1.1 or http://45.33...)
  const ipUrlPattern = /https?:\/\/\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}/i;
  if (ipUrlPattern.test(text)) {
    return {
      isSuspicious: true,
      reason: "IP-based URLs are prohibited in enquiry messages.",
    };
  }

  // 4. Policy enforcement: Reject arbitrary web links and URLs in enquiry text
  // Matches http://, https://, ftp://, or www.domain.tld, or [text](url) markdown links
  const genericLinkPattern = /(?:https?:\/\/|ftp:\/\/|www\.)[^\s<>"']+/i;
  const markdownLinkPattern = /\[[^\]]*\]\([^\)]*\)/;

  if (genericLinkPattern.test(text) || markdownLinkPattern.test(text)) {
    return {
      isSuspicious: true,
      reason: LINK_POLICY_REJECT_MESSAGE,
    };
  }

  return { isSuspicious: false };
}

export interface EnquirySecurityValidationInput {
  name: string;
  email?: string;
  phone?: string;
  service?: string;
  business?: string;
  budget?: string;
  message?: string;
  additional?: string;
}

export interface SecurityValidationResult {
  valid: boolean;
  error?: string;
  sanitized: {
    name: string;
    email: string;
    phone: string;
    service: string;
    business: string;
    budget: string;
    message: string;
    additional: string;
  };
}

/**
 * Shared validator for both `/quote` and `/contact` before launching WhatsApp or Gmail compose:
 * 1. Checks job-seeking intent (polite block).
 * 2. Checks link/phishing policy across all user text fields.
 * 3. Sanitizes all inputs into safe plain text.
 */
export function validateEnquirySecurity(data: EnquirySecurityValidationInput): SecurityValidationResult {
  const sanitized = {
    name: sanitizePlainText(data.name, 100),
    email: sanitizePlainText(data.email, 100),
    phone: sanitizePlainText(data.phone, 30),
    service: sanitizePlainText(data.service, 150),
    business: sanitizePlainText(data.business, 150),
    budget: sanitizePlainText(data.budget, 100),
    message: sanitizePlainText(data.message, 3000),
    additional: sanitizePlainText(data.additional, 2000),
  };

  // 1. Hiring / Job-Application Check
  const combinedContext = [
    sanitized.name,
    sanitized.business,
    sanitized.message,
    sanitized.additional,
  ].filter(Boolean);

  if (detectJobSeekingIntent(combinedContext)) {
    return {
      valid: false,
      error: HIRING_BLOCKED_MESSAGE,
      sanitized,
    };
  }

  // 2. Academic Integrity Check (disallows ghostwriting or completing academic assignments/homework)
  const fullText = combinedContext.join(" ");
  if (detectAcademicWorkRequest(fullText)) {
    return {
      valid: false,
      error: ACADEMIC_WORK_BLOCKED_MESSAGE,
      sanitized,
    };
  }

  // 3. Link Policy & Phishing Check across all user fields
  const fieldsToCheck = [
    { label: "Name", val: sanitized.name },
    { label: "Business/Organization", val: sanitized.business },
    { label: "Phone", val: sanitized.phone },
    { label: "Email", val: sanitized.email },
    { label: "Message / Objective", val: sanitized.message },
    { label: "Additional Requirements", val: sanitized.additional },
  ];

  for (const f of fieldsToCheck) {
    const check = detectSuspiciousContent(f.val);
    if (check.isSuspicious) {
      return {
        valid: false,
        error: check.reason || LINK_POLICY_REJECT_MESSAGE,
        sanitized,
      };
    }
  }

  return {
    valid: true,
    sanitized,
  };
}

/**
 * Safely constructs a canonical WhatsApp URL targeting official business number ONLY.
 * Plain-text only, fully URI encoded, no executable/HTML content.
 */
export function buildSafeWhatsAppUrl(data: {
  name: string;
  service?: string;
  business?: string;
  budget?: string;
  message?: string;
  phone?: string;
  email?: string;
}): string {
  const cleanName = sanitizePlainText(data.name, 100);
  const cleanBusiness = sanitizePlainText(data.business, 150);
  const cleanService = sanitizePlainText(data.service, 150) || "General Enquiry";
  const cleanBudget = sanitizePlainText(data.budget, 100);
  const cleanMessage = sanitizePlainText(data.message, 3000);
  const cleanPhone = sanitizePlainText(data.phone, 30);
  const cleanEmail = sanitizePlainText(data.email, 100);

  const lines: string[] = [
    "Hello WISDO TECH, I would like to enquire about a project.",
    "",
    `Client Name: ${cleanName}`,
  ];

  if (cleanBusiness) lines.push(`Organization: ${cleanBusiness}`);
  if (cleanPhone) lines.push(`Phone: ${cleanPhone}`);
  if (cleanEmail) lines.push(`Email: ${cleanEmail}`);
  lines.push(`Service Required: ${cleanService}`);
  if (cleanBudget) lines.push(`Budget: ${cleanBudget}`);
  if (cleanMessage) {
    lines.push("");
    lines.push("Project Overview:");
    lines.push(cleanMessage);
  }

  const plainText = lines.join("\n");
  return buildWhatsAppDirectUrl(plainText);
}

/**
 * Safely constructs a canonical Gmail Compose URL targeting official business email ONLY.
 * Plain-text only, fully URI encoded, no executable/HTML content.
 */
export function buildSafeGmailComposeUrl(data: {
  name: string;
  service?: string;
  business?: string;
  budget?: string;
  message?: string;
  phone?: string;
  email?: string;
}): string {
  const cleanName = sanitizePlainText(data.name, 100);
  const cleanBusiness = sanitizePlainText(data.business, 150);
  const cleanService = sanitizePlainText(data.service, 150) || "Technology Services";
  const cleanBudget = sanitizePlainText(data.budget, 100);
  const cleanMessage = sanitizePlainText(data.message, 3000);
  const cleanPhone = sanitizePlainText(data.phone, 30);
  const cleanEmail = sanitizePlainText(data.email, 100);

  const subject = `Consultation Request: ${cleanService} - ${cleanBusiness || cleanName}`;

  const lines: string[] = [
    "WISDO TECH — Project Consultation Request",
    "----------------------------------------",
    `Name: ${cleanName}`,
  ];

  if (cleanBusiness) lines.push(`Organization: ${cleanBusiness}`);
  if (cleanPhone) lines.push(`Phone: ${cleanPhone}`);
  if (cleanEmail) lines.push(`Email: ${cleanEmail}`);
  lines.push(`Service Required: ${cleanService}`);
  if (cleanBudget) lines.push(`Budget Range: ${cleanBudget}`);
  if (cleanMessage) {
    lines.push("");
    lines.push("Project Requirements / Questions:");
    lines.push(cleanMessage);
  }

  const plainTextBody = lines.join("\n");

  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    OFFICIAL_EMAIL
  )}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(plainTextBody)}`;
}
