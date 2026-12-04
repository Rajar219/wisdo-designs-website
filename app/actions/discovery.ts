"use server";

import nodemailer from "nodemailer";
import { headers } from "next/headers";
import { discoverySchema, DiscoveryFormData } from "../lib/schemas";
import { createLeadRecord } from "../lib/lead";
import { validateEnquirySecurity, OFFICIAL_EMAIL } from "../lib/security";
import { checkRateLimit } from "../lib/rate-limiter";

export type DiscoverySubmitResult = {
  success: boolean;
  leadId?: string;
  simulated?: boolean;
  message?: string;
  errors?: Record<string, string[] | undefined>;
  formErrors?: string[];
};

export async function submitDiscoveryForm(data: DiscoveryFormData): Promise<DiscoverySubmitResult> {
  // 1. Rate limiting check (max 5 requests per minute per IP)
  try {
    const headerList = await headers();
    const ip = headerList.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown-ip";
    const rateCheck = checkRateLimit(`discovery_${ip}`, 5, 60000);
    if (!rateCheck.allowed) {
      return {
        success: false,
        message: "Too many submission attempts. Please wait a moment before trying again.",
      };
    }
  } catch {
    // Proceed if headers are unavailable
  }

  // 2. Validate data on server via Zod schema
  const validated = discoverySchema.safeParse(data);

  if (!validated.success) {
    return {
      success: false,
      errors: validated.error.flatten().fieldErrors,
      formErrors: validated.error.flatten().formErrors,
    };
  }

  // Honeypot check for spam protection
  if (validated.data.botcheck) {
    console.warn("[Spam Protection] Botcheck honeypot triggered in discovery form. Suppressing.");
    return { success: true };
  }

  const {
    name,
    organization,
    phone,
    email,
    services,
    budget,
    requirements,
    additionalRequirements,
    source,
    isStudent,
  } = validated.data;

  // 2. Security validation: Phishing, URL shorteners, unsafe links, job-seeking intent
  const securityCheck = validateEnquirySecurity({
    name,
    business: organization,
    phone,
    email,
    service: services.join(", "),
    budget,
    message: requirements,
    additional: additionalRequirements,
  });

  if (!securityCheck.valid) {
    return {
      success: false,
      message: securityCheck.error || "Submission failed security validation.",
    };
  }

  try {
    // 3. Create Lead Record in system with sanitized data
    const lead = createLeadRecord({
      name: securityCheck.sanitized.name,
      businessName: securityCheck.sanitized.business || (isStudent ? "Student / Academic" : ""),
      phone: securityCheck.sanitized.phone,
      email: securityCheck.sanitized.email || "",
      service: securityCheck.sanitized.service,
      requirements: securityCheck.sanitized.message || "Not provided",
      budget: securityCheck.sanitized.budget || "Budget not decided",
      source: source || (isStudent ? "Student Project Discovery" : "Interactive Project Discovery"),
      notes: [
        isStudent ? "Academic / Student Guidance Enquiry" : "Interactive Discovery Mission Brief",
        securityCheck.sanitized.additional ? `Additional: ${securityCheck.sanitized.additional}` : ""
      ].filter(Boolean).join(" | "),
    });

    const date = new Date(lead.createdDate).toLocaleString("en-US", { timeZone: "Asia/Kolkata" });

    // Structured project brief matching specification
    const emailBody = `
WISDO TECH — PROJECT DISCOVERY BRIEF

Client Name: ${lead.name}
Business / Organization: ${lead.businessName || "Not provided"}
Mobile / WhatsApp: ${lead.phone}
Email: ${lead.email || "Not provided"}
Selected Service(s): ${lead.service}
Budget Range: ${lead.budget}
Project Description: ${lead.requirements}
Additional Requirements: ${securityCheck.sanitized.additional || "None"}
Enquiry Source: ${lead.source}
Date / Time: ${date}
Lead ID: ${lead.id}
    `.trim();

    // 4. Send email via Nodemailer if SMTP configured
    const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
    const recipientEmail = process.env.CONTACT_EMAIL || OFFICIAL_EMAIL;

    if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS) {
      // Safe audit log without dumping personal phone, email, or message text
      console.log(`[Discovery Lead Recorded] ID: ${lead.id}, Services: ${lead.service}, Source: ${lead.source}`);

      // Small realistic response delay
      await new Promise((resolve) => setTimeout(resolve, 800));
      return { success: true, leadId: lead.id, simulated: true };
    }

    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: parseInt(SMTP_PORT, 10),
      secure: parseInt(SMTP_PORT, 10) === 465,
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS,
      },
      // Security hardening flags to prevent SSRF and local file inclusion
      disableFileAccess: true,
      disableUrlAccess: true,
    } as nodemailer.TransportOptions);

    await transporter.sendMail({
      from: `"Wisdo Tech Project Discovery" <${SMTP_USER}>`,
      to: recipientEmail,
      replyTo: securityCheck.sanitized.email || undefined,
      subject: `New Project Enquiry: ${services.slice(0, 2).join(", ")} - ${organization || name}`,
      text: emailBody,
    });

    console.log(`[Discovery Lead Dispatched] ID: ${lead.id}`);
    return { success: true, leadId: lead.id, simulated: false };
  } catch {
    // Avoid exposing internal error stacks to clients
    return { success: false, message: "An unexpected network error occurred while submitting." };
  }
}

export async function logWhatsAppDiscoveryInitiation(data: Partial<DiscoveryFormData>) {
  try {
    if (data.name) {
      const securityCheck = validateEnquirySecurity({
        name: data.name || "",
        business: data.organization || "",
        phone: data.phone || "",
        email: data.email || "",
        service: Array.isArray(data.services) ? data.services.join(", ") : (data.services || "General"),
        message: data.requirements || "",
      });

      if (securityCheck.valid) {
        const lead = createLeadRecord({
          name: securityCheck.sanitized.name,
          businessName: securityCheck.sanitized.business || (data.isStudent ? "Student / Academic" : ""),
          phone: securityCheck.sanitized.phone,
          email: securityCheck.sanitized.email,
          service: securityCheck.sanitized.service,
          requirements: securityCheck.sanitized.message,
          budget: data.budget || "Not specified",
          source: data.source || "Interactive Project Discovery (WhatsApp)",
          notes: "Client initiated WhatsApp contact from Discovery Review",
        });
        console.log(`[WhatsApp Lead Captured] ID: ${lead.id}`);
        return { success: true, leadId: lead.id };
      }
    }
  } catch {
    // Suppress internal logging error
  }
  return { success: true };
}
