import { NextResponse, type NextRequest } from "next/server";
import { createAuth, isSessionCookie } from "@/lib/supabase";

export async function proxy(request: NextRequest) {
  if (!request.cookies.getAll().some(({ name }) => isSessionCookie(name))) {
    return NextResponse.next();
  }
  let response = NextResponse.next();
  try {
    const auth = createAuth({
      getAll: () => request.cookies.getAll(),
      setAll(changes, headers) {
        // The current render and the next browser request need the same session.
        for (const { name, value } of changes) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of changes) response.cookies.set(name, value, options);
        for (const [key, value] of Object.entries(headers)) response.headers.set(key, value);
      },
    });
    await auth.getClaims();
  } catch {
    // The protected page verifies the citizen independently and fails closed.
  }
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  matcher: ["/agent", "/en/agent", "/sign-in", "/en/sign-in", "/sign-up", "/en/sign-up"],
};
