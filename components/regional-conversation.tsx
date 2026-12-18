import Image from "next/image";
import { AudioLines, BookOpenText, Check, ChevronDown, Headphones, Headset, MessagesSquare, Pause, UserRound } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Playback } from "@/components/regional-audio-player";
import { Button } from "@/components/ui/button";
import { copyFor, type Locale } from "@/lib/locale";
import type { RegionalCall } from "@/lib/regional-voice";
import recordings from "@/lib/regional-cues.json";

type ConversationProps = {
  call: RegionalCall;
  locale: Locale;
  playback: Playback;
  time: number;
  reading: boolean;
  onRead: (reading: boolean) => void;
  onListen: (ms: number) => void;
};

const bars = Array.from({ length: 19 }, (_, i) => i - 9);

function VoiceWave({ id, time, speaker }: { id: RegionalCall["id"]; time: number; speaker?: string }) {
  const [levels, setLevels] = useState<Uint8Array>();
  useEffect(() => {
    const controller = new AbortController();
    // One loudness byte per 20 ms of the matching MP3. Playback never needs microphone access.
    fetch(`/regional/${id}.wave`, { signal: controller.signal })
      .then((response) => response.ok ? response.arrayBuffer() : null)
      .then((data) => { if (data && !controller.signal.aborted) setLevels(new Uint8Array(data)); })
      .catch(() => { /* A missing decorative waveform must not interrupt the call. */ });
    return () => controller.abort();
  }, [id]);

  return (
    <div className="voice-wave" aria-hidden>
      {bars.map((offset) => {
        const index = Math.round(time / 20) + offset;
        const level = (levels?.[index] ?? 0) / 100;
        const amplitude = speaker ? level * (1 - Math.abs(offset) / 18) : 0;
        return <i key={offset} style={{ transform: `scaleY(${Math.min(1, 0.08 + amplitude)})` }} />;
      })}
    </div>
  );
}

export default function RegionalConversation({ call, locale, time, playback, reading, onRead, onListen }: ConversationProps) {
  const t = copyFor(locale);
  const cues = recordings[call.id];
  const log = useRef<HTMLDivElement>(null);
  const [follow, setFollow] = useState(true);
  const playing = playback === "playing";
  const ended = playback === "ended";
  const next = cues.findIndex((cue) => cue.startMs > time);
  const count = next < 0 ? cues.length : next;
  const shown = reading ? cues.length : count;
  const last = cues[count - 1];
  const current = last && time < last.endMs ? last : undefined;
  const speaker = playing ? current?.speaker : undefined;
  const finished = ended && !reading;
  const agent = t("কলিং এজেন্ট", "Calling Agent");
  const citizen = t("নাগরিক", "Citizen");
  const status = {
    ready: reading ? t("লিখিত সংলাপ", "Transcript") : t("নমুনা কল", "Sample call"),
    loading: t("অডিও লোড হচ্ছে", "Loading audio"),
    playing: speaker === "agent" ? t("কলিং এজেন্ট কথা বলছেন", "Calling Agent speaking")
      : speaker === "citizen" ? t("নাগরিক কথা বলছেন", "Citizen speaking") : t("কথার বিরতি", "Pause in speech"),
    paused: t("কল থামানো আছে", "Playback paused"),
    ended: t("কল শেষ হয়েছে", "Call ended"),
    error: t("অডিওটি চালু করা যায়নি। আবার চেষ্টা করুন।", "Audio unavailable. Try again."),
  }[playback];

  useLayoutEffect(() => {
    const element = log.current;
    if (!element) return;
    if (reading) element.scrollTop = 0;
    else if (follow) element.scrollTop = element.scrollHeight;
  }, [reading, shown, follow, finished]);

  const visible = cues.slice(0, shown);
  const StatusIcon = speaker ? AudioLines : ended ? Check : playback === "paused" ? Pause : reading ? BookOpenText : Headphones;

  return (
    <div className="voice-split" data-speaking={speaker} data-reading={reading}>
      <div className="voice-stage">
        <Image className="voice-backdrop" alt="" src={`/regional/${call.id}.webp`} width={1200} height={608} sizes="420px" />
        <div className="voice-cast">
          <div className="voice-person" data-role="citizen">
            <Image alt="" src="/regional/citizen.svg" width={96} height={96} />
            <strong>{citizen}</strong><span>{call.citizen}</span>
          </div>
          <VoiceWave id={call.id} time={time} speaker={speaker} />
          <div className="voice-person" data-role="agent">
            <Image alt="" src="/regional/agent.svg" width={96} height={96} />
            <strong>{agent}</strong><span>{call.agent}</span>
          </div>
        </div>
        <p className="voice-status" role="status"><StatusIcon aria-hidden />{status}</p>
      </div>
      <div className="voice-chat">
        <div className="voice-bar">
          <h3>{reading ? <BookOpenText aria-hidden /> : <MessagesSquare aria-hidden />}
            {reading ? t("পুরো লেখা", "Transcript") : t("কথোপকথন", "Conversation")}
          </h3>
          <Button variant="ghost" onClick={() => { setFollow(true); onRead(!reading); }}>
            {reading ? <MessagesSquare aria-hidden /> : <BookOpenText aria-hidden />}
            {reading ? t("কথোপকথন", "Conversation") : t("পুরো লেখা", "Full text")}
          </Button>
        </div>
        <div ref={log} className="voice-log" tabIndex={0} role="region" aria-label={t("কলের সংলাপ", "Call transcript")}
          onScroll={(event) => {
            if (reading) return;
            const el = event.currentTarget;
            setFollow(el.scrollHeight - el.clientHeight - el.scrollTop < 30);
          }}>
          {reading && <p className="voice-hint">
            {t("যেকোনো বাক্যে চাপলে সেখান থেকে কল শুনতে পারবেন।", "Select a line to listen from there. The transcript follows the original speech.")}
          </p>}
          {visible.map((cue, index) => {
            const isCitizen = cue.speaker === "citizen";
            const name = isCitizen ? citizen : agent;
            const language = isCitizen ? call.citizen : index === 0 && call.id === "chatgaiya-to-bangla"
              ? t("সাধারণ বাংলা", "Standard Bangla") : call.agent;
            return (
              <div key={cue.startMs} className="voice-line" data-role={cue.speaker}>
                {cues[index - 1]?.speaker !== cue.speaker && (
                  <p className="voice-who">
                    {isCitizen ? <UserRound aria-hidden /> : <Headset aria-hidden />}
                    {name}<small>· {language}</small>
                  </p>
                )}
                <button type="button" className="voice-sentence" aria-current={current === cue ? "true" : undefined}
                  aria-label={`${name} · ${cue.text} · ${t("এখান থেকে শুনুন", "Play from here")}`}
                  onClick={() => { setFollow(true); onListen(cue.startMs); }}>
                  <span lang="bn">{cue.text}</span>
                </button>
              </div>
            );
          })}
          {finished && <p className="voice-hint">{t("নমুনা কল শেষ হয়েছে", "End of sample call")}</p>}
        </div>
        {!follow && !reading && (
          <Button className="voice-latest" onClick={() => { setFollow(true); log.current?.focus(); }}>
            <ChevronDown aria-hidden />{t("চলতি বাক্য", "Current line")}
          </Button>
        )}
      </div>
    </div>
  );
}
