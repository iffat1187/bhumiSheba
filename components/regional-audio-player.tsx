"use client";

import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { BookOpenText, Pause, Play, RotateCcw, RotateCw, Volume2, VolumeX, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { copyFor, languageTag, type Locale } from "@/lib/locale";
import { callTime, type RegionalCall } from "@/lib/regional-voice";
import { pauseActiveSample, playSampleAudio, releaseSampleAudio } from "@/lib/sample-audio";

const loadConversation = () => import("./regional-conversation");
const Conversation = lazy(loadConversation);

export type Playback = "ready" | "loading" | "playing" | "paused" | "ended" | "error";

export function RegionalAudioPlayer({ call, locale }: { call: RegionalCall; locale: Locale }) {
  const t = copyFor(locale);
  const ref = useRef<HTMLAudioElement>(null);
  const [playback, setPlayback] = useState<Playback>("ready");
  const [reading, setReading] = useState(false);
  const [time, setTime] = useState(0);
  const [muted, setMuted] = useState(false);
  const [rate, setRate] = useState(1);
  const pending = playback === "loading" || playback === "playing";
  const action = {
    ready: t("কল শুনুন", "Play audio"), loading: t("বিরতি দিন", "Pause"),
    playing: t("বিরতি দিন", "Pause"), paused: t("চালিয়ে যান", "Resume"),
    ended: t("আবার শুনুন", "Replay"), error: t("আবার চেষ্টা করুন", "Retry"),
  }[playback];

  useEffect(() => {
    const audio = ref.current!;
    function onVisibilityChange() {
      if (document.hidden && !audio.paused) audio.pause();
    }
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      releaseSampleAudio(audio);
    };
  }, []);

  // timeupdate alone can lag behind short greetings. Always sample the media clock.
  useEffect(() => {
    if (playback !== "playing") return;
    const timer = window.setInterval(() => {
      if (ref.current) setTime(Math.round(ref.current.currentTime * 1000));
    }, 50);
    return () => window.clearInterval(timer);
  }, [playback]);

  function seek(ms: number) {
    const position = Math.max(0, Math.min(call.durationMs, ms));
    ref.current!.currentTime = position / 1000;
    setTime(position);
    if (playback === "ended") setPlayback("paused");
  }

  function play(ms?: number) {
    const audio = ref.current!;
    if (audio.error) audio.load();
    if (ms !== undefined || audio.ended || playback === "ended") seek(ms ?? 0);
    if (!audio.paused && playback === "playing") return;
    audio.playbackRate = rate;
    setPlayback("loading");
    void playSampleAudio(audio).catch((error: unknown) => {
      if (!(error instanceof DOMException && error.name === "AbortError")) setPlayback("error");
    });
  }

  function open(readOnly: boolean) {
    setReading(readOnly);
    if (readOnly) {
      pauseActiveSample();
      seek(0);
      setPlayback("ready");
    } else {
      play(0);
    }
  }

  function toggle() {
    if (!pending) return play();
    ref.current!.pause();
    setPlayback("paused");
  }

  const label = (text: string) => `${text} — ${call.title}`;
  const elapsed = callTime(playback === "ended" ? Math.ceil(call.durationMs / 1000) : time / 1000, locale);
  const number = useMemo(() => new Intl.NumberFormat(languageTag[locale]), [locale]);
  return (
    <Sheet onOpenChange={(isOpen) => {
      if (!isOpen && ref.current) releaseSampleAudio(ref.current);
    }}>
      <audio hidden ref={ref} src={`/audio/regional/${call.id}.mp3`} preload="none"
        onPlaying={({ currentTarget }) => { if (!currentTarget.paused) setPlayback("playing"); }}
        onSeeked={({ currentTarget }) => {
          if (!currentTarget.paused && currentTarget.readyState >= 3) setPlayback("playing");
        }}
        onWaiting={({ currentTarget }) => { if (!currentTarget.paused) setPlayback("loading"); }}
        onTimeUpdate={({ currentTarget }) => setTime(Math.round(currentTarget.currentTime * 1000))}
        onPause={({ currentTarget }) => {
          if (currentTarget.paused && !currentTarget.ended && !currentTarget.error) setPlayback("paused");
        }}
        onEnded={() => { setTime(call.durationMs); setPlayback("ended"); }}
        onError={() => setPlayback("error")}
      />
      <SheetTrigger render={<Button className="voice-listen" />}
        aria-label={label(t("কল শুনুন", "Play audio"))} onFocus={loadConversation} onPointerEnter={loadConversation} onClick={() => open(false)}>
        <Play aria-hidden fill="currentColor" />{t("কল শুনুন", "Play audio")}
      </SheetTrigger>
      <SheetTrigger render={<Button className="voice-read" variant="ghost" />}
        aria-label={label(t("সংলাপ পড়ুন", "Read transcript"))} onFocus={loadConversation} onPointerEnter={loadConversation} onClick={() => open(true)}>
        <BookOpenText aria-hidden />{t("সংলাপ পড়ুন", "Read transcript")}
      </SheetTrigger>
      <SheetContent className="voice-room" side="bottom" showCloseButton={false}>
        <div className="voice-top">
          <div>
            <span>{t("নমুনা কল", "Sample call")} {number.format(call.number)}</span>
            <SheetTitle>{call.title}</SheetTitle>
          </div>
          <SheetClose render={<Button size="icon-lg" variant="outline" aria-label={t("কল বন্ধ করুন", "Close call")} />}>
            <X aria-hidden />
          </SheetClose>
        </div>
        <Suspense fallback={<p role="status" className="m-auto">{t("সংলাপ লোড হচ্ছে…", "Loading transcript…")}</p>}>
          <Conversation call={call} locale={locale} playback={playback} time={time}
            reading={reading} onRead={setReading} onListen={play} />
        </Suspense>
        <div className="voice-dock">
          <div className="voice-transport">
            <Button variant="ghost" size="icon-lg" className="voice-skip" aria-label={t("৫ সেকেন্ড পেছনে যান", "Back 5 seconds")}
              onClick={() => seek(time - 5000)}><RotateCcw aria-hidden /><small>{number.format(5)}</small></Button>
            <Button size="icon-lg" className="voice-toggle" aria-label={action} title={action} onClick={toggle}>
              {pending ? <Pause aria-hidden /> : playback === "ended" ? <RotateCcw aria-hidden /> : <Play fill="currentColor" aria-hidden />}
            </Button>
            <Button variant="ghost" size="icon-lg" className="voice-skip" aria-label={t("৫ সেকেন্ড এগিয়ে যান", "Forward 5 seconds")}
              onClick={() => seek(time + 5000)}><RotateCw aria-hidden /><small>{number.format(5)}</small></Button>
          </div>
          <div className="voice-timeline">
            <span>{elapsed}</span>
            <input type="range" aria-label={t("কলের সময় বদলান", "Seek in call")} aria-valuetext={elapsed}
              value={time} min={0} max={call.durationMs} step={1} onChange={(event) => seek(event.target.valueAsNumber)}
              onKeyDown={(event) => {
                if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
                event.preventDefault();
                const forward = event.key === "ArrowRight" || event.key === "ArrowUp";
                seek(time + (forward ? 1 : -1) * (event.shiftKey ? 5000 : 1000));
              }} />
            <span>{callTime(Math.ceil(call.durationMs / 1000), locale)}</span>
          </div>
          <div className="voice-settings">
            <Button variant="ghost" size="icon-lg" aria-label={muted ? t("শব্দ চালু করুন", "Unmute") : t("শব্দ বন্ধ করুন", "Mute")}
              onClick={() => { ref.current!.muted = !muted; setMuted(!muted); }}>
              {muted ? <VolumeX aria-hidden /> : <Volume2 aria-hidden />}
            </Button>
            <select value={rate} aria-label={t("শোনার গতি", "Playback speed")} onChange={(event) => {
              const speed = Number(event.target.value);
              ref.current!.playbackRate = speed;
              setRate(speed);
            }}>
              {[0.75, 1, 1.25, 1.5].map((speed) => <option key={speed} value={speed}>{number.format(speed)}×</option>)}
            </select>
          </div>
        </div>
        <SheetDescription className="voice-disclosure">
          {t("এটি একটি রেকর্ড করা নমুনা কল। FERBEX বেসরকারি প্ল্যাটফর্ম।", "This recorded example is from FERBEX, a private platform.")}
        </SheetDescription>
      </SheetContent>
    </Sheet>
  );
}
