import { notFound } from "next/navigation";
import { Textarea } from "@/components/ui/textarea";
import { requireUser } from "@/lib/auth";
import { reply } from "@/lib/account-actions";
import { canAccessTicket, repliesFor, ticketById } from "@/lib/store";
import { Section, WorkPage } from "@/components/work-sections";
import { WorkForm } from "@/components/work-form";

export default async function TicketPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser("/app/tickets");
  const { id } = await params;
  const ticket = ticketById(id);
  if (!ticket || !canAccessTicket(ticket, user.id, user.role)) notFound();
  return (
    <WorkPage
      title={ticket.subject}
      description={`${ticket.category} · ${ticket.status}`}
    >
      <Section title="Conversation">
        <div>
          {repliesFor(ticket.id).map((item) => (
            <article
              className="grid min-w-0 gap-2 border-b py-4 last:border-0 [&_small]:break-words [&_small]:text-muted-foreground"
              key={item.id}
            >
              <strong>{item.role === "citizen" ? "You" : item.role}</strong>
              <small>{item.created.slice(0, 16).replace("T", " ")}</small>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
        {ticket.status === "closed" ? (
          <p>This ticket is closed. Open a new ticket if you need more help.</p>
        ) : (
          <WorkForm action={reply} label="Send reply">
            <input type="hidden" name="id" value={ticket.id} />
            <label>
              Reply
              <Textarea name="body" maxLength={4000} rows={5} required />
            </label>
          </WorkForm>
        )}
      </Section>
    </WorkPage>
  );
}
