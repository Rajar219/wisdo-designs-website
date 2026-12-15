import ServicesPreview from "./components/servicesPreview";
import Solutions from "./components/solutions";
import Technologies from "./components/technologies";
import Process from "./components/process";
import Security from "./components/security";
import Support from "./components/support";
import WhyChooseUs from "./components/whyChooseUs";
import ClientsSection from "./components/clients";
import BlogPreview from "./components/blogPreview";
import Faq from "./components/faq";
import Trust from "./components/trust";
import TrackedLink from "./components/TrackedLink";
import { ArrowRight, MessageCircle } from "lucide-react";
import Link from "next/link";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    absolute: "Wisdo Tech | Software & Web Solutions",
  },
  description: "Software, websites, AI automation, and tailored technology solutions designed around your business needs.",
  alternates: {
    canonical: "https://wisdodesigns.com",
  },
  openGraph: {
    title: "Wisdo Tech | Software & Web Solutions",
    description: "Software, websites, AI automation, and tailored technology solutions designed around your business needs.",
    url: "https://wisdodesigns.com",
    type: "website",
    images: [
      {
        url: "/logo-transparent.png",
        width: 1200,
        height: 630,
        alt: "Wisdo Tech | Software & Web Solutions",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Wisdo Tech | Software & Web Solutions",
    description: "Software, websites, AI automation, and tailored technology solutions designed around your business needs.",
  },
};

export default function Home() {
  return (
    <div className="w-full flex flex-col">
      <section className="wisdo-hero">
        <div className="wisdo-intro">
          <div>
            <p className="wisdo-label">Wisdo Tech</p>
            <h1>Business software<br />built <em>around you.</em></h1>
            <p className="wisdo-summary">We build websites, billing systems and AI tools that help your team take orders, track sales and answer customers.</p>
            <div className="wisdo-actions">
              <Link href="/quote">Start your project <ArrowRight size={18} /></Link>
              <TrackedLink href="/api/whatsapp" eventName="whatsapp_click"
                eventPayload={{ location: "hero" }} target="_blank" rel="noopener noreferrer">
                <MessageCircle size={18} /> Chat on WhatsApp
              </TrackedLink>
            </div>
          </div>
          <svg aria-hidden="true" viewBox="0 0 500 450" className="wisdo-wave" fill="none">
            <defs>
              <linearGradient id="wisdo-ink" x1="0%" y1="0%" x2="90%" y2="50%">
                <stop stopColor="#91baff" /><stop offset=".42" stopColor="#164ddd" />
                <stop offset=".72" stopColor="#081d55" /><stop offset="1" stopColor="#528bff" />
              </linearGradient>
            </defs>
            {Array.from({ length: 64 }, (_, i) => (
              <path key={i} stroke={i % 21 === 0 ? "#be8b38" : "url(#wisdo-ink)"}
                strokeWidth={i % 21 === 0 ? 2.5 : 1.6}
                d={`M ${12+i} ${115-i} C 115 ${130+i*4} 100 ${415-i} 160 ${395-i*1.6} S 220 ${90+i*2} 250 ${115+i*1.6} S 300 ${420-i*2} 350 ${374-i} S 400 ${60+i*3} ${488-i} ${42+i}`} />
            ))}
          </svg>
        </div>
        <nav className="wisdo-links" aria-label="Explore Wisdo">
          <Link href="/portfolio">Client projects <ArrowRight size={18} /></Link>
          <Link href="/tools">Everyday tools <ArrowRight size={18} /></Link>
          <Link href="/ai-tools">Wisdo AI tools <ArrowRight size={18} /></Link>
        </nav>
      </section>

      <ServicesPreview />
      <WhyChooseUs />
      <ClientsSection />
      <Solutions />
      <Process />
      <Security />
      <Support />
      <Technologies />
      <BlogPreview />
      <Faq />
      <Trust />
    </div>
  );
}