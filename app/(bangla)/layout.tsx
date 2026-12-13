import { SiteDocument, siteMetadata } from "@/app/site-document";

export const metadata = siteMetadata("bn");

export default function BanglaLayout({ children }: { children: React.ReactNode }) {
  return <SiteDocument locale="bn">{children}</SiteDocument>;
}
