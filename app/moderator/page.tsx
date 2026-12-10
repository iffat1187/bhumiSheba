import { requireStaff } from "@/lib/auth";
import { pendingSourceNotes, repliesFor, ticketsFor } from "@/lib/store";
import { reply, submitSource, ticketStatus } from "@/lib/account-actions";
import { guides } from "@/lib/guides";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Section, WorkPage } from "@/components/work-sections";
import { WorkForm } from "@/components/work-form";

export default async function ModeratorPage() {
  await requireStaff();
  const tickets = ticketsFor(),
    notes = pendingSourceNotes();
  return (
    <WorkPage
      title="Moderation desk"
      description="Reply to citizen support tickets and submit source-backed guidance notes for review."
    >
      <Section title={`Tickets (${tickets.length})`}>
        {tickets.length ? (
          tickets.map((ticket) => (
            <article
              className="grid min-w-0 gap-2 border-b py-4 last:border-0 [&_small]:break-words [&_small]:text-muted-foreground"
              key={ticket.id}
            >
              <strong>{ticket.subject}</strong>
              <small>
                {ticket.category} · {ticket.status} · {ticket.owner}
              </small>
              {repliesFor(ticket.id).map((item) => (
                <p key={item.id}>
                  <b>{item.role}:</b> {item.body}
                </p>
              ))}
              <div className="grid gap-4 sm:grid-cols-2 sm:items-end">
                <WorkForm action={reply} label="Reply">
                  <input type="hidden" name="id" value={ticket.id} />
                  <Textarea
                    aria-label="Reply to citizen"
                    name="body"
                    maxLength={4000}
                    rows={3}
                    required
                  />
                </WorkForm>
                <WorkForm
                  action={ticketStatus}
                  label={ticket.status === "closed" ? "Reopen" : "Close"}
                >
                  <input type="hidden" name="id" value={ticket.id} />
                  <input
                    type="hidden"
                    name="status"
                    value={ticket.status === "closed" ? "open" : "closed"}
                  />
                </WorkForm>
              </div>
            </article>
          ))
        ) : (
          <p>No tickets yet.</p>
        )}
      </Section>
      <Section title="Submit a source note">
        <WorkForm action={submitSource} label="Submit for review">
          <label>
            Guide
            <select name="guide" defaultValue={guides[0]?.slug} required>
              {guides.map((g) => (
                <option key={g.slug} value={g.slug}>
                  {g.title}
                </option>
              ))}
            </select>
          </label>
          <label>
            Title
            <Input name="title" maxLength={140} required />
          </label>
          <label>
            HTTPS source URL
            <Input name="url" type="url" maxLength={1200} required />
          </label>
          <label>
            Review note
            <Textarea name="body" maxLength={1800} rows={4} required />
          </label>
        </WorkForm>
      </Section>
      {notes.length > 0 && (
        <Section title="Pending source notes">
          <ul className="grid gap-2">
            {notes.map((note) => (
              <li
                className="grid min-w-0 gap-2 border-b py-4 last:border-0 [&_small]:break-words [&_small]:text-muted-foreground"
                key={note.id}
              >
                <strong>{note.title}</strong>
                <small>
                  {note.guide} · submitted by {note.submitted_by}
                </small>
                <p>{note.body}</p>
                <a href={note.url} target="_blank" rel="noreferrer">
                  Open source
                </a>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </WorkPage>
  );
}
