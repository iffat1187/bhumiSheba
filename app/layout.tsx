import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const bengali = localFont({
  src: "./fonts/noto-sans-bengali.woff2",
  weight: "400 800",
  display: "swap",
  variable: "--font-bengali",
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  title: { default: "FERBEX | বাংলায় ভূমিসেবা সহায়তা", template: "%s | FERBEX" },
  description: "ভূমিসেবা নিয়ে বাংলায় জানুন। FERBEX কলিং এজেন্টের নমুনা দেখুন, কাজের কাগজপত্র ও প্রযোজ্য সরকারি সেবার পথ খুঁজুন।",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="bn-BD" className={bengali.variable}>
      <body>{children}</body>
    </html>
  );
}
