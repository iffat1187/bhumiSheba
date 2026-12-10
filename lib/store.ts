import { DatabaseSync } from "node:sqlite";
import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";

export type Role = "citizen" | "moderator" | "admin";
let connection: DatabaseSync | undefined;

export function db() {
  if (connection) return connection;
  // The deployment creates this database on a persistent volume at runtime.
  const path = resolve(/* turbopackIgnore: true */ process.env.WEB_DB_PATH || ".data/citizen.sqlite");
  mkdirSync(dirname(path), { recursive: true });
  const sql = new DatabaseSync(path);
  sql.exec(`
    PRAGMA busy_timeout=5000;
    PRAGMA journal_mode=WAL;
    PRAGMA foreign_keys=ON;
    CREATE TABLE IF NOT EXISTS membership (
      user_id TEXT PRIMARY KEY, role TEXT NOT NULL DEFAULT 'citizen'
      CHECK(role IN ('citizen','moderator','admin')), allowance INTEGER CHECK(allowance>=0)
    );
    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY CHECK(id=1), monthly_limit INTEGER NOT NULL CHECK(monthly_limit>=0),
      agent_enabled INTEGER NOT NULL DEFAULT 1
    );
    INSERT OR IGNORE INTO settings(id,monthly_limit) VALUES(1,10);
    CREATE TABLE IF NOT EXISTS reservations (
      id TEXT PRIMARY KEY, user_id TEXT NOT NULL, month TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS reservations_user_month ON reservations(user_id,month);
    CREATE TABLE IF NOT EXISTS tickets (
      id TEXT PRIMARY KEY, owner TEXT NOT NULL, category TEXT NOT NULL, subject TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'open', created TEXT NOT NULL, updated TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS tickets_owner_date ON tickets(owner,updated DESC);
    CREATE TABLE IF NOT EXISTS replies (
      id INTEGER PRIMARY KEY, ticket TEXT NOT NULL REFERENCES tickets(id), author TEXT NOT NULL,
      role TEXT NOT NULL, body TEXT NOT NULL, created TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS replies_ticket ON replies(ticket,id);
    CREATE TABLE IF NOT EXISTS source_notes (
      id TEXT PRIMARY KEY, guide TEXT NOT NULL, title TEXT NOT NULL, url TEXT NOT NULL, body TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'review', submitted_by TEXT NOT NULL, updated TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS staff_audit (
      id INTEGER PRIMARY KEY, actor TEXT NOT NULL, event TEXT NOT NULL, target TEXT NOT NULL, at TEXT NOT NULL
    );
  `);
  connection = sql;
  return sql;
}

export function atomic<T>(fn: () => T): T {
  const sql = db();
  sql.exec("BEGIN IMMEDIATE");
  try {
    const result = fn();
    sql.exec("COMMIT");
    return result;
  } catch (error) {
    sql.exec("ROLLBACK");
    throw error;
  }
}

export function roleOf(userId: string): Role {
  return (
    (db().prepare("SELECT role FROM membership WHERE user_id=?").get(userId)
      ?.role as Role) || "citizen"
  );
}

export function settings() {
  return db()
    .prepare("SELECT monthly_limit,agent_enabled FROM settings WHERE id=1")
    .get() as {
    monthly_limit: number;
    agent_enabled: number;
  };
}

export function usage(userId: string, now = new Date()) {
  const month = now.toISOString().slice(0, 7);
  const row = db()
    .prepare(
      `SELECT
    COALESCE((SELECT allowance FROM membership WHERE user_id=?),monthly_limit) AS 'limit',
    (SELECT count(*) FROM reservations WHERE user_id=? AND month=?) AS used
    FROM settings WHERE id=1`,
    )
    .get(userId, userId, month) as { used: number; limit: number };
  const resets = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1),
  ).toISOString();
  return { ...row, resets };
}

export function reserveUsage(userId: string): string | null {
  return atomic(() => {
    const now = new Date();
    const { used, limit } = usage(userId, now);
    if (used >= limit || !settings().agent_enabled) return null;
    const id = randomUUID();
    db()
      .prepare("INSERT INTO reservations VALUES(?,?,?)")
      .run(id, userId, now.toISOString().slice(0, 7));
    return id;
  });
}

export function refundUsage(id: string) {
  db().prepare("DELETE FROM reservations WHERE id=?").run(id);
}

export interface SourceNote {
  id: string;
  guide: string;
  title: string;
  url: string;
  body: string;
  updated: string;
  status: string;
}
export function publishedNotes(slug?: string): SourceNote[] {
  const query =
    "SELECT id,guide,title,url,body,updated,status FROM source_notes WHERE status='published'";
  return (slug
    ? db()
        .prepare(query + " AND guide=? ORDER BY updated DESC")
        .all(slug)
    : db()
        .prepare(query + " ORDER BY updated DESC")
        .all()) as unknown as SourceNote[];
}

export interface Ticket {
  id: string;
  owner: string;
  category: string;
  subject: string;
  status: string;
  updated: string;
}
export interface Reply {
  id: number;
  ticket: string;
  author: string;
  role: Role;
  body: string;
  created: string;
}
export function canAccessTicket(
  ticket: Pick<Ticket, "owner"> | null | undefined,
  userId: string,
  role: Role,
) {
  return Boolean(ticket && (ticket.owner === userId || role !== "citizen"));
}
export function ticketsFor(owner?: string): Ticket[] {
  const rows = owner
    ? db()
        .prepare(
          "SELECT id,owner,category,subject,status,updated FROM tickets WHERE owner=? ORDER BY updated DESC",
        )
        .all(owner)
    : db()
        .prepare(
          "SELECT id,owner,category,subject,status,updated FROM tickets ORDER BY updated DESC",
        )
        .all();
  return rows as unknown as Ticket[];
}
export function ticketById(id: string): Ticket | null {
  return (
    (db()
      .prepare(
        "SELECT id,owner,category,subject,status,updated FROM tickets WHERE id=?",
      )
      .get(id) as Ticket | undefined) || null
  );
}
export function repliesFor(ticket: string): Reply[] {
  return db()
    .prepare(
      "SELECT id,ticket,author,role,body,created FROM replies WHERE ticket=? ORDER BY id",
    )
    .all(ticket) as unknown as Reply[];
}
export function pendingSourceNotes() {
  return db()
    .prepare(
      "SELECT id,guide,title,url,body,updated,status,submitted_by FROM source_notes WHERE status='review' ORDER BY updated DESC",
    )
    .all() as unknown as Array<SourceNote & { submitted_by: string }>;
}
export function audit(actor: string, event: string, target: string) {
  db()
    .prepare("INSERT INTO staff_audit(actor,event,target,at) VALUES(?,?,?,?)")
    .run(actor, event, target, new Date().toISOString());
}
