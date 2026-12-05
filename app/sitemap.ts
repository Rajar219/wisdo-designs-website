import { MetadataRoute } from "next";
import { blogPosts } from "./blog/data";
import { servicesData } from "./services/data";
import { portfolioData } from "./portfolio/data";
import { getIndexableToolRoutes } from "./lib/ai-tools/registry";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://wisdodesigns.com";
  
  // Static pages sitemap configurations
  const staticRoutes = [
    { url: "", priority: 1.0, changeFrequency: "monthly" as const },
    { url: "/services", priority: 0.9, changeFrequency: "monthly" as const },
    { url: "/solutions", priority: 0.9, changeFrequency: "monthly" as const },
    { url: "/tools", priority: 0.9, changeFrequency: "weekly" as const },
    { url: "/ai-tools", priority: 0.9, changeFrequency: "weekly" as const },
    ...getIndexableToolRoutes().map((tool) => ({
      url: tool.route,
      priority: 0.85,
      changeFrequency: "weekly" as const,
    })),
    { url: "/portfolio", priority: 0.9, changeFrequency: "monthly" as const },
    { url: "/about", priority: 0.8, changeFrequency: "monthly" as const },
    { url: "/pricing", priority: 0.8, changeFrequency: "monthly" as const },
    { url: "/blog", priority: 0.8, changeFrequency: "weekly" as const },
    { url: "/contact", priority: 0.8, changeFrequency: "monthly" as const },
    { url: "/quote", priority: 0.7, changeFrequency: "monthly" as const },
    { url: "/privacy", priority: 0.3, changeFrequency: "yearly" as const },
    { url: "/privacy-policy", priority: 0.3, changeFrequency: "yearly" as const },
    { url: "/terms", priority: 0.3, changeFrequency: "yearly" as const },
    { url: "/terms-of-service", priority: 0.3, changeFrequency: "yearly" as const },
    { url: "/cookie-policy", priority: 0.3, changeFrequency: "yearly" as const },
    { url: "/ai-disclaimer", priority: 0.3, changeFrequency: "yearly" as const },
    { url: "/acceptable-use", priority: 0.3, changeFrequency: "yearly" as const },
    { url: "/data-privacy", priority: 0.3, changeFrequency: "yearly" as const },
    { url: "/third-party-licenses", priority: 0.3, changeFrequency: "yearly" as const },
    { url: "/grievance-support", priority: 0.3, changeFrequency: "yearly" as const },
    { url: "/refund-cancellation", priority: 0.3, changeFrequency: "yearly" as const },
  ];

  const staticSitemap = staticRoutes.map((route) => ({
    url: `${baseUrl}${route.url}`,
    lastModified: new Date(),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  // Dynamic Blog article sitemap configurations
  const dynamicBlogSitemap = blogPosts.map((post) => {
    let lastMod = new Date();
    try {
      lastMod = new Date(post.updatedDate || post.date);
    } catch {
      // fallback to current time
    }

    return {
      url: `${baseUrl}/blog/${post.slug}`,
      lastModified: lastMod,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    };
  });

  // Dynamic Service sitemap configurations
  const dynamicServiceSitemap = servicesData.map((service) => ({
    url: `${baseUrl}/services/${service.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.9,
  }));

  // Dynamic Portfolio sitemap configurations
  const dynamicPortfolioSitemap = portfolioData.map((project) => ({
    url: `${baseUrl}/portfolio/${project.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  return [...staticSitemap, ...dynamicBlogSitemap, ...dynamicServiceSitemap, ...dynamicPortfolioSitemap];
}
