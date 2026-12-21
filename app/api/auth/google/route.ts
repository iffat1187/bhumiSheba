import { cookies } from "next/headers";
import { flowCookie, privateHeaders, routeAuth, trustedOrigin } from "@/lib/auth";
import { cookieOptions, flowLifetime } from "@/lib/supabase";
import { localizedPath } from "@/lib/locale";

export async function POST(request: Request) {
  const origin = trustedOrigin(request);
  if (!origin) return new Response(null, { status: 403 });
  const body = await request.json().catch(() => null);
  if (!body || !["en", "bn"].includes(body.locale) || !["sign-in", "sign-up"].includes(body.mode)
    || Object.keys(body).length !== 2) return new Response(null, { status: 400 });
  try {
    const auth = await routeAuth();
    const { data, error } = await auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: origin + "/auth/callback", skipBrowserRedirect: true },
    });
    if (error || !data.url) return new Response(null, { status: error?.status === 429 ? 429 : 502 });
    // Keep both languages and both entry points on a single exact callback.
    (await cookies()).set(flowCookie, localizedPath(body.locale, "/" + body.mode), {
      ...cookieOptions, maxAge: flowLifetime,
    });
    return Response.json({ url: data.url }, { headers: privateHeaders });
  } catch {
    return new Response(null, { status: 503 });
  }
}
