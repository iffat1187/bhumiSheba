import { AccessPage } from "@/app/access-page";

export const metadata = { title: "Calling Agent", robots: { index: false } };

export default function AgentPage() {
  return <AccessPage locale="en" mode="agent" />;
}
