import { SignJWT } from "jose";
import { timingSafeEqual } from "node:crypto";
import { currentUser } from "@/lib/auth";
import { guides } from "@/lib/guides";
import { instructions } from "@/lib/agent-knowledge";
import { refundUsage, reserveUsage, settings, usage } from "@/lib/store";
import {
  claimVoice,
  conversation,
  lockChat,
  newConversation,
  removeConversation,
  saveExchange,
  saveVoiceTurn,
  turns,
  unlockChat,
  voiceIntent,
} from "@/lib/conversations";

const json = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
const fail = (message: string, status: number) =>
  json({ error: message }, status);
const limitError = () =>
  fail(
    "Your agent allowance is used up. Open Usage to see your next reset.",
    429,
  );
type Input = Record<string, unknown>;

function workerCall(request: Request, body: Input) {
  const expected = process.env.VOICE_WORKER_SECRET || "";
  const supplied =
    request.headers.get("authorization")?.replace(/^Bearer /, "") || "";
  const a = Buffer.from(expected),
    b = Buffer.from(supplied);
  if (a.length < 32 || a.length !== b.length || !timingSafeEqual(a, b))
    return fail("Unauthorized", 401);
  const id = typeof body.id === "string" ? body.id : "";
  const intent = voiceIntent(id);
  if (!intent) return fail("Unknown voice session", 404);
  if (body.action === "turn") {
    const { role, text } = body;
    if (
      (role !== "user" && role !== "assistant") ||
      typeof text !== "string" ||
      !text.trim() ||
      text.length > 4_000
    )
      return fail("Invalid transcript", 400);
    return saveVoiceTurn(id, role, text)
      ? json({ ok: true })
      : fail("Conversation unavailable", 404);
  }
  if (body.action === "failed") {
    if (intent.ready === 1) return fail("Conversation already started", 409);
    if (intent.reservation) refundUsage(intent.reservation);
    removeConversation(intent.owner, id);
    return json({ ok: true });
  }
  if (!settings().agent_enabled) return fail("The voice agent is paused.", 503);
  if (
    body.action !== "start" ||
    intent.ready ||
    Date.now() - intent.updated > 120_000
  )
    return fail("Session expired", 409);
  const context = instructions(intent.topic);
  const unit = reserveUsage(intent.owner);
  if (!unit) return limitError();
  if (!claimVoice(id, unit)) {
    refundUsage(unit);
    return fail("Session already claimed", 409);
  }
  return json({ instructions: context });
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ mode: string }> },
) {
  const { mode } = await params;
  if (!["worker", "voice", "text"].includes(mode))
    return fail("Unknown action", 404);
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return fail("Use JSON", 415);
  if (Number(request.headers.get("content-length")) > 16_384)
    return fail("Question is too long", 413);
  if (
    mode !== "worker" &&
    request.headers.get("origin") !==
      new URL(process.env.BETTER_AUTH_URL || request.url).origin
  )
    return fail("Reload this page before continuing.", 403);
  let body: Input;
  try {
    const text = await request.text();
    if (text.length > 16_384) return fail("Question is too long", 413);
    const value: unknown = JSON.parse(text);
    if (!value || typeof value !== "object" || Array.isArray(value))
      return fail("Invalid request", 400);
    body = value as Input;
  } catch {
    return fail("Invalid request", 400);
  }
  if (mode === "worker") return workerCall(request, body);
  const user = await currentUser();
  if (!user) return fail("Sign in again to use your agent.", 401);
  if (!settings().agent_enabled)
    return fail(
      "The agent is paused. You can still browse guides or open a help ticket.",
      503,
    );
  const guide = guides.find((g) => g.slug === body.topic);
  const topic = guide?.slug || "";
  if (mode === "voice") {
    const {
      LIVEKIT_URL: url,
      LIVEKIT_API_KEY: key,
      LIVEKIT_API_SECRET: secret,
      VOICE_WORKER_SECRET,
    } = process.env;
    if (
      !url ||
      !key ||
      !secret ||
      !VOICE_WORKER_SECRET ||
      VOICE_WORKER_SECRET.length < 32
    )
      return fail(
        "Voice is offline. Type your question or browse the guides.",
        503,
      );
    const allowance = usage(user.id);
    if (allowance.used >= allowance.limit) return limitError();
    const id = newConversation(
      user.id,
      "voice",
      topic,
      guide?.title || "Voice conversation",
    );
    const token = await new SignJWT({
      name: "Citizen",
      video: {
        room: "citizen-" + id,
        roomJoin: true,
        canPublish: true,
        canPublishSources: ["microphone"],
        canPublishData: true,
        canSubscribe: true,
      },
      roomConfig: {
        emptyTimeout: 60,
        departureTimeout: 10,
        maxParticipants: 2,
        agents: [{ agentName: "ferbex-citizen" }],
      },
    })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuer(key)
      .setSubject("participant-" + id)
      .setIssuedAt()
      .setExpirationTime("90s")
      .sign(new TextEncoder().encode(secret));
    return json({ token, url });
  }
  const question =
    typeof body.question === "string" ? body.question.trim() : "";
  if (!question || question.length > 2000)
    return fail("Enter a question of up to 2,000 characters.", 400);
  const key = process.env.OPENAI_API_KEY;
  if (!key)
    return fail(
      "AI replies are offline. Browse a land guide or open a support ticket.",
      503,
    );
  let id: string;
  let activeTopic = topic;
  if (body.id !== undefined) {
    const chat =
      typeof body.id === "string" ? conversation(user.id, body.id) : null;
    if (!chat || chat.kind !== "text")
      return fail("Conversation unavailable.", 404);
    id = chat.id;
    activeTopic = chat.topic;
  } else id = newConversation(user.id, "text", topic, question);
  if (!lockChat(user.id, id))
    return fail("An answer is already on its way.", 409);
  let unit: string | null = null;
  try {
    unit = reserveUsage(user.id);
    if (!unit) return limitError();
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + key,
        "Content-Type": "application/json",
      },
      cache: "no-store",
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(45_000)]),
      body: JSON.stringify({
        model: process.env.TEXT_MODEL || "gpt-4.1-mini",
        max_completion_tokens: 900,
        messages: [
          { role: "system", content: instructions(activeTopic) },
          ...turns(user.id, id, 10).map((t) => ({
            role: t.role,
            content: t.text,
          })),
          { role: "user", content: question },
        ],
      }),
    });
    if (!response.ok) throw new Error("Provider unavailable");
    const payload = await response.json();
    const answer = payload.choices?.[0]?.message?.content;
    if (typeof answer !== "string" || !answer.trim() || request.signal.aborted)
      throw new Error("Reply unavailable");
    saveExchange(user.id, id, question, answer);
    return json({ id, answer, usage: usage(user.id) });
  } catch {
    if (unit) refundUsage(unit);
    return fail(
      "Your question could not be answered. Your allowance has been restored.",
      503,
    );
  } finally {
    unlockChat(user.id, id);
  }
}
