import { DatabaseSync } from "node:sqlite";
import { resolve } from "node:path";

const userId = process.argv[2];
if (!userId)
  throw new Error("Pass the account ID shown on the citizen's account page.");
const database = new DatabaseSync(
  resolve(process.env.WEB_DB_PATH || ".data/citizen.sqlite"),
);
database.exec("PRAGMA busy_timeout=5000; BEGIN IMMEDIATE");
try {
  const account = database
    .prepare("SELECT id FROM user WHERE id=?")
    .get(userId);
  if (!account)
    throw new Error("Account ID missing. Sign in and check the Account page.");
  database
    .prepare(
      "INSERT INTO membership(user_id,role) VALUES(?,'admin') ON CONFLICT(user_id) DO UPDATE SET role='admin'",
    )
    .run(userId);
  database
    .prepare(
      "INSERT INTO staff_audit(actor,event,target,at) VALUES('local-operator','bootstrap.admin',?,?)",
    )
    .run(userId, new Date().toISOString());
  database.exec("COMMIT");
  console.log("Administrator access granted to the specified account.");
} catch (error) {
  database.exec("ROLLBACK");
  throw error;
} finally {
  database.close();
}
