import { authOptions } from "../lib/auth.mts";

const { baseURL, database } = authOptions();
if (baseURL !== "http://localhost:3000") {
  throw new Error("For the local auth preview, set BETTER_AUTH_URL=http://localhost:3000.");
}

let step = "PostgreSQL";
try {
  await database.query('SELECT 1 FROM "session" LIMIT 1');
  const options = { redirect: "error", signal: AbortSignal.timeout(10000) };
  step = "Google OAuth token endpoint";
  // An empty request tests the server's outbound POST without sending a code or credentials.
  const token = await fetch("https://oauth2.googleapis.com/token", {
    ...options, method: "POST", body: new URLSearchParams(),
  });
  if (token.status !== 400 || !(await token.json()).error) throw new Error("Unexpected OAuth response");
  step = "Google sign-in public keys";
  const keys = await fetch("https://www.googleapis.com/oauth2/v3/certs", options);
  if (!keys.ok || !(await keys.json()).keys?.length) throw new Error("Missing Google public keys");
  console.log("Local PostgreSQL and Google sign-in endpoints are reachable.");
} catch (error) {
  const code = error.cause?.code ?? error.code ?? error.name;
  console.error(`Auth preview check failed at ${step} (${code}).`);
  if (step !== "PostgreSQL") console.error("Run the preview in a terminal with outbound HTTPS access to Google.");
  process.exitCode = 1;
} finally {
  await database.end();
}
