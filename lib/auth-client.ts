"use client";

import { useEffect, useState } from "react";
import type { Locale } from "./locale";

export type Citizen = { name: string; email: string; image?: string | null };
type Session = { user: Citizen } | null;

// Public pages stay static. Fetch only the profile, never the underlying tokens.
export function useSession() {
  const [data, setData] = useState<Session>();
  useEffect(() => {
    let active = true;
    let pending = false;
    async function refresh() {
      if (pending) return;
      pending = true;
      try {
        const response = await fetch("/api/auth/session", {
          cache: "no-store", signal: AbortSignal.timeout(15000),
        });
        const session = response.ok ? await response.json() : null;
        if (active) setData(session);
      } catch {
        if (active) setData(null);
      } finally {
        pending = false;
      }
    }
    void refresh();
    window.addEventListener("focus", refresh);
    window.addEventListener("pageshow", refresh);
    return () => {
      active = false;
      window.removeEventListener("focus", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, []);
  return { data, isPending: data === undefined };
}

export async function startGoogle(locale: Locale, mode: "sign-in" | "sign-up") {
  const response = await fetch("/api/auth/google", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ locale, mode }),
    signal: AbortSignal.timeout(15000),
  });
  if (response.ok) {
    const { url } = await response.json();
    window.location.assign(url);
  }
  return response;
}

export function signOut() {
  return fetch("/api/auth/sign-out", { method: "POST", signal: AbortSignal.timeout(15000) });
}
