import "server-only";

import { betterAuth, type BetterAuthOptions } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { Pool } from "pg";

// Shared by the Next.js handler and the migration run directly by Node.
export function authOptions() {
  const {
    BETTER_AUTH_URL: baseURL,
    BETTER_AUTH_SECRET: secret,
    DATABASE_URL: connectionString,
    GOOGLE_CLIENT_ID: clientId,
    GOOGLE_CLIENT_SECRET: clientSecret,
  } = process.env;
  if (!baseURL || !secret || secret.length < 32 || !connectionString || !clientId || !clientSecret) {
    throw new Error("Missing citizen auth settings or BETTER_AUTH_SECRET shorter than 32 characters.");
  }
  const url = new URL(baseURL);
  const local = url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname);
  if (url.origin !== baseURL || (url.protocol !== "https:" && !local)) {
    throw new Error("BETTER_AUTH_URL must be an HTTPS origin or a local development origin.");
  }

  const database = new Pool({ connectionString, max: 5, connectionTimeoutMillis: 5000 });
  database.on("error", () => console.error("Citizen database connection interrupted."));
  return {
    appName: "FERBEX",
    baseURL,
    secret,
    database,
    socialProviders: { google: { clientId, clientSecret, includeGrantedScopes: false } },
    user: {
      additionalFields: {
        role: { type: "string", defaultValue: "citizen", input: false },
      },
    },
    account: {
      accountLinking: { enabled: false },
      updateAccountOnSignIn: false,
    },
    // We only need Google's stable account ID after sign-in.
    databaseHooks: {
      account: {
        create: {
          before: async () => ({
            data: { accessToken: null, refreshToken: null, idToken: null },
          }),
        },
      },
    },
    rateLimit: { enabled: true, storage: "database" },
    advanced: { cookiePrefix: "ferbex", disableOriginCheck: false },
    hooks: {
      before: createAuthMiddleware(async ({ path, body }) => {
        // The website needs Google identity only. Never accept extra scopes from the browser.
        if (path === "/sign-in/social" && (body?.scopes || body?.additionalParams || body?.idToken)) {
          throw new APIError("BAD_REQUEST", { message: "Use the standard Google sign-in flow." });
        }
      }),
    },
  } satisfies BetterAuthOptions;
}

function createAuth() {
  return betterAuth(authOptions());
}

// Reuse the pool across development reloads. Public pages need no auth configuration.
const shared = globalThis as typeof globalThis & { ferbexAuth?: ReturnType<typeof createAuth> };
export function getAuth() {
  return shared.ferbexAuth ??= createAuth();
}
