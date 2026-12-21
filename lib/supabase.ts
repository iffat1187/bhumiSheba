import "server-only";
import { createServerClient, type CookieMethodsServer } from "@supabase/ssr";

const sessionName = "ferbex-sb";
export const flowLifetime = 600;

export function isVerifierCookie(name: string) {
  return name.startsWith(sessionName + "-") && name.endsWith("-code-verifier");
}

// Supabase splits large sessions across numbered cookies. PKCE cookies use
// a different suffix and must remain available until the callback.
export function isSessionCookie(name: string) {
  return name === sessionName || name.startsWith(sessionName + ".");
}

export const cookieOptions = {
  httpOnly: true,
  secure: Boolean(process.env.VERCEL),
  sameSite: "lax",
  path: "/",
} as const;

// Each request needs its own PKCE verifier and session cookie store. Only
// server-side handlers call Supabase, so cookies can stay HttpOnly.
export function createAuth(cookies: CookieMethodsServer) {
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!url || !key?.startsWith("sb_publishable_")) {
    throw new Error("Supabase Auth is not configured");
  }
  return createServerClient(url, key, {
    cookies,
    cookieOptions: { ...cookieOptions, name: sessionName },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
  }).auth;
}
