import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/private/",
        "/api/",
        "/ai-tools/business-doctor/app",
        "/ai-tools/profit-intelligence/app",
      ],
    },
    sitemap: "https://wisdodesigns.com/sitemap.xml",
  };
}
