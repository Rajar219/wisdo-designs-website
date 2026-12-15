import "./globals.css";
import AppChrome from "./components/AppChrome";
import GenesisChatbotSlot from "./components/GenesisChatbotSlot";
import { WISDO_CONTACT } from "./lib/contact-config";
import { Metadata } from "next";
import { Outfit, Orbitron, Inter, Playfair_Display, Mukta_Malar } from "next/font/google";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
  variable: "--font-outfit",
});

const orbitron = Orbitron({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
  variable: "--font-orbitron",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-inter",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-editorial",
});

const muktaMalar = Mukta_Malar({
  subsets: ["tamil", "latin"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
  variable: "--font-tamil",
});

export const metadata: Metadata = {
  title: {
    default: "Wisdo Tech | Software & Web Solutions",
    template: "%s | Wisdo Tech",
  },
  description: "Software, websites, AI automation, and tailored technology solutions designed around your business needs.",
  keywords: [
    "Wisdo Tech",
    "Software & Web Solutions",
    "Software Development & Web Solutions",
    "Digital Solutions for Businesses",
    "Custom Software Development",
    "Website Development",
    "Website Design",
    "Business Website Development",
    "POS Software",
    "Digital Marketing Services",
    "Software Development"
  ],
  authors: [{ name: "Wisdo Tech", url: "https://wisdodesigns.com" }],
  creator: "Wisdo Tech",
  publisher: "Wisdo Tech",
  metadataBase: new URL("https://wisdodesigns.com"),
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  openGraph: {
    title: "Wisdo Tech | Software & Web Solutions",
    description: "Software, websites, AI automation, and tailored technology solutions designed around your business needs.",
    url: "https://wisdodesigns.com",
    siteName: "Wisdo Tech",
    images: [
      {
        url: "/logo-transparent.png",
        width: 1200,
        height: 630,
        alt: "Wisdo Tech | Software & Web Solutions",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Wisdo Tech | Software & Web Solutions",
    description: "Software, websites, AI automation, and tailored technology solutions designed around your business needs.",
    images: ["/logo-transparent.png"],
  },
  verification: {
    google: "cYW51Yz324qyEHlgyr92fYI9WIaFToxBNnnwXSlI8rg",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${outfit.variable} ${orbitron.variable} ${inter.variable} ${playfair.variable} ${muktaMalar.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([
              {
                "@context": "https://schema.org",
                "@type": "Organization",
                "name": "Wisdo Tech",
                "alternateName": "WISDO TECH — Software & Web Solutions",
                "slogan": "Trust Wisdom Innovation",
                "url": "https://wisdodesigns.com",
                "logo": "https://wisdodesigns.com/logo-transparent.png",
                "sameAs": [
                  "https://www.instagram.com/wisdo_tech_/",
                  "https://www.linkedin.com/company/wisdo-designs/"
                ],
                "contactPoint": {
                  "@type": "ContactPoint",
                  "telephone": WISDO_CONTACT.phoneE164,
                  "contactType": "customer service",
                  "email": WISDO_CONTACT.email,
                  "areaServed": "IN",
                  "availableLanguage": ["en"]
                }
              },
              {
                "@context": "https://schema.org",
                "@type": "WebSite",
                "name": "WISDO TECH",
                "alternateName": "WISDO TECH — Software & Web Solutions",
                "url": "https://wisdodesigns.com",
                "potentialAction": {
                  "@type": "SearchAction",
                  "target": "https://wisdodesigns.com/?s={search_term_string}",
                  "query-input": "required name=search_term_string"
                }
              },
              {
                "@context": "https://schema.org",
                "@type": "LocalBusiness",
                "name": "WISDO TECH",
                "description": "Software & Web Solutions brand providing custom software development, business website development, POS systems, and digital marketing services.",
                "image": "https://wisdodesigns.com/logo-transparent.png",
                "@id": "https://wisdodesigns.com/#localbusiness",
                "url": "https://wisdodesigns.com",
                "telephone": WISDO_CONTACT.phoneE164,
                "email": WISDO_CONTACT.email,
                "priceRange": "$$",
                "address": {
                  "@type": "PostalAddress",
                  "addressLocality": "Chennai",
                  "addressRegion": "Tamil Nadu",
                  "postalCode": "600001",
                  "addressCountry": "IN"
                },
                "geo": {
                  "@type": "GeoCoordinates",
                  "latitude": 13.0827,
                  "longitude": 80.2707
                },
                "openingHoursSpecification": {
                  "@type": "OpeningHoursSpecification",
                  "dayOfWeek": [
                    "Monday",
                    "Tuesday",
                    "Wednesday",
                    "Thursday",
                    "Friday",
                    "Saturday"
                  ],
                  "opens": "09:00",
                  "closes": "18:00"
                }
              }
            ])
          }}
        />
      </head>
      <body className="antialiased text-slate-800 bg-slate-50 relative min-h-screen selection:bg-emerald-500/30 font-sans">
        <AppChrome>{children}</AppChrome>
        <GenesisChatbotSlot />
      </body>
    </html>
  );
}