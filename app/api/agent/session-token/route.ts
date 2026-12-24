import { agentSessionConfig, requestAgentSession } from "@/lib/agent-session";
import { citizenProfile, privateHeaders, routeAuth, trustedOrigin } from "@/lib/auth";

function reply(body: object, status = 200) {
  return Response.json(body, { status, headers: privateHeaders });
}

export async function POST(request: Request) {
  if (!trustedOrigin(request)) return reply({ error: "origin" }, 403);
  const config = agentSessionConfig();
  if (!config) return reply({ error: "unavailable" }, 503);
  try {
    const auth = await routeAuth();
    const { data, error } = await auth.getUser();
    if (error || !data.user || !citizenProfile(data.user)) return reply({ error: "sign_in" }, 401);

    const reader = request.body?.getReader();
    if (!reader) return reply({ error: "invalid_request" }, 400);
    const bytes = new Uint8Array(128);
    let length = 0;
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      if (length + value.byteLength > bytes.byteLength) {
        await reader.cancel();
        return reply({ error: "invalid_request" }, 400);
      }
      bytes.set(value, length);
      length += value.byteLength;
    }
    const payload: unknown = JSON.parse(new TextDecoder().decode(bytes.subarray(0, length)));
    if (!payload || typeof payload !== "object" || Object.keys(payload).length !== 1 ||
        !("locale" in payload) || (payload.locale !== "bn" && payload.locale !== "en")) {
      return reply({ error: "invalid_request" }, 400);
    }
    const upstream = await requestAgentSession(config, data.user.id, payload.locale, request);
    if (upstream.status === 429) return reply({ error: "busy" }, 429);
    if (!upstream.ok) return reply({ error: "unavailable" }, 503);
    const { serverUrl, participantToken } = await upstream.json();
    if (typeof serverUrl !== "string" || !/^wss?:\/\//.test(serverUrl) ||
        typeof participantToken !== "string" || !participantToken) {
      return reply({ error: "unavailable" }, 503);
    }
    return reply({ serverUrl, participantToken });
  } catch (error) {
    return error instanceof SyntaxError
      ? reply({ error: "invalid_request" }, 400)
      : reply({ error: "unavailable" }, 503);
  }
}
