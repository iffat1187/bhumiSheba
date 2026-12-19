import { AccessPage, type AccessPageProps } from "@/app/access-page";

export const metadata = { title: "Sign up", robots: { index: false } };

export default function SignUpPage({ searchParams }: AccessPageProps) {
  return <AccessPage locale="en" mode="sign-up" searchParams={searchParams} />;
}
