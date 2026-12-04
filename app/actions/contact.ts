"use server";

import nodemailer from "nodemailer";
import { headers } from "next/headers";
import { contactSchema, ContactFormData } from "../lib/schemas";
import { createLeadRecord } from "../lib/lead";
import { validateEnquirySecurity, OFFICIAL_EMAIL } from "../lib/security";
import { checkRateLimit } from "../lib/rate-limiter";

export async function submitContactForm(data: ContactFormData) {
  // 1. Rate limiting check (max 5 requests per minute per IP)
  try {
    const headerList = await headers();
    const ip = headerList.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown-ip";
    const rateCheck = checkRateLimit(`contact_${ip}`, 5, 60000);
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
  const validatedFields = contactSchema.safeParse(data);

  if (!validatedFields.success) {
    return {
      success: false,
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  // Honeypot check for spam protection
  if (validatedFields.data.botcheck) {
    console.warn("[Spam Protection] Honeypot field triggered in contact form. Suppressing.");
    return { success: true };
  }

  const {
    name,
    businessName,
    phone,
    email,
    serviceRequired,
    budgetRange,
    preferredContact,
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
      source: source || "Contact Page",
      notes: `Preferred Contact: ${preferredContact}`
    });

    const date = new Date(lead.createdDate).toLocaleString("en-US", { timeZone: "Asia/Kolkata" });
    
    const emailBody = `
New WISDO TECH Enquiry (Lead Record)

Lead ID: ${lead.id}
Status: ${lead.status}
Source: ${lead.source}

Name: ${lead.name}
Business: ${lead.businessName || "N/A"}
Phone: ${lead.phone}
Email: ${lead.email}
Service: ${lead.service}
Budget: ${lead.budget || "N/A"}
Requirements: ${lead.requirements}
Notes: ${lead.notes}
Date/Time: ${date}
    `.trim();

    // 3. Send email using Nodemailer if SMTP configured
    const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
    const recipientEmail = process.env.CONTACT_EMAIL || OFFICIAL_EMAIL;

    // Check if provider is configured
    if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS) {
      // Safe audit log without dumping personal phone, email, or message
      console.log(`[Contact Lead Captured] ID: ${lead.id}, Service: ${lead.service}, Source: ${lead.source}`);
      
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
      subject: `New Lead: ${serviceRequired} - ${businessName || name}`,
      text: emailBody,
    });

    console.log(`[Contact Lead Dispatched] ID: ${lead.id}`);
    return { success: true };
  } catch {
    // Avoid exposing internal error stacks to clients
    return { success: false, message: "An unexpected error occurred while processing your enquiry." };
  }
}
