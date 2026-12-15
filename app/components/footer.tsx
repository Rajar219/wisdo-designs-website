import { ExternalLink, Mail, MapPin, Phone, MessageCircle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import TrackedLink from "./TrackedLink";
import { WISDO_CONTACT } from "../lib/contact-config";

export default function Footer() {
  return (
    <footer className="relative bg-white border-t border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 lg:py-24">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10 sm:gap-10 lg:gap-8 mb-14 sm:mb-16 lg:mb-20">
          
          {/* Brand & Contact */}
          <div className="flex flex-col items-center md:items-start text-center md:text-left gap-3.5 lg:pr-8">
            <Image src="/logo-transparent.png" alt="WISDO TECH Logo" width={150} height={80} className="h-11 md:h-13 w-auto object-contain md:origin-left" />
            <span className="text-[10px] sm:text-xs font-semibold tracking-[0.2em] uppercase text-slate-400 select-none -mt-1">
              Trust Wisdom Innovation
            </span>
            <span className="text-[11px] font-bold text-emerald-700 tracking-wider uppercase select-none">
              Software &amp; Web Solutions
            </span>
            <p className="text-slate-500 text-sm md:text-base leading-relaxed max-w-sm font-light mt-1">
              Practical technology solutions designed around real business needs.
            </p>
            <div className="space-y-4 mt-2 md:mt-4 w-full flex flex-col items-center md:items-start">
              <div className="flex items-center md:items-start gap-3 text-slate-600 text-sm font-medium">
                <MapPin className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>{WISDO_CONTACT.locationShort}</span>
              </div>
              <a href={WISDO_CONTACT.mailtoHref} className="flex items-center gap-3 text-slate-600 text-sm font-medium hover:text-emerald-600 transition-colors">
                <Mail className="w-5 h-5 text-emerald-600 shrink-0" />
                {WISDO_CONTACT.email}
              </a>
              <a href={WISDO_CONTACT.telHref} className="flex items-center gap-3 text-slate-600 text-sm font-medium hover:text-emerald-600 transition-colors">
                <Phone className="w-5 h-5 text-emerald-600 shrink-0" />
                {WISDO_CONTACT.phoneDisplay}
              </a>
              <TrackedLink 
                href={WISDO_CONTACT.whatsappRoutePath} 
                eventName="whatsapp_click"
                eventPayload={{ location: "footer" }}
                target="_blank" 
                rel="noopener noreferrer" 
                className="flex items-center gap-3 text-slate-600 text-sm font-medium hover:text-emerald-500 transition-colors mt-2"
              >
                <MessageCircle className="w-5 h-5 text-emerald-500 shrink-0" />
                Chat with Wisdo Tech
              </TrackedLink>
            </div>
          </div>

          {/* Services */}
          <div className="flex flex-col items-center md:items-start text-center md:text-left gap-4 md:gap-5">
            <p className="font-bold text-slate-900 mb-1 md:mb-2 font-sans tracking-wide text-lg">Services</p>
            <Link href="/services" className="text-slate-500 hover:text-emerald-600 transition-colors text-base font-medium flex items-center justify-center md:justify-start gap-2 group">
              Software Development <ExternalLink className="w-3.5 h-3.5 hidden md:block opacity-0 group-hover:opacity-100 transition-opacity" />
            </Link>
            <Link href="/services" className="text-slate-500 hover:text-emerald-600 transition-colors text-base font-medium flex items-center justify-center md:justify-start gap-2 group">
              Website Development <ExternalLink className="w-3.5 h-3.5 hidden md:block opacity-0 group-hover:opacity-100 transition-opacity" />
            </Link>
            <Link href="/services" className="text-slate-500 hover:text-emerald-600 transition-colors text-base font-medium flex items-center justify-center md:justify-start gap-2 group">
              Designing <ExternalLink className="w-3.5 h-3.5 hidden md:block opacity-0 group-hover:opacity-100 transition-opacity" />
            </Link>
            <Link href="/services" className="text-slate-500 hover:text-emerald-600 transition-colors text-base font-medium flex items-center justify-center md:justify-start gap-2 group">
              Digital Marketing <ExternalLink className="w-3.5 h-3.5 hidden md:block opacity-0 group-hover:opacity-100 transition-opacity" />
            </Link>
          </div>

          {/* AI Tools & Utilities */}
          <div className="flex flex-col items-center md:items-start text-center md:text-left gap-4 md:gap-5">
            <p className="font-bold text-slate-900 mb-1 md:mb-2 font-sans tracking-wide text-lg">Tools &amp; AI</p>
            <Link href="/tools" className="text-slate-500 hover:text-blue-600 transition-colors text-base font-medium">WISDO Tools</Link>
            <Link href="/ai-tools" className="text-slate-500 hover:text-[#0B4437] transition-colors text-base font-medium">WISDO AI Tools</Link>
            <Link href="/ai-tools/business-doctor" className="text-slate-500 hover:text-[#0B4437] transition-colors text-base font-medium">Business Doctor AI</Link>
            <Link href="/ai-tools/profit-intelligence" className="text-slate-500 hover:text-[#0B4437] transition-colors text-base font-medium">Profit Intelligence AI</Link>
          </div>

          {/* Quick Links */}
          <div className="flex flex-col items-center md:items-start text-center md:text-left gap-4 md:gap-5">
            <p className="font-bold text-slate-900 mb-1 md:mb-2 font-sans tracking-wide text-lg">Company</p>
            <Link href="/about" className="text-slate-500 hover:text-emerald-600 transition-colors text-base font-medium">About Us</Link>
            <Link href="/solutions" className="text-slate-500 hover:text-emerald-600 transition-colors text-base font-medium">Solutions</Link>
            <Link href="/quote" className="text-slate-500 hover:text-emerald-600 transition-colors text-base font-medium">Project Discovery</Link>
            <Link href="/contact" className="text-slate-500 hover:text-emerald-600 transition-colors text-base font-medium">Contact</Link>
            <Link href="/portfolio" className="text-slate-500 hover:text-emerald-600 transition-colors text-base font-medium">Portfolio</Link>
            <Link href="/pricing" className="text-slate-500 hover:text-emerald-600 transition-colors text-base font-medium">Pricing / Packages</Link>
            <Link href="/blog" className="text-slate-500 hover:text-emerald-600 transition-colors text-base font-medium">Blog</Link>
          </div>

          {/* Social Links */}
          <div className="flex flex-col items-center md:items-start text-center md:text-left gap-4 md:gap-5">
            <p className="font-bold text-slate-900 mb-1 md:mb-2 font-sans tracking-wide text-lg">Social</p>
            <a href="https://www.instagram.com/wisdo_tech_/" target="_blank" rel="noopener noreferrer" className="text-slate-500 hover:text-emerald-600 transition-colors text-base font-medium">Instagram</a>
            <a href="https://www.linkedin.com/company/wisdo-designs/" target="_blank" rel="noopener noreferrer" className="text-slate-500 hover:text-emerald-600 transition-colors text-base font-medium">LinkedIn</a>
          </div>

        </div>

        <div className="border-t border-slate-200 pt-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <p className="text-slate-500 text-sm font-medium shrink-0">
            © {new Date().getFullYear()} Wisdo Tech. All rights reserved.
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs sm:text-sm text-slate-500 font-medium">
            <Link href="/privacy-policy" className="hover:text-emerald-600 transition-colors">Privacy Policy</Link>
            <Link href="/terms-of-service" className="hover:text-emerald-600 transition-colors">Terms &amp; Conditions</Link>
            <Link href="/cookie-policy" className="hover:text-emerald-600 transition-colors">Cookie Policy</Link>
            <Link href="/ai-disclaimer" className="hover:text-emerald-600 transition-colors">AI Disclaimer</Link>
            <Link href="/acceptable-use" className="hover:text-emerald-600 transition-colors">Acceptable Use</Link>
            <Link href="/data-privacy" className="hover:text-emerald-600 transition-colors">Data Privacy</Link>
            <Link href="/third-party-licenses" className="hover:text-emerald-600 transition-colors">Third-Party Licenses</Link>
            <Link href="/grievance-support" className="hover:text-emerald-600 transition-colors">Grievance &amp; Support</Link>
            <Link href="/refund-cancellation" className="hover:text-emerald-600 transition-colors">Refund &amp; Cancellation</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}