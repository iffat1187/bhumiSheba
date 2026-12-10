"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  ArrowUp,
  Copy,
  Mic,
  MicOff,
  Plus,
  Settings2,
  Share2,
  X,
} from "lucide-react";
import type { LocalAudioTrack, Room } from "livekit-client";
import type { Turn } from "@/lib/conversations";
import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupInput } from "@/components/ui/input-group";
import { VoiceOrb } from "./voice-orb";

type Phase = "idle" | "connecting" | "listening" | "speaking";
type Call = { request: AbortController; room?: Room; track?: LocalAudioTrack };
const stopCall = (call?: Call) => {
  call?.request.abort();
  call?.track?.stop();
  void call?.room?.disconnect();
};
const control =
  "size-11 rounded-full text-white hover:bg-[#3c3c3c] [&_svg]:size-[22px]";
const replyControl = "size-11 rounded-full text-[#bbb] hover:bg-[#3c3c3c]";
async function post<T>(
  mode: string,
  body: object,
  signal: AbortSignal,
): Promise<T> {
  const response = await fetch("/api/agent/" + mode, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Please try again.");
  return data;
}

export function AgentConsole({
  topic,
  topicTitle,
  initialId,
  initialTurns,
}: {
  topic: string;
  topicTitle?: string;
  initialId?: string;
  initialTurns: Turn[];
}) {
  const [turns, setTurns] = useState(initialTurns);
  const [id, setId] = useState(initialId);
  const [message, setMessage] = useState("");
  const [menu, setMenu] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [muted, setMuted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const call = useRef<Call | undefined>(undefined);
  const textRequest = useRef<AbortController | undefined>(undefined);
  const audio = useRef<HTMLDivElement>(null);
  const log = useRef<HTMLDivElement>(null);

  useEffect(
    () => () => {
      const active = call.current;
      call.current = undefined;
      stopCall(active);
      textRequest.current?.abort();
    },
    [],
  );
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [turns]);

  function end() {
    const active = call.current;
    call.current = undefined;
    stopCall(active);
    setPhase("idle");
    setMuted(false);
  }
  async function microphone() {
    if (busy) return;
    if (call.current) {
      const track = call.current.track;
      if (track && phase !== "connecting") {
        try {
          if (track.isMuted) await track.unmute();
          else await track.mute();
          setMuted(track.isMuted);
        } catch {
          setError("The microphone could not be changed.");
        }
      }
      return;
    }
    setError("");
    setNotice("");
    setMenu(false);
    setPhase("connecting");
    const active: Call = { request: new AbortController() };
    call.current = active;
    const isCurrent = () => call.current === active;
    try {
      const { createLocalAudioTrack, Room, RoomEvent, Track } = await import(
        "livekit-client"
      );
      if (!isCurrent()) return;
      active.track = await createLocalAudioTrack({
        echoCancellation: true,
        noiseSuppression: true,
      });
      if (!isCurrent()) {
        active.track.stop();
        return;
      }
      const { url, token } = await post<{ url: string; token: string }>(
        "voice",
        { topic },
        active.request.signal,
      );
      if (!isCurrent()) return;
      const room = new Room();
      active.room = room;
      let ready = false;
      let failed = false;
      const timeout = window.setTimeout(() => {
        if (!isCurrent() || ready) return;
        setError(
          "The voice agent did not join. Try again or type your question.",
        );
        end();
      }, 45_000);
      active.request.signal.addEventListener(
        "abort",
        () => window.clearTimeout(timeout),
        { once: true },
      );
      room.on(RoomEvent.TrackSubscribed, (track) => {
        if (!isCurrent() || track.kind !== Track.Kind.Audio) return;
        const element = track.attach();
        audio.current?.append(element);
        void room
          .startAudio()
          .catch(() => setNotice("Tap the orb to hear the agent."));
      });
      room.on(RoomEvent.TrackUnsubscribed, (track) =>
        track.detach().forEach((element) => element.remove()),
      );
      room.on(RoomEvent.ActiveSpeakersChanged, (speakers) => {
        if (isCurrent() && ready)
          setPhase(
            speakers.some((speaker) => speaker !== room.localParticipant)
              ? "speaking"
              : "listening",
          );
      });
      room.on(RoomEvent.DataReceived, (data, sender, _kind, dataTopic) => {
        if (!isCurrent() || !sender || dataTopic !== "citizen-agent") return;
        try {
          const item = JSON.parse(new TextDecoder().decode(data));
          if (item.type === "error" && typeof item.text === "string") {
            failed = true;
            setError(item.text);
          }
          if (item.type === "ready") {
            ready = true;
            window.clearTimeout(timeout);
            setId(undefined);
            setTurns([]);
            setPhase("listening");
          }
          if (
            (item.role === "user" || item.role === "assistant") &&
            typeof item.text === "string"
          ) {
            setTurns((previous) => [
              ...previous,
              { role: item.role, text: item.text },
            ]);
          }
        } catch {
          /* Ignore malformed room events. */
        }
      });
      room.on(RoomEvent.Disconnected, () => {
        if (!isCurrent()) return;
        if (!failed)
          setNotice(
            ready
              ? "Voice conversation ended."
              : "The voice agent is unavailable. Try typing instead.",
          );
        end();
      });
      await room.connect(url, token);
      if (!isCurrent()) {
        await room.disconnect();
        return;
      }
      await room.localParticipant.publishTrack(active.track, {
        source: Track.Source.Microphone,
      });
    } catch (failure) {
      if (!isCurrent()) return;
      const denied =
        failure instanceof Error &&
        ["NotAllowedError", "NotFoundError", "NotReadableError"].includes(
          failure.name,
        );
      setError(
        denied
          ? "Allow microphone access or type your question."
          : failure instanceof Error
            ? failure.message
            : "Voice could not connect.",
      );
      end();
    }
  }

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = message.trim();
    if (!question || busy || phase === "connecting" || textRequest.current)
      return;
    setBusy(true);
    setError("");
    const room = call.current?.room;
    if (room) {
      try {
        await room.localParticipant.sendText(question, { topic: "lk.chat" });
        setMessage("");
      } catch {
        setError("Your question could not be sent. Please try again.");
      } finally {
        setBusy(false);
      }
      return;
    }
    const request = new AbortController();
    textRequest.current = request;
    try {
      const reply = await post<{ id: string; answer: string }>(
        "text",
        { question, topic, id },
        request.signal,
      );
      setId(reply.id);
      setMessage("");
      setTurns((previous) => [
        ...previous,
        { role: "user", text: question },
        { role: "assistant", text: reply.answer },
      ]);
    } catch (failure) {
      if (!request.signal.aborted)
        setError(
          failure instanceof Error ? failure.message : "Please try again.",
        );
    } finally {
      textRequest.current = undefined;
      if (!request.signal.aborted) setBusy(false);
    }
  }

  async function share(text: string, preferred: boolean) {
    try {
      if (preferred && navigator.share) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(text);
        setNotice("Answer copied.");
      }
    } catch (failure) {
      if (!(failure instanceof Error && failure.name === "AbortError"))
        setNotice("Could not share this answer.");
    }
  }

  const active = phase !== "idle";
  return (
    <section
      className="relative flex h-dvh flex-col overflow-hidden bg-[#08191c] text-neutral-100"
      aria-label="Land guidance agent"
    >
      <Link
        className="absolute top-[max(15px,env(safe-area-inset-top))] right-[17px] z-10 grid size-11 place-items-center rounded-full border border-neutral-700 bg-neutral-900"
        href="/app/usage"
        aria-label="Agent usage and limits"
        title="Agent usage and limits"
      >
        <Settings2 size={21} />
      </Link>
      {topicTitle && (
        <Link
          className="absolute top-4 left-1/2 z-10 max-w-[calc(100%-130px)] -translate-x-1/2 truncate rounded-full bg-[#17262c] px-3 py-2 text-[#d8ecee]"
          href={`/guides/${topic}`}
          lang="bn"
        >
          {topicTitle}
        </Link>
      )}
      {turns.length > 0 && (
        <div
          className="mx-auto w-full max-w-[960px] flex-1 overflow-auto overscroll-contain px-5 pt-[78px] pb-2"
          role="log"
          aria-label="Conversation"
          ref={log}
        >
          {turns.map(({ role, text }, index) => (
            <article
              className="mb-[22px] w-fit max-w-[min(86%,690px)] wrap-anywhere data-[role=user]:ml-auto data-[role=user]:rounded-3xl data-[role=user]:bg-[#142f36] data-[role=user]:px-[17px] data-[role=user]:py-[9px]"
              key={index}
              data-role={role}
            >
              <p className="leading-relaxed whitespace-pre-wrap">
                <span className="sr-only">
                  {role === "assistant" ? "Agent: " : "You: "}
                </span>
                {text}
              </p>
              {role === "assistant" && (
                <div className="mt-1 flex gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    className={replyControl}
                    aria-label="Copy answer"
                    title="Copy answer"
                    onClick={() => void share(text, false)}
                  >
                    <Copy />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className={replyControl}
                    aria-label="Share answer"
                    title="Share answer"
                    onClick={() => void share(text, true)}
                  >
                    <Share2 />
                  </Button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
      <div className="mt-auto flex flex-col items-center gap-3 px-4 pt-3.5 pb-[max(30px,env(safe-area-inset-bottom))] max-[800px]:pb-[calc(67px+env(safe-area-inset-bottom))]">
        <button
          type="button"
          className="shrink-0 cursor-pointer rounded-full disabled:cursor-default"
          aria-label={
            active ? "Enable agent audio" : "Start voice conversation"
          }
          disabled={busy}
          onClick={() => {
            const room = call.current?.room;
            if (room)
              void room
                .startAudio()
                .then(() => setNotice(""))
                .catch(() => setNotice("Audio is unavailable."));
            else if (!active) void microphone();
          }}
        >
          <VoiceOrb
            state={muted ? "muted" : phase}
            className="size-[114px] max-[800px]:size-[90px]"
          />
        </button>
        <div
          className="min-h-[1em] text-center text-sm text-neutral-300 max-[800px]:text-xs"
          role="status"
        >
          {error ||
            (phase === "connecting"
              ? "Connecting…"
              : notice || (muted ? "Microphone muted" : ""))}
        </div>
        <form className="w-full max-w-[960px]" onSubmit={send}>
          <InputGroup className="group flex min-h-[62px] w-full items-center gap-2 rounded-full bg-[#14292d] border border-[#2a4247] px-3 py-2 max-[800px]:data-[active=true]:min-h-0 max-[800px]:data-[active=true]:gap-2 max-[800px]:data-[active=true]:bg-transparent max-[800px]:data-[active=true]:p-0" data-active={active}>
          <div className="relative max-[800px]:group-data-[active=true]:hidden">
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className={control}
              aria-label="Conversation options"
              aria-expanded={menu}
              onClick={() => setMenu(!menu)}
            >
              <Plus />
            </Button>
            {menu && (
              <div className="absolute bottom-full left-0 z-10 mb-4 grid min-w-[180px] gap-1 rounded-xl border border-neutral-700 bg-[#242424] p-2 text-sm whitespace-nowrap">
                <Button
                  type="button"
                  variant="ghost"
                  className="justify-start hover:bg-[#3c3c3c]"
                  onClick={() => {
                    end();
                    setTurns([]);
                    setId(undefined);
                    setMessage("");
                    setError("");
                    setNotice("");
                    setMenu(false);
                  }}
                  disabled={busy}
                >
                  New conversation
                </Button>
                <Link
                  className="rounded-md p-2 hover:bg-[#3c3c3c]"
                  href="/guides"
                >
                  Browse land guides
                </Link>
                <Link
                  className="rounded-md p-2 hover:bg-[#3c3c3c]"
                  href="/app/history"
                >
                  Conversation history
                </Link>
              </div>
            )}
          </div>
          <InputGroupInput
            className="min-w-0 flex-1 border-transparent bg-transparent py-2 text-neutral-100 disabled:bg-transparent focus-visible:ring-[#75979a]/50 outline-offset-2 placeholder:text-neutral-400 max-[800px]:group-data-[active=true]:rounded-full max-[800px]:group-data-[active=true]:bg-[#242424] max-[800px]:group-data-[active=true]:px-4"
            aria-label="Type a question"
            value={message}
            placeholder="Type a question…"
            onChange={(event) => setMessage(event.target.value)}
            disabled={phase === "connecting" || busy}
            maxLength={2000}
          />
          {message.trim() && (
            <Button
              variant="ghost"
              size="icon"
              className={control}
              aria-label="Send question"
              disabled={phase === "connecting" || busy}
              type="submit"
            >
              <ArrowUp />
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className={
              control +
              " aria-pressed:bg-[#9f252f] max-[800px]:group-data-[active=true]:bg-[#b62230]"
            }
            disabled={busy || phase === "connecting"}
            aria-label={
              active
                ? muted
                  ? "Unmute microphone"
                  : "Mute microphone"
                : "Start microphone"
            }
            aria-pressed={active ? muted : undefined}
            onClick={() => void microphone()}
          >
            {muted ? <MicOff /> : <Mic />}
          </Button>
          {active ? (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-11 rounded-full bg-[#2965c5] text-white hover:bg-[#245bb4] max-[800px]:bg-neutral-50 max-[800px]:text-neutral-900 [&_svg]:size-6"
              aria-label="End voice conversation"
              onClick={end}
            >
              <X />
            </Button>
          ) : (
            <Button
              render={<Link href="/guides" />}
              nativeButton={false}
              variant="ghost"
              size="icon"
              className="size-11 rounded-full bg-[#2965c5] text-white hover:bg-[#245bb4] [&_svg]:size-6"
              aria-label="Close agent and browse land guides"
            >
              <X />
            </Button>
          )}
          </InputGroup>
        </form>
      </div>
      <div ref={audio} hidden />
    </section>
  );
}
