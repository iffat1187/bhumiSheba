import { AccessPage, type AccessPageProps } from "@/app/access-page";

export const metadata = { title: "Sign in", robots: { index: false } };

export default function SignInPage({ searchParams }: AccessPageProps) {
  return <AccessPage locale="en" mode="sign-in" searchParams={searchParams} />;
}
