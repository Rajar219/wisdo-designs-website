import { Shield, Lock, FileText, CheckCircle2 } from "lucide-react";
import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Learn how WISDO TECH collects, handles, and protects client enquiry details and personal information across our website and communication channels.",
  alternates: {
    canonical: "https://wisdotech.in/privacy",
  },
  openGraph: {
    title: "Privacy Policy | WISDO TECH",
    description: "Learn how WISDO TECH collects, handles, and protects client enquiry details and personal information across our website and communication channels.",
    url: "https://wisdotech.in/privacy",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Privacy Policy | WISDO TECH",
    description: "Learn how WISDO TECH collects, handles, and protects client enquiry details and personal information across our website and communication channels.",
  },
};

export default function PrivacyPage() {
  return (
    <div className="bg-slate-50 min-h-screen py-24 sm:py-32 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto bg-white rounded-3xl p-6 sm:p-12 border border-slate-200/90 shadow-xs">
        
        {/* Header */}
        <div className="flex items-center gap-4 border-b border-slate-100 pb-8 mb-8">
          <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center shrink-0 border border-emerald-100">
            <Shield className="w-6 h-6 text-emerald-600" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Privacy Policy</h1>
            <p className="text-xs sm:text-sm font-medium text-slate-500 mt-1">
              Effective Date: October 2026 | WISDO TECH (Chennai, India)
            </p>
          </div>
        </div>

        {/* Content */}
        <div className="space-y-8 text-slate-700 text-sm sm:text-base leading-relaxed">
          
          <section className="p-4 sm:p-5 rounded-2xl bg-emerald-50/40 border border-emerald-200/70 text-slate-700 space-y-2">
            <h2 className="text-base sm:text-lg font-bold text-emerald-950 flex items-center gap-2">
              <Lock className="w-5 h-5 text-emerald-700 shrink-0" />
              Summary of Our Privacy Practices
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
              WISDO TECH provides custom software development, business website development, UI/UX design, and digital solutions. We only collect the information necessary to evaluate your project and communicate with you. We do not sell or rent your personal data to advertisers. When you request a consultation or chat on WhatsApp, our website prepares a draft message in your browser that you review and send yourself.
            </p>
          </section>

          {/* Section 1 */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">1. Information We Collect</h2>
            <p className="text-slate-600">
              When you interact with WISDO TECH through our Contact page (<Link href="/contact" className="text-emerald-700 font-semibold hover:underline">/contact</Link>), Project Discovery page (<Link href="/quote" className="text-emerald-700 font-semibold hover:underline">/quote</Link>), or direct communication channels, we collect information you provide directly:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-600 text-xs sm:text-sm">
              <li><strong>Contact Details:</strong> Full name, mobile / WhatsApp phone number, and email address.</li>
              <li><strong>Project Details:</strong> Business or organisation name, requested service (e.g. software development, website development, custom tech solutions), project description/objective, timeline expectations, and comfortable budget range.</li>
              <li><strong>Focus Selections:</strong> In our Community Support initiative, whether your focus is an early-stage starter idea or student practical learning guidance.</li>
              <li><strong>Communication Preferences:</strong> Preferred contact method (Email, Phone, or WhatsApp).</li>
            </ul>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs sm:text-sm text-slate-600">
              <strong>Required vs. Optional Fields:</strong> Your name, phone number, email address, and project description or service selection are required to review and respond to your enquiry. Business/organisation name, budget selection, and additional requirement notes are optional.
            </div>
          </section>

          {/* Section 2 */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">2. How Your Enquiry Is Handled</h2>
            <p className="text-slate-600">
              Our website uses transparent, client-controlled communication flows:
            </p>
            <div className="space-y-3">
              <div className="p-4 rounded-xl border border-slate-200/90 bg-white space-y-1.5">
                <h3 className="font-bold text-slate-900 text-sm sm:text-base flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  No Automated or Secret Messaging
                </h3>
                <p className="text-xs sm:text-sm text-slate-600">
                  The website does <strong>not</strong> automatically transmit emails or WhatsApp messages in the background on your personal behalf. When you click “Request a Consultation” or “Chat on WhatsApp”, our application formats a structured draft and opens your visitor browser tab to Gmail Compose or WhatsApp Web. You retain complete control to inspect, modify, or cancel the draft before sending.
                </p>
              </div>

              <div className="p-4 rounded-xl border border-slate-200/90 bg-white space-y-1.5">
                <h3 className="font-bold text-slate-900 text-sm sm:text-base flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  Internal Enquiry Record &amp; Server Notification
                </h3>
                <p className="text-xs sm:text-sm text-slate-600">
                  When you submit an enquiry, our backend actions log an internal consultation lead containing your entered details (name, contact details, requested services, timestamp). If server-side SMTP email notification is active in production, an internal alert is dispatched directly to WISDO TECH&apos;s team inbox (<a href="mailto:wisdotech1@gmail.com" className="text-emerald-700 font-semibold hover:underline">wisdotech1@gmail.com</a>) to facilitate project review.
                </p>
              </div>
            </div>
          </section>

          {/* Section 3 */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">3. Why We Collect Your Information</h2>
            <p className="text-slate-600">
              We process your enquiry details strictly for legitimate business purposes:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-600 text-xs sm:text-sm">
              <li>To understand your business operational bottlenecks, software specifications, or website requirements.</li>
              <li>To prepare tailored architectural recommendations, project timelines, and transparent cost estimates.</li>
              <li>To respond to your inquiries via your indicated contact method (WhatsApp, phone, or email).</li>
              <li>To evaluate eligibility for case-by-case Community Support or provide educational guidance to genuine learners.</li>
            </ul>
            <p className="text-slate-600 text-xs sm:text-sm">
              <strong>We do not sell, rent, monetize, or disclose your personal data to marketing third parties or data aggregators.</strong>
            </p>
          </section>

          {/* Section 4 */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">4. Third-Party Service Providers</h2>
            <p className="text-slate-600">
              We rely on trusted infrastructure providers to deliver our website and services:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-600 text-xs sm:text-sm">
              <li><strong>Hosting & Cloud Infrastructure:</strong> Our website is hosted on Vercel Inc., which provides CDN edge routing, SSL encryption, and serverless execution. Vercel processes standard HTTP connection logs (IP addresses, user agents) for security and operational monitoring.</li>
              <li><strong>WhatsApp (Meta Platforms, Inc.):</strong> When you choose to chat with us via WhatsApp, communications are subject to WhatsApp’s End-to-End Encryption and Terms of Service.</li>
              <li><strong>Google LLC (Gmail / Workspace):</strong> When you communicate via email, correspondence is transmitted and stored on Google’s secure email infrastructure under their enterprise security protections.</li>
            </ul>
          </section>

          {/* Section 5 */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">5. Security Policy: Link & Phishing Protection</h2>
            <p className="text-slate-600">
              To protect both our visitors and team members against phishing, malware, and spam:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-600 text-xs sm:text-sm">
              <li>Our enquiry forms enforce an automated link policy: external URLs, URL shorteners (e.g. bit.ly, tinyurl), raw IP addresses, and executable URI schemes (<code className="text-emerald-800 bg-slate-100 px-1 py-0.5 rounded">javascript:</code>, <code className="text-emerald-800 bg-slate-100 px-1 py-0.5 rounded">data:</code>) are strictly blocked from being submitted or forwarded.</li>
              <li>Visitors are requested to describe reference requirements in plain words.</li>
              <li>We enforce automated content filters to reject spam and job-seeking resumes (as WISDO TECH is currently not hiring).</li>
            </ul>
          </section>

          {/* Section 6 */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">6. Data Retention & Your Rights</h2>
            <p className="text-slate-600">
              We retain consultation records only as long as necessary to facilitate ongoing communication, project planning, or fulfillment of contracted deliverables. If you wish to inspect, update, correct, or request the complete deletion of your contact records from our systems, please write to us at <a href="mailto:wisdotech1@gmail.com" className="text-emerald-700 font-semibold hover:underline">wisdotech1@gmail.com</a>. We will honor your request promptly.
            </p>
          </section>

          {/* Section 7 */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">7. Security Measures & Disclaimers</h2>
            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
              We implement comprehensive security measures including HTTPS/TLS encryption, parameterized database/ORM querying, Content Security Policy (CSP) headers, strict transport security (HSTS), honeypot anti-spam filters, and input sanitization to safeguard your information. However, please note that no method of electronic storage or transmission over the Internet can be guaranteed as 100% invulnerable. We encourage clients to exercise good judgment and avoid transmitting unrequested payment card numbers or sensitive passwords in initial project enquiry briefs.
            </p>
          </section>

          {/* Section 8 */}
          <section className="pt-4 border-t border-slate-100 space-y-2">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">8. Contact Us Regarding Privacy</h2>
            <p className="text-slate-600 text-xs sm:text-sm">
              For any questions, clarifications, or requests concerning this Privacy Policy, please reach out to:
            </p>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm space-y-1 text-slate-700">
              <p><strong>WISDO TECH</strong> — Software & Web Solutions</p>
              <p>Email: <a href="mailto:wisdotech1@gmail.com" className="text-emerald-700 hover:underline">wisdotech1@gmail.com</a></p>
              <p>Phone / WhatsApp: <a href="https://wa.me/919787362199" className="text-emerald-700 hover:underline">+91 9787362199</a></p>
              <p>Location: Chennai, Tamil Nadu, India</p>
            </div>
            <div className="pt-3 flex gap-4 text-xs font-semibold text-slate-500">
              <Link href="/terms" className="text-emerald-700 hover:underline flex items-center gap-1">
                <FileText className="w-3.5 h-3.5" /> Read Terms of Service
              </Link>
            </div>
          </section>

        </div>
      </div>
    </div>
  );
}
