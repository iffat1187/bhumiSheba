import { AccessPage } from "@/app/access-page";

export const metadata = { title: "কলিং এজেন্ট", robots: { index: false } };

export default function AgentPage() {
  return <AccessPage locale="bn" mode="agent" />;
}
