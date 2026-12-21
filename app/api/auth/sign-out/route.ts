import { privateHeaders, routeAuth, trustedOrigin } from "@/lib/auth";

export async function POST(request: Request) {
  if (!trustedOrigin(request)) return new Response(null, { status: 403 });
  try {
    const auth = await routeAuth();
    const { error } = await auth.signOut({ scope: "local" });
    return new Response(null, { status: error ? 502 : 204, headers: privateHeaders });
  } catch {
    return new Response(null, { status: 503, headers: privateHeaders });
  }
}
