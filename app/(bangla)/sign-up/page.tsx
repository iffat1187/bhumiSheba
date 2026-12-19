import { AccessPage, type AccessPageProps } from "@/app/access-page";

export const metadata = { title: "সাইন আপ", robots: { index: false } };

export default function SignUpPage({ searchParams }: AccessPageProps) {
  return <AccessPage locale="bn" mode="sign-up" searchParams={searchParams} />;
}
