import { AccessPage, type AccessPageProps } from "@/app/access-page";

export const metadata = { title: "সাইন ইন", robots: { index: false } };

export default function SignInPage({ searchParams }: AccessPageProps) {
  return <AccessPage locale="bn" mode="sign-in" searchParams={searchParams} />;
}
