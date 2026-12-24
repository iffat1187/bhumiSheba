"use client";

import { useEffect, useRef, useState } from "react";
import type { Room } from "livekit-client";
import type { Locale } from "@/lib/locale";

type Turn = { id: string; text: string; role: "citizen" | "agent" };
type Connection = {
  controller: AbortController;
  room?: Room;
  ready?: Promise<Room>;
  audio: Set<HTMLMediaElement>;
  voice: boolean;
};

function close(connection: Connection) {
  connection.controller.abort();
  connection.audio.forEach((element) => element.remove());
  connection.audio.clear();
  void connection.room?.disconnect().catch(() => {});
}

export function useLiveAgent(locale: Locale) {
  const active = useRef<Connection | null>(null);
  const busy = useRef(false);
  const lastSent = useRef(-Infinity);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [state, setState] = useState("idle");
  const [muted, setMuted] = useState(true);
  const [audioBlocked, setAudioBlocked] = useState(false);
  const [error, setError] = useState<"busy" | "mic" | "unavailable" | null>(null);

  useEffect(() => () => {
    const connection = active.current;
    active.current = null;
    if (connection) close(connection);
  }, []);

  function addTurn(turn: Turn) {
    setTurns((previous) => [...previous.slice(-199), turn]);
  }

  function connect() {
    if (active.current?.ready) return active.current.ready;
    const connection: Connection = {
      controller: new AbortController(), audio: new Set(), voice: false,
    };
    active.current = connection;
    const signal = connection.controller.signal;
    setState("connecting");
    connection.ready = (async () => {
      const { Room, RoomEvent, Track } = await import("livekit-client");
      const requestTimeout = setTimeout(() => connection.controller.abort(), 12000);
      const { serverUrl, participantToken } = await (async () => {
        try {
          const response = await fetch("/api/agent/session-token", {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ locale }), signal,
          });
          if (!response.ok) throw new Error(response.status === 429 ? "busy" : "unavailable");
          return await response.json();
        } finally {
          clearTimeout(requestTimeout);
        }
      })();
      signal.throwIfAborted();
      const room = new Room();
      connection.room = room;
      room.registerTextStreamHandler("lk.transcription", async (reader, sender) => {
        try {
          const text = (await reader.readAll()).trim();
          if (!text || signal.aborted || reader.info.attributes?.["lk.transcription_final"] === "false") return;
          addTurn({ id: reader.info.id, text, role: sender.identity === room.localParticipant.identity ? "citizen" : "agent" });
        } catch {
          // The stream can close before its final chunk during disconnect.
        }
      });
      room.on(RoomEvent.TrackSubscribed, (track) => {
        if (track.kind !== Track.Kind.Audio || signal.aborted) return;
        const element = track.attach();
        element.muted = !connection.voice;
        element.hidden = true;
        document.body.append(element);
        connection.audio.add(element);
      });
      room.on(RoomEvent.TrackUnsubscribed, (track) => {
        track.detach().forEach((element) => {
          connection.audio.delete(element);
          element.remove();
        });
      });
      room.on(RoomEvent.Disconnected, () => {
        if (active.current !== connection) return;
        active.current = null;
        close(connection);
        setMuted(true);
        setAudioBlocked(false);
        setState("idle");
        setError("unavailable");
      });
      room.on(RoomEvent.Reconnecting, () => setState("connecting"));
      room.on(RoomEvent.Reconnected, () => setState("ready"));
      room.on(RoomEvent.AudioPlaybackStatusChanged, () => {
        if (!signal.aborted) setAudioBlocked(connection.voice && !room.canPlaybackAudio);
      });
      room.on(RoomEvent.ActiveSpeakersChanged, (speakers) => {
        if (!signal.aborted && speakers.some((p) => p.identity !== room.localParticipant.identity)) {
          setState("speaking");
        } else if (!signal.aborted && room.state === "connected") {
          setState("ready");
        }
      });
      await room.connect(serverUrl, participantToken);
      const deadline = Date.now() + 20000;
      while (![...room.remoteParticipants.values()].some((p) => p.attributes["bhumi.ready"] === "true")) {
        signal.throwIfAborted();
        if (Date.now() >= deadline) throw new Error("unavailable");
        await new Promise((resolve) => setTimeout(resolve, 150));
      }
      signal.throwIfAborted();
      setState("ready");
      return room;
    })().catch((cause: unknown) => {
      if (active.current === connection) {
        active.current = null;
        close(connection);
        setState("idle");
        setError(cause instanceof Error && cause.message === "busy" ? "busy" : "unavailable");
      }
      throw cause;
    });
    return connection.ready;
  }

  async function send(text: string) {
    if (busy.current || !text || Array.from(text).length > 1000) return false;
    if (performance.now() - lastSent.current < 1200) {
      setError("busy");
      return false;
    }
    busy.current = true;
    setError(null);
    try {
      const room = await connect();
      if (active.current?.room !== room) return false;
      await room.localParticipant.sendText(text, { topic: "lk.chat" });
      if (active.current?.room !== room) return false;
      lastSent.current = performance.now();
      addTurn({ id: crypto.randomUUID(), text, role: "citizen" });
      return true;
    } catch {
      if (active.current) setError("unavailable");
      return false;
    } finally {
      busy.current = false;
    }
  }

  async function toggleMic() {
    if (busy.current) return;
    busy.current = true;
    setError(null);
    try {
      const room = await connect();
      const connection = active.current;
      if (!connection || connection.room !== room) return;
      try {
        const enabled = !room.localParticipant.isMicrophoneEnabled;
        connection.voice = true;
        connection.audio.forEach((element) => { element.muted = false; });
        void room.startAudio().then(() => {
          if (active.current === connection) setAudioBlocked(!room.canPlaybackAudio);
        }).catch(() => {
          if (active.current === connection) setAudioBlocked(true);
        });
        await room.localParticipant.setMicrophoneEnabled(enabled);
        if (active.current !== connection) return;
        setMuted(!enabled);
      } catch {
        if (active.current === connection) setError("mic");
      }
    } catch {
      // Connection failure is reported by connect().
    } finally {
      busy.current = false;
    }
  }

  function end() {
    const connection = active.current;
    active.current = null;
    if (connection) close(connection);
    setMuted(true);
    setAudioBlocked(false);
    setState("idle");
    setError(null);
  }

  function enableAudio() {
    const room = active.current?.room;
    if (room) void room.startAudio().then(() => setAudioBlocked(!room.canPlaybackAudio))
      .catch(() => setAudioBlocked(true));
  }

  return { turns, state, muted, error, audioBlocked, send, toggleMic, enableAudio, end };
}
