import { requireStaff } from "@/lib/auth";
import { db, pendingSourceNotes, settings } from "@/lib/store";
import { changeMember, configure, reviewSource } from "@/lib/account-actions";
import { Input } from "@/components/ui/input";
import { Section, WorkPage } from "@/components/work-sections";
import { WorkForm } from "@/components/work-form";

export default async function AdminPage() {
  await requireStaff("admin");
  const config = settings();
  const members = db()
    .prepare(
      "SELECT u.id,u.email,u.name,COALESCE(m.role,'citizen') role,m.allowance FROM user u LEFT JOIN membership m ON m.user_id=u.id ORDER BY u.createdAt DESC",
    )
    .all() as Array<{
    id: string;
    email: string;
    name: string;
    role: string;
    allowance: number | null;
  }>;
  const notes = pendingSourceNotes();
  return (
    <WorkPage
      title="Administration"
      description="Control access, allowance, the agent switch, and public source publishing."
    >
      <Section title="Agent control">
        <WorkForm action={configure} label="Save agent settings">
          <div className="grid gap-4 sm:grid-cols-2 sm:items-end">
            <label>
              Monthly default limit
              <Input
                name="limit"
                inputMode="numeric"
                defaultValue={config.monthly_limit}
              />
            </label>
            <label>
              <input
                type="checkbox"
                name="enabled"
                value="yes"
                defaultChecked={Boolean(config.agent_enabled)}
              />{" "}
              Agent enabled
            </label>
          </div>
        </WorkForm>
      </Section>
      <Section title="Members">
        {members.map((member) => (
          <div
            className="grid min-w-0 gap-2 border-b py-4 last:border-0 [&_small]:break-words [&_small]:text-muted-foreground"
            key={member.id}
          >
            <strong>{member.name || member.email}</strong>
            <small>
              {member.email} · {member.id}
            </small>
            <WorkForm action={changeMember} label="Save member">
              <input type="hidden" name="id" value={member.id} />
              <div className="grid gap-4 sm:grid-cols-2 sm:items-end">
                <label>
                  Role
                  <select name="role" defaultValue={member.role}>
                    <option>citizen</option>
                    <option>moderator</option>
                    <option>admin</option>
                  </select>
                </label>
                <label>
                  Allowance override
                  <Input
                    name="allowance"
                    inputMode="numeric"
                    defaultValue={member.allowance ?? ""}
                    placeholder="Default"
                  />
                </label>
              </div>
            </WorkForm>
          </div>
        ))}
      </Section>
      <Section title="Publish source notes">
        {notes.length ? (
          notes.map((note) => (
            <div
              className="grid min-w-0 gap-2 border-b py-4 last:border-0 [&_small]:break-words [&_small]:text-muted-foreground"
              key={note.id}
            >
              <strong>{note.title}</strong>
              <small>
                {note.guide} · {note.url}
              </small>
              <p>{note.body}</p>
              <div className="grid gap-4 sm:grid-cols-2 sm:items-end">
                <WorkForm action={reviewSource} label="Publish">
                  <input type="hidden" name="id" value={note.id} />
                  <input type="hidden" name="status" value="published" />
                </WorkForm>
                <WorkForm action={reviewSource} label="Withdraw">
                  <input type="hidden" name="id" value={note.id} />
                  <input type="hidden" name="status" value="withdrawn" />
                </WorkForm>
              </div>
            </div>
          ))
        ) : (
          <p>No source notes are waiting for review.</p>
        )}
      </Section>
    </WorkPage>
  );
}
