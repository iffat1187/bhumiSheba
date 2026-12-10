import type { MetadataRoute } from "next";
import { guides } from "@/lib/guides";
import { siteUrl } from "@/lib/public-seo";
export default function sitemap(): MetadataRoute.Sitemap {
  const base =
    siteUrl?.toString().replace(/\/$/, "") || "http://localhost:3000";
  const paths = [
    "/",
    "/guides",
    "/sources",
    "/about",
    "/privacy",
    "/terms",
    "/usage-policy",
    ...guides.map((g) => `/guides/${g.slug}`),
  ];
  return paths.map((path) => ({
    url: `${base}${path}`,
    lastModified: new Date("2026-12-10"),
    changeFrequency: path.startsWith("/guides/") ? "monthly" : "weekly",
    priority: path === "/" ? 1 : path.startsWith("/guides/") ? 0.7 : 0.5,
  }));
}
