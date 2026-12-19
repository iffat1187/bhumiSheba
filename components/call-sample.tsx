import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { getJourneyExamples } from "@/app/journey-examples";
import type { Playback } from "@/components/regional-audio-player";
import { Button } from "@/components/ui/button";
import { copyFor, type Locale } from "@/lib/locale";
import { playSampleAudio, releaseSampleAudio } from "@/lib/sample-audio";
import recordings from "@/lib/regional-cues.json";

const cues = recordings["bangla-to-bangla"];

export function CallSample({ locale, onSpeaker }: { locale: Locale; onSpeaker: (speaker: string) => void }) {
  const t = copyFor(locale);
  const audio = useRef<HTMLAudioElement>(null);
  const [playback, setPlayback] = useState<Playback>("ready");
  const [time, setTime] = useState(0);
  const playing = playback === "playing" || playback === "loading";
  const example = getJourneyExamples(locale)[0];
  const visible = cues.filter((cue) => cue.startMs <= time);
  const latest = visible.at(-1);
  const speaker = playback === "playing" && latest && time < latest.endMs ? latest.speaker : "";

  // Consecutive caption segments from one speaker belong in one bubble.
  const turns: { speaker: string; text: string }[] = [];
  for (const cue of visible) {
    const last = turns.at(-1);
    if (last?.speaker === cue.speaker) last.text += " " + cue.text;
    else turns.push({ speaker: cue.speaker, text: cue.text });
  }

  useEffect(() => { onSpeaker(speaker); }, [onSpeaker, speaker]);

  useEffect(() => {
    const player = audio.current!;
    function pauseWhenHidden() {
      if (document.hidden) player.pause();
    }
    document.addEventListener("visibilitychange", pauseWhenHidden);
    return () => {
      document.removeEventListener("visibilitychange", pauseWhenHidden);
      releaseSampleAudio(player);
    };
  }, []);

  function toggle() {
    const player = audio.current!;
    if (playing) {
      player.pause();
      setPlayback("paused");
      return;
    }
    if (playback === "ended" || playback === "error") {
      if (player.error) player.load();
      player.currentTime = 0;
      setTime(0);
    }
    setPlayback("loading");
    void playSampleAudio(player).catch((error: unknown) => {
      if (!(error instanceof DOMException && error.name === "AbortError")) setPlayback("error");
    });
  }

  return (
    <>
      <audio ref={audio} hidden preload="none" src="/audio/regional/bangla-to-bangla.mp3"
        onTimeUpdate={({ currentTarget }) => setTime(Math.round(currentTarget.currentTime * 1000))}
        onPlaying={({ currentTarget }) => { if (!currentTarget.paused) setPlayback("playing"); }}
        onWaiting={({ currentTarget }) => { if (!currentTarget.paused) setPlayback("loading"); }}
        onPause={({ currentTarget }) => { if (!currentTarget.ended && !currentTarget.error) setPlayback("paused"); }}
        onEnded={() => setPlayback("ended")} onError={() => setPlayback("error")} />
      {playback === "ready" && (
        <>
          <h2 className="call-intro">{t("নমুনা কথোপকথন", "Sample conversation")}</h2>
          <p className="voice-bubble">{example.question}</p>
          <p>{example.followUp}</p>
        </>
      )}
      <div className="call-playback">
        <Button variant="outline" onClick={toggle}>
          {playing ? <Pause aria-hidden="true" /> : playback === "ended" ? <RotateCcw aria-hidden="true" /> : <Play aria-hidden="true" />}
          {playing ? t("নমুনা কল থামান", "Pause sample call")
            : playback === "paused" ? t("নমুনা কল চালান", "Resume sample call")
            : playback === "ended" ? t("আবার শুনুন", "Replay sample call")
            : t("নমুনা কল শুনুন", "Play Bangla sample call")}
        </Button>
      </div>
      {playback === "error" && <p role="alert">{t("অডিও চালু করা যায়নি। আবার চেষ্টা করুন।", "Audio unavailable. Try again.")}</p>}
      {turns.map(({ speaker, text }, index) => (
        <p lang="bn" key={index} className={speaker === "citizen" ? "voice-bubble" : undefined}>
          <span className="sr-only">{speaker === "agent" ? "এজেন্ট। " : "নাগরিক। "}</span>{text}
        </p>
      ))}
    </>
  );
}
