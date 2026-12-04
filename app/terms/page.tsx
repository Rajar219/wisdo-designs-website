import { FileText, Shield, AlertTriangle, BookOpen, HeartHandshake } from "lucide-react";
import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms of Service for WISDO TECH — Software & Web Solutions detailing service scope, consultation process, Community Support, student learning guidance, and acceptable use.",
  alternates: {
    canonical: "https://wisdotech.in/terms",
  },
  openGraph: {
    title: "Terms of Service | WISDO TECH",
    description: "Terms of Service for WISDO TECH — Software & Web Solutions detailing service scope, consultation process, Community Support, student learning guidance, and acceptable use.",
    url: "https://wisdotech.in/terms",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Terms of Service | WISDO TECH",
    description: "Terms of Service for WISDO TECH — Software & Web Solutions detailing service scope, consultation process, Community Support, student learning guidance, and acceptable use.",
  },
};

export default function TermsPage() {
  return (
    <div className="bg-slate-50 min-h-screen py-24 sm:py-32 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto bg-white rounded-3xl p-6 sm:p-12 border border-slate-200/90 shadow-xs">
        
        {/* Header */}
        <div className="flex items-center gap-4 border-b border-slate-100 pb-8 mb-8">
          <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center shrink-0 border border-emerald-100">
            <FileText className="w-6 h-6 text-emerald-600" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Terms of Service</h1>
            <p className="text-xs sm:text-sm font-medium text-slate-500 mt-1">
              Effective Date: October 2026 | WISDO TECH (Chennai, India)
            </p>
          </div>
        </div>

        {/* Content */}
        <div className="space-y-8 text-slate-700 text-sm sm:text-base leading-relaxed">
          
          <section className="p-4 sm:p-5 rounded-2xl bg-emerald-50/40 border border-emerald-200/70 text-slate-700 space-y-2">
            <h2 className="text-base sm:text-lg font-bold text-emerald-950 flex items-center gap-2">
              <Shield className="w-5 h-5 text-emerald-700 shrink-0" />
              Welcome to WISDO TECH
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
              These Terms of Service (&ldquo;Terms&rdquo;) govern your access to and use of the WISDO TECH website (<Link href="/" className="text-emerald-700 font-semibold hover:underline">wisdotech.in</Link>), including our project enquiry tools, consultation request forms, and related technical guidance. By browsing our website or submitting an enquiry, you agree to these Terms. If you do not agree, please do not use our website.
            </p>
          </section>

          {/* Section 1 */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">1. Services & Scope</h2>
            <p className="text-slate-600">
              WISDO TECH provides custom software development, modern business website design, full-stack web applications, UI/UX design, technical consulting, and digital solutions for entrepreneurs, startups, and growing enterprises.
            </p>
            <p className="text-slate-600">
              Information presented on this website is for informational and exploratory consultation purposes. Formal project engagement, specific deliverables, implementation schedules, and commercial terms are established only through a mutually signed Statement of Work (SOW) or written project proposal.
            </p>
          </section>

          {/* Section 2 */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">2. Enquiries, Consultations & Pricing</h2>
            <div className="space-y-2 text-slate-600">
              <p>
                When you submit an enquiry through our Project Discovery tool (<Link href="/quote" className="text-emerald-700 font-semibold hover:underline">/quote</Link>) or Contact page (<Link href="/contact" className="text-emerald-700 font-semibold hover:underline">/contact</Link>), you provide preliminary details to help us understand your technical objectives.
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
                <li><strong>No Guaranteed Price by Enquiry:</strong> Budget tiers or selections on our website are exploratory filters to gauge project scope. Submitting an enquiry does not constitute an accepted order, guaranteed price, or binding commitment.</li>
                <li><strong>Custom Quotations:</strong> Final project costs depend on verified feature requirements, architectural complexity, integrations, third-party licensing, and delivery timelines.</li>
                <li><strong>No Automatic Sending:</strong> Our interactive enquiry tools prepare a draft in your browser for review and dispatch via WhatsApp or Gmail. You retain full control to modify or cancel the draft before sending.</li>
              </ul>
            </div>
          </section>

          {/* Section 3 */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
              <HeartHandshake className="w-5 h-5 text-emerald-600 shrink-0" />
              3. Community Support Initiative
            </h2>
            <div className="space-y-2 text-slate-600">
              <p>
                We believe meaningful ideas deserve a chance to grow. WISDO TECH offers a Community Support budget option designed for early-stage entrepreneurs, solo starters, and individuals with limited financial resources.
              </p>
              <div className="p-4 rounded-xl border border-slate-200/90 bg-white space-y-2 text-xs sm:text-sm">
                <p><strong>Case-by-Case Assessment:</strong> Community Support eligibility is reviewed individually on a case-by-case basis. We evaluate project viability, genuine social or community impact, and our engineering team&apos;s available capacity.</p>
                <p><strong>No Guaranteed Free Services:</strong> Selecting the Community Support option does not guarantee free services or automatic project acceptance. Pro-bono or discounted allocations are granted at our sole discretion based on resource availability.</p>
              </div>
            </div>
          </section>

          {/* Section 4 */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-emerald-600 shrink-0" />
              4. Student Learning Guidance & Academic Integrity
            </h2>
            <div className="space-y-2 text-slate-600">
              <p>
                Through our student learning guidance focus, WISDO TECH assists genuine computer science and engineering students in bridging the gap between theoretical coursework and industry-grade software engineering.
              </p>
              <div className="p-4 rounded-xl border border-amber-200/80 bg-amber-50/40 text-amber-950 space-y-2 text-xs sm:text-sm">
                <div className="font-bold flex items-center gap-1.5 text-amber-900">
                  <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                  Strict Academic Integrity Policy
                </div>
                <p className="text-slate-700 leading-relaxed">
                  Our guidance is strictly educational, consultative, and mentorship-oriented (explaining software architecture, Git workflows, debugging techniques, and best coding practices). <strong>WISDO TECH does NOT complete, write, or solve academic homework, assignments, university dissertations, research papers, capstone projects, or degree examinations on behalf of students.</strong> Requests for ghostwriting or academic cheating will be rejected immediately.
                </p>
              </div>
            </div>
          </section>

          {/* Section 5 */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">5. Acceptable Website Usage & Prohibited Activities</h2>
            <p className="text-slate-600">
              You agree to use our website and communication channels only for legitimate, lawful purposes. The following actions are strictly prohibited:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-600 text-xs sm:text-sm">
              <li><strong>Malicious Content & Links:</strong> Submitting phishing links, URL shorteners, raw IP destinations, malware, exploit payloads, or executable scripts in enquiry fields. Our forms enforce an automated link-blocking policy.</li>
              <li><strong>Spam & Automated Flooding:</strong> Using bots, automated scrapers, or script runners to flood our contact channels or harvest website data.</li>
              <li><strong>Security Tampering:</strong> Attempting to probe, scan, or breach our server routes, headers, edge infrastructure, or application code.</li>
              <li><strong>Unsolicited Employment Applications:</strong> WISDO TECH&apos;s contact and discovery tools are reserved strictly for business and learning consultations. Because we are not actively hiring, automated resumes and employment solicitations will be blocked.</li>
            </ul>
          </section>

          {/* Section 6 */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">6. Intellectual Property & Deliverables</h2>
            <div className="space-y-2 text-slate-600">
              <p>
                <strong>Website Content:</strong> All brand marks, logos, copy, custom illustrations, design system assets, and website code on <span className="font-semibold text-slate-800">wisdotech.in</span> are the proprietary property of WISDO TECH and are protected by applicable intellectual property laws.
              </p>
              <p>
                <strong>Client Deliverables:</strong> For contracted client projects, rights and ownership of custom code, design files, and digital deliverables transfer to the client upon full payment clearance, as defined in the specific client agreement.
              </p>
            </div>
          </section>

          {/* Section 7 */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">7. Third-Party Services & Links</h2>
            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
              Our website provides links and integrations with third-party platforms such as WhatsApp (Meta Platforms) and Gmail (Google LLC). We do not control and are not responsible for the availability, operational security, or terms of third-party platforms. Your interactions with third-party tools are governed by their respective service terms and privacy policies.
            </p>
          </section>

          {/* Section 8 */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">8. Disclaimers & Limitation of Liability</h2>
            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
              This website and its contents are provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis without warranties of any kind, whether express or implied. While we strive to maintain uninterrupted access and accurate information, WISDO TECH does not guarantee that the website will be error-free or uninterrupted. To the maximum extent permitted by applicable law, WISDO TECH shall not be liable for any indirect, incidental, special, or consequential damages resulting from your use of or inability to use this website.
            </p>
          </section>

          {/* Section 9 */}
          <section className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">9. Governing Law & Dispute Resolution</h2>
            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
              These Terms shall be governed by and construed in accordance with the laws of India. Any legal disputes or claims arising out of or relating to these Terms or our services shall be subject to the exclusive jurisdiction of the competent courts in Chennai, Tamil Nadu, India.
            </p>
          </section>

          {/* Section 10 */}
          <section className="pt-4 border-t border-slate-100 space-y-2">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">10. Contact Us Regarding Terms</h2>
            <p className="text-slate-600 text-xs sm:text-sm">
              If you have any questions or require clarifications regarding these Terms of Service, please contact us:
            </p>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm space-y-1 text-slate-700">
              <p><strong>WISDO TECH</strong> — Software & Web Solutions</p>
              <p>Email: <a href="mailto:wisdotech1@gmail.com" className="text-emerald-700 hover:underline">wisdotech1@gmail.com</a></p>
              <p>Phone / WhatsApp: <a href="https://wa.me/919787362199" className="text-emerald-700 hover:underline">+91 9787362199</a></p>
              <p>Location: Chennai, Tamil Nadu, India</p>
            </div>
            <div className="pt-3 flex gap-4 text-xs font-semibold text-slate-500">
              <Link href="/privacy" className="text-emerald-700 hover:underline flex items-center gap-1">
                <Shield className="w-3.5 h-3.5" /> Read Privacy Policy
              </Link>
            </div>
          </section>

        </div>
      </div>
    </div>
  );
}

