"use server";

import nodemailer from "nodemailer";
import { headers } from "next/headers";
import { quoteSchema, QuoteFormData } from "../lib/schemas";
import { createLeadRecord } from "../lib/lead";
import { validateEnquirySecurity, OFFICIAL_EMAIL } from "../lib/security";
import { checkRateLimit } from "../lib/rate-limiter";

export async function submitQuoteForm(data: QuoteFormData) {
  // 1. Rate limiting check (max 5 requests per minute per IP)
  try {
    const headerList = await headers();
    const ip = headerList.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown-ip";
    const rateCheck = checkRateLimit(`quote_${ip}`, 5, 60000);
    if (!rateCheck.allowed) {
      return {
        success: false,
        message: "Too many submission attempts. Please wait a moment before trying again.",
      };
    }
  } catch {
    // In environments where headers are unavailable, proceed safely
  }

  // 2. Validate data on the server via Zod schema
  const validatedFields = quoteSchema.safeParse(data);

  if (!validatedFields.success) {
    return {
      success: false,
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  // Honeypot check for spam protection
  if (validatedFields.data.botcheck) {
    console.warn("[Spam Protection] Honeypot triggered in quote form. Suppressing.");
    return { success: true };
  }

  const {
    name,
    businessName,
    phone,
    email,
    serviceRequired,
    budgetRange,
    expectedTimeline,
    message,
    source,
  } = validatedFields.data;

  // 2. Security validation: Phishing, URL shorteners, unsafe links, job-seeking intent
  const securityCheck = validateEnquirySecurity({
    name,
    business: businessName,
    phone,
    email,
    service: serviceRequired,
    budget: budgetRange,
    message,
  });

  if (!securityCheck.valid) {
    return {
      success: false,
      message: securityCheck.error || "Submission failed security validation.",
    };
  }

  try {
    const lead = createLeadRecord({
      name: securityCheck.sanitized.name,
      businessName: securityCheck.sanitized.business,
      phone: securityCheck.sanitized.phone,
      email: securityCheck.sanitized.email,
      service: securityCheck.sanitized.service,
      requirements: securityCheck.sanitized.message,
      budget: securityCheck.sanitized.budget,
      timeline: expectedTimeline,
      source: source || "Quote Page",
    });

    const date = new Date(lead.createdDate).toLocaleString("en-US", { timeZone: "Asia/Kolkata" });
    
    const emailBody = `
New WISDO TECH Quote Request (Lead Record)

Lead ID: ${lead.id}
Status: ${lead.status}
Source: ${lead.source}

Name: ${lead.name}
Business: ${lead.businessName || "N/A"}
Phone: ${lead.phone}
Email: ${lead.email}
Service: ${lead.service}
Budget: ${lead.budget || "N/A"}
Timeline: ${lead.timeline}
Requirements: ${lead.requirements}
Date/Time: ${date}
    `.trim();

    // 3. Send email using Nodemailer if configured
    const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
    const recipientEmail = process.env.CONTACT_EMAIL || OFFICIAL_EMAIL;

    if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS) {
      console.log(`[Quote Lead Recorded] ID: ${lead.id}, Service: ${lead.service}`);
      
      // Simulate network delay for UX
      await new Promise((resolve) => setTimeout(resolve, 800));
      return { success: true };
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
      from: `"Wisdo Tech Leads" <${SMTP_USER}>`,
      to: recipientEmail,
      replyTo: securityCheck.sanitized.email,
      subject: `New Quote Request: ${serviceRequired} - ${businessName || name}`,
      text: emailBody,
    });

    console.log(`[Quote Lead Dispatched] ID: ${lead.id}`);
    return { success: true };
  } catch {
    // Avoid exposing internal error stacks to clients
    return { success: false, message: "An unexpected error occurred while processing your request." };
  }
}
