// @vitest-environment node
import { createHash, createHmac } from "node:crypto";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { POST } from "./route";

const { getUser } = vi.hoisted(() => ({ getUser: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth", () => ({
  routeAuth: async () => ({ getUser }),
  citizenProfile: (user: object | null) => user,
  trustedOrigin: (request: Request) => request.headers.get("origin") === "http://localhost:3000",
  privateHeaders: { "Cache-Control": "private, no-store" },
}));

const secret = "test-only-secret-for-citizen-session";

function request(body: object, origin = "http://localhost:3000") {
  return new Request("http://localhost:3000/api/agent/session-token", {
    method: "POST", headers: { origin }, body: JSON.stringify(body),
  });
}

beforeEach(() => {
  vi.stubEnv("AGENT_SESSION_API_URL", "http://localhost:8000");
  vi.stubEnv("AGENT_SESSION_KEY_ID", "test-key");
  vi.stubEnv("AGENT_SESSION_SIGNING_SECRET", secret);
  getUser.mockResolvedValue({ data: { user: { id: "verified-citizen" } }, error: null });
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.resetAllMocks();
});

it("signs only the verified citizen and locale and returns room credentials with no caching", async () => {
  const upstream = vi.fn(async (url: URL, options: RequestInit) => {
    expect(url.href).toBe("http://localhost:8000/api/citizen/session-token");
    const headers = new Headers(options.headers);
    const body = String(options.body);
    expect(JSON.parse(body)).toEqual({ subject: expect.stringMatching(/^[a-f0-9]{64}$/), locale: "bn" });
    const canonical = [
      "bhumisheba-agent-v1", "test-key", "POST", url.pathname, headers.get("X-Agent-Timestamp"),
      headers.get("X-Agent-Nonce"), createHash("sha256").update(body).digest("hex"),
    ].join("\n");
    expect(headers.get("X-Agent-Signature")).toBe(createHmac("sha256", secret).update(canonical).digest("hex"));
    return Response.json({ serverUrl: "wss://example.test", participantToken: "test-room-token", extra: "discard" });
  });
  vi.stubGlobal("fetch", upstream);
  const response = await POST(request({ locale: "bn" }));
  expect(response.status).toBe(200);
  expect(response.headers.get("Cache-Control")).toContain("no-store");
  expect(await response.json()).toEqual({ serverUrl: "wss://example.test", participantToken: "test-room-token" });
  expect(upstream).toHaveBeenCalledTimes(1);
});

it("rejects cross-origin requests, client identity claims, and unauthenticated users", async () => {
  const upstream = vi.fn();
  vi.stubGlobal("fetch", upstream);
  expect((await POST(request({ locale: "bn" }, "https://example.test"))).status).toBe(403);
  expect((await POST(request({ locale: "bn", subject: "forged" }))).status).toBe(400);
  getUser.mockResolvedValue({ data: { user: null }, error: null });
  expect((await POST(request({ locale: "en" }))).status).toBe(401);
  expect(upstream).not.toHaveBeenCalled();
});
