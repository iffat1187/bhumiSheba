import Link from "next/link";
import { Input } from "@/components/ui/input";
import { requireUser } from "@/lib/auth";
import { profile, deletionRequest } from "@/lib/account-actions";
import { Section, WorkPage } from "@/components/work-sections";
import { WorkForm } from "@/components/work-form";

export default async function Account() {
  const user = await requireUser("/account");
  return (
    <WorkPage
      title="Your account"
      description="Manage the identity and privacy of your citizen workspace."
    >
      <Section title="Profile">
        <WorkForm action={profile} label="Save name">
          <label>
            Your name
            <Input
              name="name"
              defaultValue={user.name}
              maxLength={100}
              required
            />
          </label>
          <p>
            {user.email} · {user.role}
          </p>
          <small>
            Account ID <code>{user.id}</code>
          </small>
        </WorkForm>
      </Section>
      <Section title="Privacy and account deletion">
        <p>
          Remove individual conversations from{" "}
          <Link href="/app/history">your history</Link>. To request removal of
          your account and associated data, send a private request to FERBEX.
          You can follow the response in your support tickets.
        </p>
        <WorkForm action={deletionRequest} label="Request account deletion">
          <label>
            <input type="checkbox" name="confirm" value="yes" required />I want
            FERBEX to review a deletion request for this account.
          </label>
        </WorkForm>
      </Section>
    </WorkPage>
  );
}
