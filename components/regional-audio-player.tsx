"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { copyFor, languageTag, type Locale } from "@/lib/locale";
import { playSampleAudio, releaseSampleAudio } from "@/lib/sample-audio";

const waveform = [6, 11, 16, 10, 14, 8];

type Playback = "ready" | "loading" | "playing" | "paused" | "ended" | "error";

export function RegionalAudioPlayer({ src, title, locale, duration }: {
  src: string;
  title: string;
  locale: Locale;
  duration: number;
}) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playback, setPlayback] = useState<Playback>("ready");
  const t = copyFor(locale);
  const canPause = playback === "playing" || playback === "loading";
  const pauseLabel = t("বিরতি দিন", "Pause audio");
  const action = {
    ready: t("অডিও শুনুন", "Play audio"),
    loading: pauseLabel,
    playing: pauseLabel,
    paused: t("চালিয়ে যান", "Resume audio"),
    ended: t("আবার শুনুন", "Replay audio"),
    error: t("আবার চেষ্টা করুন", "Retry audio"),
  }[playback];
  const minutes = new Intl.NumberFormat(languageTag[locale]).format(Math.floor(duration / 60));
  const seconds = new Intl.NumberFormat(languageTag[locale], { minimumIntegerDigits: 2 }).format(duration % 60);

  useEffect(() => {
    const player = audio.current;
    return () => {
      if (player) releaseSampleAudio(player);
    };
  }, []);

  function togglePlayback() {
    const player = audio.current;
    if (!player) return;
    if (!player.paused && !player.ended && !player.error) {
      player.pause();
      return;
    }
    if (player.error) player.load();
    if (player.ended) player.currentTime = 0;
    setPlayback("loading");
    void playSampleAudio(player).catch((error: unknown) => {
      if (!(error instanceof DOMException && error.name === "AbortError")) setPlayback("error");
    });
  }

  return (
    <div className="regional-audio" data-playing={playback === "playing"}>
      <audio
        hidden
        ref={audio}
        src={src}
        preload="none"
        onPlaying={({ currentTarget }) => {
          if (!currentTarget.paused) setPlayback("playing");
        }}
        onWaiting={({ currentTarget }) => {
          if (!currentTarget.paused) setPlayback("loading");
        }}
        onPause={({ currentTarget }) => {
          if (currentTarget.paused && !currentTarget.ended && !currentTarget.error) setPlayback("paused");
        }}
        onEnded={() => setPlayback("ended")}
        onError={() => setPlayback("error")}
      />
      <div className="regional-audio-controls">
        <Button variant="outline" type="button" className="min-h-11" aria-label={`${action} — ${title}`} onClick={togglePlayback}>
          {canPause ? <Pause data-icon="inline-start" aria-hidden="true" /> : <Play data-icon="inline-start" aria-hidden="true" />}
          {action}
        </Button>
        <span className="waveform" aria-hidden="true">
          {waveform.map((height) => <span key={height} style={{ height }} />)}
        </span>
        <time className="text-xs tabular-nums text-muted-foreground" dateTime={`PT${duration}S`}>{minutes}:{seconds}</time>
      </div>
      {playback === "error" && (
        <p className="mt-2 text-sm text-muted-foreground" role="status">
          {t("অডিওটি চালু করা যায়নি। আবার চেষ্টা করুন।", "The recording could not play. Please try again.")}
        </p>
      )}
    </div>
  );
}
