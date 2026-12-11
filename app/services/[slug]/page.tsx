import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { serviceGroups } from "@/app/ferbex-content";
import { buttonVariants } from "@/components/ui/button";

const services = serviceGroups.flatMap((group) => group.services);

type ServicePageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return services.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: ServicePageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = services.find((entry) => entry.slug === slug);
  return service ? { title: service.name, description: service.preparation } : {};
}

export default async function ServicePage({ params }: ServicePageProps) {
  const { slug } = await params;
  const service = services.find((entry) => entry.slug === slug);
  if (!service) notFound();

  return (
    <main className="shell service-detail">
      <Link className="back-link" href="/#services"><ArrowLeft aria-hidden="true" /> FERBEX সেবাসমূহ</Link>
      <div className="section-intro">
        <h1>{service.name}</h1>
        <p>{service.preparation}</p>
      </div>
      <section aria-labelledby="government-title">
        <h2 id="government-title">সরকারি সেবার পথ</h2>
        <p>প্রযোজ্য এলাকা, কাগজ, ফি ও আবেদনপদ্ধতি সংশ্লিষ্ট সরকারি চ্যানেলে নিশ্চিত করুন।</p>
        <a className={buttonVariants({ size: "lg", className: "action-outline" })} href={service.government.href}>
          সরকারি সেবা — {service.government.name} <ExternalLink data-icon="inline-end" aria-hidden="true" />
        </a>
      </section>
      <Link className="back-link" href="/#demo">FERBEX নমুনা কল দেখুন</Link>
    </main>
  );
}
