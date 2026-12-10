import type { Metadata } from "next";

export const siteUrl = process.env.SITE_URL
  ? new URL(process.env.SITE_URL)
  : null;
export function publicMeta(
  title: string,
  description: string,
  path: string,
): Metadata {
  const url = siteUrl ? new URL(path, siteUrl).toString() : undefined;
  return {
    title: { absolute: title + " | VumiSheba" },
    description,
    alternates: url ? { canonical: url } : undefined,
    openGraph: {
      type: "website",
      siteName: "VumiSheba by FERBEX",
      title,
      description,
      url,
      locale: "en_BD",
    },
    twitter: { card: "summary_large_image", title, description },
  };
}
