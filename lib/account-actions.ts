"use server";
import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth, requireStaff, requireUser } from "./auth";
import { atomic, audit, canAccessTicket, db, type Ticket } from "./store";
type State = { error?: string; ok?: string };

function value(data: FormData, field: string, max = 250) {
  const raw = data.get(field);
  if (typeof raw !== "string") return "";
  const trimmed = raw.trim();
  return trimmed.length <= max ? trimmed : "";
}
function insertTicket(
  owner: string,
  subject: string,
  category: string,
  body: string,
) {
  const id = randomUUID(),
    time = new Date().toISOString();
  db()
    .prepare(
      "INSERT INTO tickets(id,owner,category,subject,created,updated) VALUES(?,?,?,?,?,?)",
    )
    .run(id, owner, category, subject, time, time);
  db()
    .prepare(
      "INSERT INTO replies(ticket,author,role,body,created) VALUES(?,?,'citizen',?,?)",
    )
    .run(id, owner, body, time);
  return id;
}

export async function logout() {
  await (await auth()).api.signOut({ headers: await headers() });
  redirect("/");
}
export async function profile(_: State, data: FormData): Promise<State> {
  await requireUser();
  const name = value(data, "name", 100);
  if (!name) return { error: "Enter a name of up to 100 characters." };
  await (
    await auth()
  ).api.updateUser({ headers: await headers(), body: { name } });
  revalidatePath("/account");
  return { ok: "Your name was updated." };
}
export async function deletionRequest(
  _: State,
  data: FormData,
): Promise<State> {
  const user = await requireUser("/account");
  if (data.get("confirm") !== "yes")
    return {
      error: "Confirm that you want FERBEX to review a deletion request.",
    };
  const id = atomic(() => {
    const existing = db()
      .prepare(
        "SELECT id FROM tickets WHERE owner=? AND category='Privacy request' AND status!='closed'",
      )
      .get(user.id);
    return existing
      ? String(existing.id)
      : insertTicket(
          user.id,
          "Delete my citizen account",
          "Privacy request",
          "Please review my request to delete my citizen account and its associated data.",
        );
  });
  redirect("/app/tickets/" + id);
}
export async function createTicket(_: State, data: FormData): Promise<State> {
  const user = await requireUser("/app/tickets");
  const subject = value(data, "subject", 140),
    body = value(data, "body", 4000),
    category = value(data, "category");
  if (
    !subject ||
    !body ||
    ![
      "Land guidance",
      "Account and usage",
      "Source correction",
      "Technical help",
    ].includes(category)
  ) {
    return {
      error:
        "Choose a category and enter a subject (140 characters) and a message (4,000 characters).",
    };
  }
  const id = atomic(() => insertTicket(user.id, subject, category, body));
  redirect("/app/tickets/" + id);
}
export async function reply(_: State, data: FormData): Promise<State> {
  const user = await requireUser(),
    id = value(data, "id"),
    body = value(data, "body", 4000);
  if (!body) return { error: "Enter a reply of up to 4,000 characters." };
  const sent = atomic(() => {
    const ticket = db()
      .prepare("SELECT * FROM tickets WHERE id=?")
      .get(id) as unknown as Ticket | undefined;
    if (
      !ticket ||
      !canAccessTicket(ticket, user.id, user.role) ||
      ticket.status === "closed"
    )
      return false;
    const time = new Date().toISOString();
    db()
      .prepare(
        "INSERT INTO replies(ticket,author,role,body,created) VALUES(?,?,?,?,?)",
      )
      .run(id, user.id, user.role, body, time);
    db()
      .prepare("UPDATE tickets SET updated=?,status=? WHERE id=?")
      .run(time, user.role === "citizen" ? "open" : "answered", id);
    return true;
  });
  if (!sent) return { error: "This ticket is closed or unavailable." };
  revalidatePath("/app/tickets/" + id);
  revalidatePath("/moderator");
  return { ok: "Reply sent." };
}
export async function ticketStatus(_: State, data: FormData): Promise<State> {
  const user = await requireStaff(),
    id = value(data, "id"),
    status = value(data, "status");
  if (!["open", "closed"].includes(status))
    return { error: "Choose a valid status." };
  const changed = atomic(() => {
    const result = db()
      .prepare("UPDATE tickets SET status=?,updated=? WHERE id=?")
      .run(status, new Date().toISOString(), id);
    if (result.changes) audit(user.id, "ticket." + status, id);
    return result.changes;
  });
  if (!changed) return { error: "Ticket unavailable." };
  revalidatePath("/moderator");
  revalidatePath("/app/tickets/" + id);
  return { ok: "Ticket updated." };
}
export async function configure(_: State, data: FormData): Promise<State> {
  const user = await requireStaff("admin");
  const raw = value(data, "limit", 5),
    amount = Number(raw);
  if (!/^\d+$/.test(raw) || amount > 10000)
    return { error: "Use a monthly limit from 0 to 10,000." };
  atomic(() => {
    db()
      .prepare("UPDATE settings SET monthly_limit=?,agent_enabled=? WHERE id=1")
      .run(amount, data.get("enabled") === "yes" ? 1 : 0);
    audit(user.id, "settings.update", "agent");
  });
  revalidatePath("/admin");
  return { ok: "Agent settings saved." };
}
export async function changeMember(_: State, data: FormData): Promise<State> {
  const user = await requireStaff("admin");
  const id = value(data, "id"),
    role = value(data, "role"),
    raw = value(data, "allowance", 10);
  if (
    !["citizen", "moderator", "admin"].includes(role) ||
    (raw && (!/^\d+$/.test(raw) || Number(raw) > 10000))
  )
    return { error: "Choose a valid role and allowance from 0 to 10,000." };
  if (user.id === id && role !== "admin")
    return { error: "Another administrator must change your role." };
  if (!db().prepare("SELECT id FROM user WHERE id=?").get(id))
    return { error: "Account unavailable." };
  atomic(() => {
    db()
      .prepare(
        `INSERT INTO membership(user_id,role,allowance) VALUES(?,?,?)
      ON CONFLICT(user_id) DO UPDATE SET role=excluded.role,allowance=excluded.allowance`,
      )
      .run(id, role, raw ? Number(raw) : null);
    audit(user.id, "membership.update", id);
  });
  revalidatePath("/admin");
  return { ok: "Role and allowance updated." };
}
export async function submitSource(_: State, data: FormData): Promise<State> {
  const user = await requireStaff();
  const title = value(data, "title", 140),
    raw = value(data, "url", 1200),
    body = value(data, "body", 1800),
    guide = value(data, "guide", 120);
  const { guides } = await import("./guides");
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return { error: "Enter a complete HTTPS source URL." };
  }
  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    !title ||
    !body ||
    !guides.some((g) => g.slug === guide)
  )
    return {
      error:
        "Choose a guide and supply a source title, HTTPS link, and review note.",
    };
  const id = randomUUID();
  atomic(() => {
    db()
      .prepare(
        "INSERT INTO source_notes(id,guide,title,url,body,submitted_by,updated) VALUES(?,?,?,?,?,?,?)",
      )
      .run(id, guide, title, url.href, body, user.id, new Date().toISOString());
    audit(user.id, "source.submit", id);
  });
  revalidatePath("/moderator");
  revalidatePath("/admin");
  return { ok: "Submitted for administrator review." };
}
export async function reviewSource(_: State, data: FormData): Promise<State> {
  const user = await requireStaff("admin");
  const id = value(data, "id"),
    status = value(data, "status");
  if (!["published", "withdrawn"].includes(status))
    return { error: "Choose a publication status." };
  const guide = atomic(() => {
    const row = db()
      .prepare("SELECT guide FROM source_notes WHERE id=?")
      .get(id);
    if (!row) return null;
    db()
      .prepare("UPDATE source_notes SET status=?,updated=? WHERE id=?")
      .run(status, new Date().toISOString(), id);
    audit(user.id, "source." + status, id);
    return String(row.guide);
  });
  if (!guide) return { error: "Source note unavailable." };
  revalidatePath("/guides/" + guide);
  revalidatePath("/sources");
  revalidatePath("/admin");
  revalidatePath("/moderator");
  return { ok: "Publication status updated." };
}
