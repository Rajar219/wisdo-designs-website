import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/private/",
        "/api/",
        "/ai-tools/*/app",
        "/ai-tools/admin",
      ],
    },
    sitemap: "https://wisdodesigns.com/sitemap.xml",
  };
}
