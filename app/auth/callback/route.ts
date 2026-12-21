import { cookies } from "next/headers";
import { citizenProfile, flowCookie, privateHeaders, routeAuth } from "@/lib/auth";
import { isVerifierCookie } from "@/lib/supabase";

async function redirectTo(path: string) {
  // This site has one active login flow. Also clear the SDK's verifier slots
  // when the user cancels and there is no token exchange to clean them up.
  const jar = await cookies();
  jar.delete(flowCookie);
  for (const { name } of jar.getAll()) {
    if (isVerifierCookie(name)) jar.delete(name);
  }
  return new Response(null, { status: 303, headers: { ...privateHeaders, Location: path } });
}

export async function GET(request: Request) {
  const jar = await cookies();
  const entry = jar.get(flowCookie)?.value;
  if (!entry || !/^\/(?:en\/)?sign-(?:in|up)$/.test(entry)) {
    return redirectTo("/sign-in?error=invalid_code");
  }
  const params = new URL(request.url).searchParams;
  const code = params.get("code");
  if (params.has("error") || !code) {
    return redirectTo(entry + (params.get("error") === "access_denied" ? "?error=access_denied" : "?error=invalid_code"));
  }
  try {
    // The exchange can include Google API tokens. Consume the PKCE verifier
    // but keep that first session out of cookies, even if verification fails.
    const auth = await routeAuth({ persistSession: false });
    const { data, error } = await auth.exchangeCodeForSession(code);
    if (!error && data.session && citizenProfile(data.user)) {
      const { access_token, refresh_token } = data.session;
      const session = await routeAuth();
      const result = await session.setSession({ access_token, refresh_token });
      if (result.error) throw result.error;
      return redirectTo(entry.startsWith("/en/") ? "/en/agent" : "/agent");
    }
    if (data.session) await auth.signOut({ scope: "local" });
  } catch {
    // Never echo OAuth codes or upstream error descriptions into the UI.
  }
  return redirectTo(entry + "?error=invalid_code");
}
