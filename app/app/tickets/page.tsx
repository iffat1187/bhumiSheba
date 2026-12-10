import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { requireUser } from "@/lib/auth";
import { createTicket } from "@/lib/account-actions";
import { ticketsFor } from "@/lib/store";
import { Section, TicketList, WorkPage } from "@/components/work-sections";
import { WorkForm } from "@/components/work-form";

export default async function TicketsPage() {
  const user = await requireUser("/app/tickets");
  const tickets = ticketsFor(user.id);
  return (
    <WorkPage
      title="Support tickets"
      description="Keep questions, corrections, and privacy requests in one private thread."
    >
      <Section title="Your tickets">
        <TicketList
          tickets={tickets}
          empty="You have not opened a support ticket yet."
        />
      </Section>
      <Section title="Open a ticket">
        <WorkForm action={createTicket} label="Send to FERBEX">
          <label>
            Category
            <select name="category" defaultValue="Land guidance" required>
              <option>Land guidance</option>
              <option>Account and usage</option>
              <option>Source correction</option>
              <option>Technical help</option>
            </select>
          </label>
          <label>
            Subject
            <Input name="subject" maxLength={140} required />
          </label>
          <label>
            Message
            <Textarea name="body" maxLength={4000} rows={6} required />
          </label>
        </WorkForm>
      </Section>
    </WorkPage>
  );
}
