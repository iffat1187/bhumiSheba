import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
  title: {
    default: "VumiSheba | Land guidance for Bangladesh",
    template: "%s | VumiSheba",
  },
  description:
    "Explore Bangladesh land guides in Bangla and English and ask FERBEX’s browser-based citizen assistant.",
  icons: { icon: "/vumisheba.svg" },
  applicationName: "VumiSheba",
  other: { "page-type": "software", "site-kind": "software" },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-type="software">
      <body>{children}</body>
    </html>
  );
}
