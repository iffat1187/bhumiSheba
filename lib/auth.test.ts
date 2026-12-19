// @vitest-environment node
import { randomBytes } from "node:crypto";
import { betterAuth } from "better-auth";
import { memoryAdapter } from "better-auth/adapters/memory";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { GET, POST } from "@/app/api/auth/[...all]/route";
import { authOptions } from "./auth.mts";

vi.mock("server-only", () => ({}));

const origin = "http://localhost:3000";
const signIn = (extra = {}) => new Request(origin + "/api/auth/sign-in/social", {
  method: "POST",
  headers: { origin, "content-type": "application/json" },
  body: JSON.stringify({ provider: "google", callbackURL: "/agent", ...extra }),
});

beforeEach(() => {
  vi.stubEnv("BETTER_AUTH_URL", origin);
  vi.stubEnv("BETTER_AUTH_SECRET", randomBytes(36).toString("base64url"));
  vi.stubEnv("GOOGLE_CLIENT_ID", "example.apps.googleusercontent.com");
  vi.stubEnv("GOOGLE_CLIENT_SECRET", "test-only");
  vi.stubEnv("DATABASE_URL", "postgresql://localhost/test");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

it("keeps the auth API closed when the server is unconfigured", async () => {
  vi.stubEnv("BETTER_AUTH_SECRET", "");
  expect((await POST(signIn())).status).toBe(503);
  vi.stubEnv("BETTER_AUTH_SECRET", "too-short");
  expect(() => authOptions()).toThrow(/BETTER_AUTH_SECRET/);
});

it("does not expose password sign-up or Google token endpoints", async () => {
  for (const path of ["sign-up/email", "get-access-token", "link-social"]) {
    expect((await POST(new Request(origin + "/api/auth/" + path, { method: "POST" }))).status).toBe(404);
  }
  expect((await GET(new Request(origin + "/api/auth/list-accounts"))).status).toBe(404);
});

async function setup() {
  const options = authOptions();
  await options.database.end();
  const records = { user: [], session: [], account: [], verification: [], rateLimit: [] };
  const auth = betterAuth({ ...options, database: memoryAdapter(records), logger: { disabled: true } });
  return { auth, records };
}

it("rejects cross-site redirects and extra Google permissions", async () => {
  const { auth } = await setup();
  const external = await auth.handler(signIn({ callbackURL: "https://other.example/" }));
  expect(external.status).toBe(403);
  const extra = await auth.handler(signIn({ scopes: ["https://www.googleapis.com/auth/drive"] }));
  expect(extra.status).toBe(400);
});

it("returns to sign-up without a session when the server cannot reach Google", async () => {
  const { auth, records } = await setup();
  const [google] = (await auth.$context).socialProviders;
  vi.spyOn(google, "validateAuthorizationCode").mockRejectedValue(
    new TypeError("fetch failed", { cause: { code: "EACCES" } }),
  );
  const start = await auth.handler(signIn({ errorCallbackURL: "/sign-up" }));
  const state = new URL((await start.json()).url).searchParams.get("state");
  const callback = new URL("/api/auth/callback/google", origin);
  callback.search = new URLSearchParams({ state: state!, code: "test-code" }).toString();
  const result = await auth.handler(new Request(callback, {
    headers: { cookie: start.headers.get("set-cookie")!.split(";")[0] },
  }));
  expect(result.headers.get("location")).toBe("/sign-up?error=invalid_code");
  expect(records.user).toHaveLength(0);
  expect(records.session).toHaveLength(0);
});

it("creates one citizen for repeat Google sign-ins and revokes each session on sign-out", async () => {
  const { auth, records } = await setup();
  const [google] = (await auth.$context).socialProviders;
  vi.spyOn(google, "validateAuthorizationCode").mockResolvedValue({
    accessToken: "test-access", refreshToken: "test-refresh", idToken: "test-id",
  });
  vi.spyOn(google, "getUserInfo").mockResolvedValue({
    user: { name: "Test Citizen", email: "citizen@example.com", emailVerified: true },
    data: { sub: "test-google-account" },
  });

  for (let visit = 0; visit < 2; visit++) {
    const start = await auth.handler(signIn());
    const url = new URL((await start.json()).url);
    expect(url.origin).toBe("https://accounts.google.com");
    expect(url.searchParams.get("redirect_uri")).toBe(origin + "/api/auth/callback/google");
    expect(url.searchParams.get("scope")?.split(" ").sort()).toEqual(["email", "openid", "profile"]);
    expect(url.searchParams.get("code_challenge_method")).toBe("S256");
    const callback = new URL("/api/auth/callback/google", origin);
    callback.searchParams.set("state", url.searchParams.get("state")!);
    callback.searchParams.set("code", "test-code");
    const result = await auth.handler(new Request(callback, {
      headers: { cookie: start.headers.get("set-cookie")!.split(";")[0] },
    }));
    expect(result.headers.get("location")).toBe("/agent");
    const cookie = result.headers.getSetCookie().find(value => value.startsWith("ferbex.session_token="))!;
    expect(cookie).toContain("HttpOnly");
    const headers = { origin, cookie: cookie.split(";")[0] };
    const session = () => auth.api.getSession({ headers });
    expect((await session())?.user.role).toBe("citizen");
    expect(records.user).toHaveLength(1);
    expect(records.account).toMatchObject([{
      accountId: "test-google-account", accessToken: null, refreshToken: null, idToken: null,
    }]);
    const logout = await auth.handler(new Request(origin + "/api/auth/sign-out", { method: "POST", headers }));
    expect(logout.ok).toBe(true);
    expect(await session()).toBeNull();
  }
});
