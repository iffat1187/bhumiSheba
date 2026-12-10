import { randomUUID } from "node:crypto";
import { db, atomic } from "./store";

export type Turn = { role: "user" | "assistant"; text: string };
export type Conversation = {
  id: string;
  kind: "voice" | "text";
  title: string;
  topic: string;
  updated: number;
};
function database() {
  const sql = db();
  sql.exec(`
    CREATE TABLE IF NOT EXISTS conversation (
      id TEXT PRIMARY KEY, owner TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE,
      kind TEXT NOT NULL, title TEXT NOT NULL, topic TEXT NOT NULL,
      updated INTEGER NOT NULL, ready INTEGER NOT NULL DEFAULT 0,
      reservation TEXT, busy_until INTEGER NOT NULL DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS conversation_owner ON conversation(owner,updated DESC);
    CREATE TABLE IF NOT EXISTS conversation_turn (
      id INTEGER PRIMARY KEY, conversation TEXT NOT NULL REFERENCES conversation(id) ON DELETE CASCADE,
      role TEXT NOT NULL, text TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS turns_by_conversation ON conversation_turn(conversation,id);
  `);
  return sql;
}

export function conversations(user: string) {
  return database()
    .prepare(
      "SELECT id,kind,title,topic,updated FROM conversation WHERE owner=? AND ready=1 ORDER BY updated DESC LIMIT 100",
    )
    .all(user) as unknown as Conversation[];
}
export function conversation(user: string, id: string) {
  return database()
    .prepare(
      "SELECT id,kind,title,topic,updated FROM conversation WHERE id=? AND owner=?",
    )
    .get(id, user) as unknown as Conversation | undefined;
}
export function turns(user: string, id: string, limit = 100) {
  return database()
    .prepare(
      `SELECT t.role,t.text FROM conversation_turn t JOIN conversation c ON c.id=t.conversation
    WHERE c.owner=? AND c.id=? ORDER BY t.id DESC LIMIT ?`,
    )
    .all(user, id, limit)
    .reverse() as unknown as Turn[];
}
export function removeConversation(user: string, id: string) {
  database()
    .prepare("DELETE FROM conversation WHERE owner=? AND id=?")
    .run(user, id);
}
export function newConversation(
  owner: string,
  kind: "voice" | "text",
  topic: string,
  title: string,
) {
  const now = Date.now();
  const sql = database();
  sql
    .prepare(
      "DELETE FROM conversation WHERE ready=0 AND updated<? AND busy_until<?",
    )
    .run(now - 180_000, now);
  const id = randomUUID();
  sql
    .prepare(
      "INSERT INTO conversation(id,owner,kind,title,topic,updated) VALUES(?,?,?,?,?,?)",
    )
    .run(id, owner, kind, title.slice(0, 100), topic, now);
  return id;
}
export function lockChat(owner: string, id: string) {
  return (
    database()
      .prepare(
        "UPDATE conversation SET busy_until=? WHERE owner=? AND id=? AND kind='text' AND busy_until<?",
      )
      .run(Date.now() + 65_000, owner, id, Date.now()).changes === 1
  );
}
export function unlockChat(owner: string, id: string) {
  database()
    .prepare("UPDATE conversation SET busy_until=0 WHERE owner=? AND id=?")
    .run(owner, id);
}
export function saveExchange(
  owner: string,
  id: string,
  question: string,
  answer: string,
) {
  const sql = database();
  atomic(() => {
    if (!conversation(owner, id)) throw new Error("Conversation closed");
    const insert = sql.prepare(
      "INSERT INTO conversation_turn(conversation,role,text) VALUES(?,?,?)",
    );
    insert.run(id, "user", question);
    insert.run(id, "assistant", answer);
    sql
      .prepare("UPDATE conversation SET ready=1,updated=? WHERE id=?")
      .run(Date.now(), id);
  });
}
export function voiceIntent(id: string) {
  return database()
    .prepare(
      "SELECT owner,topic,reservation,ready,updated FROM conversation WHERE id=? AND kind='voice'",
    )
    .get(id) as
    | {
        owner: string;
        topic: string;
        reservation: string | null;
        ready: number;
        updated: number;
      }
    | undefined;
}
export function claimVoice(id: string, reservation: string) {
  return (
    database()
      .prepare(
        "UPDATE conversation SET ready=2,reservation=?,updated=? WHERE id=? AND ready=0 AND updated>?",
      )
      .run(reservation, Date.now(), id, Date.now() - 120_000).changes === 1
  );
}

export function saveVoiceTurn(id: string, role: Turn["role"], text: string) {
  const sql = database();
  return atomic(() => {
    const updated = sql
      .prepare(
        "UPDATE conversation SET ready=1,updated=? WHERE id=? AND kind='voice' AND reservation IS NOT NULL",
      )
      .run(Date.now(), id);
    if (!updated.changes) return false;
    sql
      .prepare(
        "INSERT INTO conversation_turn(conversation,role,text) VALUES(?,?,?)",
      )
      .run(id, role, text);
    return true;
  });
}
