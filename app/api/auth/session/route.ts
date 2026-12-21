import { citizenProfile, privateHeaders, routeAuth } from "@/lib/auth";

export async function GET() {
  try {
    const auth = await routeAuth();
    const { data, error } = await auth.getUser();
    const user = error ? null : citizenProfile(data.user);
    return Response.json(user ? { user } : null, { headers: privateHeaders });
  } catch {
    return Response.json(null, { headers: privateHeaders, status: 503 });
  }
}
