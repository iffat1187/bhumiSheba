import "server-only";
import { cookies } from "next/headers";
import type { User } from "@supabase/supabase-js";
import { createAuth, flowLifetime, isSessionCookie, isVerifierCookie } from "./supabase";

export const privateHeaders = {
  "Cache-Control": "private, no-store",
  "Referrer-Policy": "no-referrer",
};

export const flowCookie = "ferbex-access";

// Do not derive OAuth destinations from forwarded hosts or user input.
export function trustedOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (origin !== new URL(request.url).origin) return null;
  if (origin === "https://bhumisheba.vercel.app") return origin;
  if (!process.env.VERCEL && origin === "http://localhost:3000") return origin;
  return null;
}

export async function routeAuth({ persistSession = true } = {}) {
  const jar = await cookies();
  return createAuth({
    getAll: () => jar.getAll(),
    setAll: (changes) => {
      for (const { name, value, options } of changes) {
        if (!persistSession && isSessionCookie(name)) continue;
        const temporary = isVerifierCookie(name) && options.maxAge !== 0;
        jar.set(name, value, temporary ? { ...options, maxAge: flowLifetime } : options);
      }
    },
  });
}

export function citizenProfile(user: User | null) {
  if (!user?.email || !user.email_confirmed_at || user.app_metadata.provider !== "google") return null;
  const { full_name, avatar_url } = user.user_metadata;
  const name = typeof full_name === "string" && full_name.trim() ? full_name.trim() : user.email;
  const image = typeof avatar_url === "string" && /^https:\/\/[a-z0-9-]+\.googleusercontent\.com\//i.test(avatar_url)
    ? avatar_url : null;
  return { name, email: user.email, image };
}

export async function currentCitizen() {
  const jar = await cookies();
  try {
    // Proxy persists refreshed cookies for Server Components. Always verify
    // the user here too, including on requests which bypass the proxy.
    const auth = createAuth({ getAll: () => jar.getAll(), setAll: () => {} });
    const { data, error } = await auth.getUser();
    return error ? null : citizenProfile(data.user);
  } catch {
    return null;
  }
}
