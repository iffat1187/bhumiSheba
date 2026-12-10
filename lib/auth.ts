import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect, notFound } from "next/navigation";
import { betterAuth } from "better-auth";
import { getMigrations } from "better-auth/db/migration";
import { nextCookies } from "better-auth/next-js";
import { randomBytes } from "node:crypto";
import { db, roleOf } from "./store";

function configure() {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (
    process.env.NODE_ENV === "production" &&
    (!secret || secret.length < 32 || !process.env.BETTER_AUTH_URL)
  ) {
    throw new Error(
      "Set BETTER_AUTH_URL and a unique BETTER_AUTH_SECRET of at least 32 characters.",
    );
  }
  return betterAuth({
    appName: "VumiSheba",
    baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
    secret: secret || randomBytes(32).toString("base64url"),
    database: db(),
    advanced: { cookiePrefix: "vumicitizen" },
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 10,
      maxPasswordLength: 128,
    },
    rateLimit: { enabled: true, storage: "database" },
    plugins: [nextCookies()],
  });
}
let authPromise: Promise<ReturnType<typeof configure>> | undefined;
export function auth() {
  authPromise ??= (async () => {
    const instance = configure();
    const { runMigrations } = await getMigrations(instance.options);
    await runMigrations();
    return instance;
  })().catch((error) => {
    authPromise = undefined;
    throw error;
  });
  return authPromise;
}

export const currentUser = cache(async () => {
  const reqHeaders = await headers();
  const { api } = await auth();
  const session = await api.getSession({ headers: reqHeaders });
  if (!session) return null;
  const { id, email, name } = session.user;
  return { id, email, name, role: roleOf(id) };
});
export async function requireUser(next = "/app") {
  const user = await currentUser();
  if (!user) redirect("/sign-in?next=" + encodeURIComponent(next));
  return user;
}
export async function requireStaff(
  minimum: "moderator" | "admin" = "moderator",
) {
  const user = await requireUser(minimum === "admin" ? "/admin" : "/moderator");
  if (user.role === "citizen" || (minimum === "admin" && user.role !== "admin"))
    notFound();
  return user;
}
