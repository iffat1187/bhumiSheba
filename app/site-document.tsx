import type { Metadata } from "next";
import localFont from "next/font/local";
import { copyFor, languageTag, type Locale } from "@/lib/locale";
import { themeScript } from "@/lib/theme";
import "./globals.css";

const bengali = localFont({
  src: "./fonts/noto-sans-bengali.woff2",
  weight: "400 800",
  display: "swap",
  variable: "--font-bengali",
  adjustFontFallback: false,
});

export function siteMetadata(locale: Locale): Metadata {
  const t = copyFor(locale);
  return {
    title: { default: t("FERBEX | বাংলায় ভূমিসেবা সহায়তা", "FERBEX | Land service guidance"), template: "%s | FERBEX" },
    description: t("FERBEX কলিং এজেন্টের নমুনা দেখুন, ১৮টি ভূমিসেবা খুঁজুন এবং ঘরে বসে সরকারি আবেদনের প্রস্তুতি নিন।", "Try the FERBEX Calling Agent demo, find 18 land services, and prepare to apply through official channels."),
  };
}

export function SiteDocument({ children, locale }: { children: React.ReactNode; locale: Locale }) {
  return (
    <html lang={languageTag[locale]} className={bengali.variable} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>{children}</body>
    </html>
  );
}
