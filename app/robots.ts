import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/public-seo";
export default function robots(): MetadataRoute.Robots {
  const base =
    siteUrl?.toString().replace(/\/$/, "") || "http://localhost:3000";
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/"],
        disallow: ["/app", "/admin", "/moderator", "/account", "/api/", "/sign-in", "/sign-up"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
