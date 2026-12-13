import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { getCallingNumber, getServiceGroups } from "@/app/ferbex-content";
import { SiteHeader } from "@/components/site-header";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { copyFor, localizedPath, type Locale } from "@/lib/locale";

const services = {
  bn: getServiceGroups("bn").flatMap((group) => group.services),
  en: getServiceGroups("en").flatMap((group) => group.services),
};

const governmentActions = {
  apply: ["আবেদন পোর্টাল খুলুন", "Open the application portal"],
  guidance: ["সরকারি তথ্য দেখুন", "View government information"],
  office: ["দপ্তরের তথ্য দেখুন", "View office information"],
  records: ["রেকর্ড ও ম্যাপ দেখুন", "View records and maps"],
  tax: ["কর পোর্টাল খুলুন", "Open the tax portal"],
} as const;

export type ServicePageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return services.bn.map(({ slug }) => ({ slug }));
}

export async function serviceMetadata({ params }: ServicePageProps, locale: Locale): Promise<Metadata> {
  const { slug } = await params;
  const service = services[locale].find((entry) => entry.slug === slug);
  return service ? { title: service.name, description: service.preparation } : {};
}

export default async function ServicePage({ params, locale = "bn" }: ServicePageProps & { locale?: Locale }) {
  const { slug } = await params;
  const service = services[locale].find((entry) => entry.slug === slug);
  if (!service) notFound();

  const t = copyFor(locale);
  const destination = service.government;
  const [banglaAction, englishAction] = governmentActions[destination.action];
  return (
    <>
      <SiteHeader number={getCallingNumber()} locale={locale} path={"/services/" + slug} />
      <main className="shell service-detail" id="main-content" tabIndex={-1}>
        <Link className="back-link" href={localizedPath(locale, "/#services")}><ArrowLeft aria-hidden="true" /> {t("সেবার তালিকায় ফিরুন", "Back to the service catalogue")}</Link>
        <div className="section-intro">
          <h1>{service.name}</h1>
        </div>
        <section aria-labelledby="preparation-title">
          <Card className="service-detail-card">
            <CardHeader>
              <CardTitle><h2 id="preparation-title">{t("কী গুছিয়ে রাখবেন", "What to prepare")}</h2></CardTitle>
            </CardHeader>
            <CardContent><p>{service.preparation}</p></CardContent>
          </Card>
        </section>
        <section aria-labelledby="government-title">
          <Card className="service-detail-card service-destination">
            <CardHeader>
              <CardTitle><h2 id="government-title">{t("সরকারি সেবার পথ", "Official service")}</h2></CardTitle>
            </CardHeader>
            <CardContent>
              <p id="government-destination" className="service-destination-name">{destination.name}</p>
              <p>{t("প্রযোজ্য এলাকা, কাগজ, ফি ও আবেদনপদ্ধতি সংশ্লিষ্ট সরকারি চ্যানেলে নিশ্চিত করুন।", "Confirm the applicable area, documents, fees, and application process with the relevant government service.")}</p>
              <a className={buttonVariants({ size: "lg", className: "action-outline" })} href={destination.href} aria-describedby="government-destination">
                {t(banglaAction, englishAction)} <ExternalLink data-icon="inline-end" aria-hidden="true" />
              </a>
            </CardContent>
          </Card>
        </section>
        <Link className="back-link" href={localizedPath(locale, "/#demo")}>{t("FERBEX নমুনা কল দেখুন", "Watch the FERBEX sample call")}</Link>
      </main>
    </>
  );
}
