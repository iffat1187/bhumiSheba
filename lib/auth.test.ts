// @vitest-environment node
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { POST as start } from "@/app/api/auth/google/route";
import { GET as callback } from "@/app/auth/callback/route";
import { GET as session } from "@/app/api/auth/session/route";
import { POST as logout } from "@/app/api/auth/sign-out/route";
import { currentCitizen, flowCookie } from "./auth";
import { isSessionCookie } from "./supabase";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ cookies: async () => jar }));

const values = new Map<string, string>();
const jar = {
  getAll: () => Array.from(values, ([name, value]) => ({ name, value })),
  get: (name: string) => values.has(name) ? { value: values.get(name) } : undefined,
  set: vi.fn((name: string, value: string, options: { maxAge?: number }) => {
    if (options.maxAge === 0) values.delete(name);
    else values.set(name, value);
  }),
  delete: (name: string) => values.delete(name),
};
const origin = "https://bhumisheba.vercel.app";
const project = "https://example.supabase.co";
const signIn = (body: object = { locale: "bn", mode: "sign-in" }, from = origin) =>
  new Request(origin + "/api/auth/google", {
    method: "POST", headers: { origin: from, "content-type": "application/json" }, body: JSON.stringify(body),
  });
const finish = (query: string) => callback(new Request(origin + "/auth/callback?" + query));
const user = {
  id: "citizen", email: "citizen@example.com", email_confirmed_at: "2026-01-01T00:00:00Z",
  app_metadata: { provider: "google" },
  user_metadata: { full_name: "Test Citizen", avatar_url: "https://lh3.googleusercontent.com/photo" },
};

function tokenResponse() {
  const payload = Buffer.from(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600 })).toString("base64url");
  return Response.json({
    access_token: "e30." + payload + ".dGVzdA", refresh_token: "test-refresh", expires_in: 3600,
    token_type: "bearer", user, provider_token: "unused-google-token",
  });
}

beforeEach(() => {
  values.clear();
  vi.stubEnv("VERCEL", "1");
  vi.stubEnv("SUPABASE_URL", project);
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "sb_publishable_test");
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Unexpected external request")));
});

afterEach(() => {
  vi.clearAllMocks();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it("fails closed with missing configuration, foreign callers and arbitrary destinations", async () => {
  expect((await start(signIn({}, "https://untrusted.example"))).status).toBe(403);
  expect((await logout(signIn({}, "https://untrusted.example"))).status).toBe(403);
  expect((await start(signIn({ locale: "en", mode: "sign-in", next: "//untrusted.example" }))).status).toBe(400);
  expect((await start(signIn({ locale: "bn", mode: "sign-up", scopes: ["drive"] }))).status).toBe(400);
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "");
  expect((await start(signIn())).status).toBe(503);
  expect(await currentCitizen()).toBeNull();
  values.set(flowCookie, "//untrusted.example");
  expect((await finish("code=bad")).headers.get("location")).toBe("/sign-in?error=invalid_code");
  expect(fetch).not.toHaveBeenCalled();
});

it("preserves the entry screen on cancellation without forwarding provider details", async () => {
  await start(signIn({ locale: "en", mode: "sign-up" }));
  const pending = jar.set.mock.calls.filter(([name]) => name.endsWith("-code-verifier"));
  expect(pending.length).toBeGreaterThan(0);
  expect(pending.every(([, , options]) => options.maxAge === 600)).toBe(true);
  values.set("other-site-code-verifier", "unrelated");
  const cancelled = await finish("error=access_denied&error_description=private");
  expect(cancelled.headers.get("location")).toBe("/en/sign-up?error=access_denied");
  expect(values.has(flowCookie)).toBe(false);
  expect(Array.from(values.keys())).toEqual(["other-site-code-verifier"]);
  expect(await currentCitizen()).toBeNull();
  expect(fetch).not.toHaveBeenCalled();
});

it("rejects an expired code without exposing the upstream error", async () => {
  await start(signIn());
  vi.mocked(fetch).mockResolvedValueOnce(Response.json({ message: "expired code" }, { status: 400 }));
  expect((await finish("code=expired")).headers.get("location")).toBe("/sign-in?error=invalid_code");
  expect(values.size).toBe(0);
  expect(await currentCitizen()).toBeNull();
});

it("never writes the Google token or an unverified session when the user check fails", async () => {
  await start(signIn());
  vi.mocked(fetch).mockResolvedValueOnce(tokenResponse())
    .mockResolvedValueOnce(Response.json({ message: "invalid user" }, { status: 401 }));
  expect((await finish("code=example-code")).headers.get("location")).toBe("/sign-in?error=invalid_code");
  expect(jar.set.mock.calls.some(([name]) => isSessionCookie(name))).toBe(false);
  expect(await currentCitizen()).toBeNull();
});

it.each([["bn", "sign-in", "/agent"], ["en", "sign-up", "/en/agent"]])(
  "exchanges a PKCE code for a private %s session via %s, then signs out",
  async (locale, mode, destination) => {
    const result = await start(signIn({ locale, mode }));
    expect(result.status).toBe(200);
    const url = new URL((await result.json()).url);
    expect(url.origin + url.pathname).toBe(project + "/auth/v1/authorize");
    expect(url.searchParams.get("provider")).toBe("google");
    expect(url.searchParams.get("redirect_to")).toBe(origin + "/auth/callback");
    expect(url.searchParams.get("code_challenge_method")?.toLowerCase()).toBe("s256");
    expect(url.searchParams.has("code_challenge")).toBe(true);
    expect(jar.set).toHaveBeenCalledWith(expect.stringContaining("code-verifier"), expect.any(String),
      expect.objectContaining({ httpOnly: true, sameSite: "lax" }));
    const calls: string[] = [];
    vi.mocked(fetch).mockImplementation(async (input, init) => {
      const target = new URL(String(input));
      calls.push(target.pathname + target.search);
      if (target.pathname === "/auth/v1/token") {
        const body = JSON.parse(String(init?.body));
        expect(body.auth_code).toBe("example-code");
        expect(body.code_verifier).toBeTruthy();
        return tokenResponse();
      }
      if (target.pathname === "/auth/v1/user") return Response.json(user);
      if (target.pathname === "/auth/v1/logout") return new Response(null, { status: 204 });
      throw new Error("Unexpected endpoint");
    });
    const response = await finish("code=example-code&next=https://untrusted.example");
    expect(response.headers.get("location")).toBe(destination);
    expect(Array.from(values.keys()).every(isSessionCookie)).toBe(true);
    expect(response.headers.get("cache-control")).toContain("no-store");
    expect(calls).toContain("/auth/v1/token?grant_type=pkce");
    const writes = jar.set.mock.calls.filter(([name]) => isSessionCookie(name));
    expect(writes).toHaveLength(1);
    expect(Buffer.from(writes[0][1].replace(/^base64-/, ""), "base64url").toString()).not.toContain("unused-google-token");
    const profile = { email: user.email, name: "Test Citizen", image: user.user_metadata.avatar_url };
    expect(await currentCitizen()).toEqual(profile);
    expect(await (await session()).json()).toEqual({ user: profile });
    expect((await logout(signIn())).status).toBe(204);
    expect(calls).toContain("/auth/v1/logout?scope=local");
    expect(await currentCitizen()).toBeNull();
  },
);
