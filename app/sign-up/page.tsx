import { AccessForm } from "@/components/access-form";
import { returnTo } from "@/lib/return-to";
export const metadata = {
  title: "Create an account",
  robots: { index: false },
};
export default async function SignUp({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  return <AccessForm signup next={returnTo((await searchParams).next)} />;
}
