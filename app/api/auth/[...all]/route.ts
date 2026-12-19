import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/lib/auth.mts";

// Keep the catch-all handler limited to the Google redirect and session lifecycle.
// New Better Auth endpoints require an explicit decision before becoming public.
const citizenRoutes = new Set([
  "/api/auth/sign-in/social",
  "/api/auth/callback/google",
  "/api/auth/get-session",
  "/api/auth/sign-out",
  "/api/auth/error",
]);

export const { GET, POST } = toNextJsHandler(async (request) => {
  if (!citizenRoutes.has(new URL(request.url).pathname)) {
    return new Response(null, { status: 404 });
  }

  let auth;
  try {
    auth = getAuth();
  } catch {
    return Response.json({ message: "Citizen sign-in is unavailable." }, { status: 503 });
  }
  return auth.handler(request);
});
