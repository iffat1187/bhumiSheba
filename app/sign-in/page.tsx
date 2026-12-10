import { AccessForm } from "@/components/access-form";
import { returnTo } from "@/lib/return-to";
export const metadata = { title: "Sign in", robots: { index: false } };
export default async function SignIn({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  return (
    <AccessForm signup={false} next={returnTo((await searchParams).next)} />
  );
}
