import ServicePage, { serviceMetadata, type ServicePageProps } from "@/app/service-page";

export { generateStaticParams } from "@/app/service-page";

export function generateMetadata(props: ServicePageProps) {
  return serviceMetadata(props, "en");
}

export default function EnglishServicePage({ params }: ServicePageProps) {
  return <ServicePage params={params} locale="en" />;
}
