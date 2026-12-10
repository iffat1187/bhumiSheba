import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { conversation, turns } from "@/lib/conversations";
import { guides } from "@/lib/guides";
import { AgentConsole } from "@/components/agent-console";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string; id?: string }>;
}) {
  const query = await searchParams;
  const guide = guides.find((item) => item.slug === query.topic);
  const destination = guide ? "/app/agent?topic=" + guide.slug : "/app/agent";
  const user = await requireUser(query.id ? "/app/agent?id=" + encodeURIComponent(query.id) : destination);
  const chat = query.id ? conversation(user.id, query.id) : undefined;
  if (query.id && !chat) notFound();
  return (
    <AgentConsole
      key={chat?.id ?? guide?.slug}
      topic={chat?.topic ?? guide?.slug ?? ""}
      topicTitle={
        guides.find((item) => item.slug === (chat?.topic ?? guide?.slug))?.bn
      }
      initialId={chat?.kind === "text" ? chat.id : undefined}
      initialTurns={chat ? turns(user.id, chat.id) : []}
    />
  );
}
