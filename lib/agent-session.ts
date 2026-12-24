import "server-only";
import { createHash, createHmac, randomBytes } from "node:crypto";
import { isIP } from "node:net";

const tokenPath = "/api/citizen/session-token";

export function agentSessionConfig() {
  const base = process.env.AGENT_SESSION_API_URL;
  const keyId = process.env.AGENT_SESSION_KEY_ID;
  const secret = process.env.AGENT_SESSION_SIGNING_SECRET;
  if (!base || !keyId || !secret) return null;
  try {
    const url = new URL(tokenPath, base);
    if (url.protocol !== "https:" && !(url.protocol === "http:" &&
        ["localhost", "127.0.0.1"].includes(url.hostname))) return null;
    return { url, keyId, secret };
  } catch {
    return null;
  }
}

export function requestAgentSession(
  config: NonNullable<ReturnType<typeof agentSessionConfig>>, userId: string, locale: "bn" | "en",
  request: Request,
) {
  const { url, keyId, secret } = config;
  const issuer = process.env.SUPABASE_URL ?? "";
  const subject = createHash("sha256").update(JSON.stringify([issuer, userId])).digest("hex");
  const ip = process.env.VERCEL === "1" ? request.headers.get("x-vercel-forwarded-for")?.trim() : undefined;
  const source = ip && isIP(ip) ? createHmac("sha256", secret).update("source:" + ip).digest("hex") : undefined;
  const body = JSON.stringify({ subject, locale, source });
  const timestamp = String(Math.floor(Date.now() / 1000));
  const nonce = randomBytes(16).toString("hex");
  const digest = createHash("sha256").update(body).digest("hex");
  const signed = ["bhumisheba-agent-v1", keyId, "POST", tokenPath, timestamp, nonce, digest].join("\n");
  return fetch(url, {
    method: "POST",
    body,
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(8000),
    headers: {
      "Content-Type": "application/json",
      "X-Agent-Key-Id": keyId,
      "X-Agent-Timestamp": timestamp,
      "X-Agent-Nonce": nonce,
      "X-Agent-Signature": createHmac("sha256", secret).update(signed).digest("hex"),
    },
  });
}
