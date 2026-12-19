import { getMigrations } from "better-auth/db/migration";
import { authOptions } from "../lib/auth.mts";

const options = authOptions();
try {
  const plan = await getMigrations(options);
  if (plan.schemaProblems.length) throw new Error(plan.schemaProblems.join("\n"));
  await plan.runMigrations();
  console.log("FERBEX citizen auth schema is up to date.");
} finally {
  await options.database.end();
}
