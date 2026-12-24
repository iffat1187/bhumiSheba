"use client";

import { ArrowUp, LoaderCircle, Mic, MicOff, X } from "lucide-react";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { CallSample } from "@/components/call-sample";
import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupButton, InputGroupTextarea } from "@/components/ui/input-group";
import { dictationError, useDictation } from "@/components/use-dictation";
import { copyFor, type Locale } from "@/lib/locale";
import { pauseActiveSample } from "@/lib/sample-audio";

type CallPreviewProps = {
  locale: Locale;
  draft: string;
  onDraft: (value: string) => void;
  onPreview: (value: string) => void;
  onSpeech: (value: string) => void;
  onEnd: () => void;
  children: ReactNode;
  live?: { muted: boolean; status: string; toggleMic: () => void; enableAudio?: () => void };
};

export function CallPreview({ locale, draft, onDraft, onPreview, onSpeech, onEnd, children, live }: CallPreviewProps) {
  const t = copyFor(locale);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const [speaker, setSpeaker] = useState("");
  const mic = useDictation(locale, onSpeech, "call");
  const listening = live ? !live.muted : mic.phase === "listening";
  const busy = live ? listening : mic.phase !== "idle";
  // The recording owns its captions. Keep them out of the citizen's chat history.
  const showSample = !live && !children && !busy;
  const micAction = busy ? t("মিউট", "Mute") : t("আনমিউট", "Unmute");
  const end = t("শেষ করুন", "End");
  const submit = live ? t("পাঠান", "Send") : t("কথোপকথনে যোগ করুন", "Add to transcript");

  // Follow new turns and viewport changes unless the reader has scrolled back.
  useLayoutEffect(() => {
    const el = log.current!;
    el.focus({ preventScroll: true });
    let follow = true;
    function track() {
      follow = el.scrollHeight - el.scrollTop - el.clientHeight < 32;
    }
    function showLatest() {
      if (follow && !el.querySelector(".call-intro")) el.scrollTop = el.scrollHeight;
    }
    showLatest();
    if (!window.ResizeObserver) return;
    const observer = new ResizeObserver(showLatest);
    observer.observe(el);
    observer.observe(el.firstElementChild!);
    el.addEventListener("scroll", track);
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", track);
    };
  }, []);

  function toggleMic() {
    if (live) return live.toggleMic();
    if (listening) return mic.finish();
    if (busy) return mic.cancel();
    pauseActiveSample();
    setSpeaker("");
    mic.start();
  }

  return (
    <div className="voice-preview" data-mode="call" data-dictation={mic.phase}
      data-speaker={listening ? "listening" : showSample ? speaker : ""}>
      <div className="voice-thread" ref={log} role="log" tabIndex={0} aria-label={t("কলের কথোপকথন", "Call transcript")}>
        <div className="call-turns">
          {showSample ? <CallSample locale={locale} onSpeaker={setSpeaker} /> : (
            <>
              {!live && <h2>{t("লাইভ এজেন্ট এখনো যুক্ত হয়নি।", "Live replies aren’t connected yet.")}</h2>}
              {children}
              {mic.transcript && (
                <p className="voice-bubble call-interim" dir="auto" aria-live="off">{mic.transcript}</p>
              )}
            </>
          )}
        </div>
      </div>

      <div className="agent-dock call-dock">
        <div className="call-frame" aria-hidden="true"><div className="voice-orb" /></div>
        <p className="call-state" role="status">
          {live?.status || (mic.phase === "starting" ? t("মাইক্রোফোন চালু হচ্ছে…", "Starting microphone…")
            : mic.phase === "finishing" ? t("লেখা তৈরি হচ্ছে…", "Finishing transcript…")
            : listening ? t("শুনছি…", "Listening…")
            : showSample && speaker === "agent" ? t("এজেন্ট কথা বলছেন", "Agent speaking")
            : showSample && speaker === "citizen" ? t("নাগরিক কথা বলছেন", "Citizen speaking")
            : t("কথা বলতে মাইকে চাপুন", "Tap the mic to speak"))}
        </p>
        {live?.enableAudio && <Button variant="ghost" onClick={live.enableAudio}>
          {t("শব্দ চালু করুন", "Enable sound")}
        </Button>}
        <form onSubmit={(event) => {
          event.preventDefault();
          if (!draft.trim()) return;
          mic.clearError();
          onPreview(draft.trim());
          input.current?.focus();
        }}>
          <div className="call-controls">
            <InputGroup>
              <InputGroupTextarea ref={input} rows={1} value={draft} maxLength={live ? 1000 : undefined}
                aria-label={t("প্রশ্ন লিখুন", "Type a question")} placeholder={t("এখানে লিখুন…", "Type here…")}
                onChange={(event) => { mic.clearError(); onDraft(event.target.value); }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                    event.preventDefault();
                    event.currentTarget.form?.requestSubmit();
                  }
                }} />
              {draft.trim() && (
                <InputGroupButton type="submit" size="icon-sm" variant="default" aria-label={submit} title={submit}>
                  <ArrowUp aria-hidden="true" />
                </InputGroupButton>
              )}
            </InputGroup>
            <Button type="button" size="icon-lg" className="call-mic" onClick={toggleMic}
              disabled={mic.phase === "finishing"} aria-label={micAction} title={micAction} aria-describedby="call-note">
              {listening ? <Mic aria-hidden="true" /> : busy ? <LoaderCircle className="motion-safe:animate-spin" aria-hidden="true" />
                : <MicOff aria-hidden="true" />}
            </Button>
            <Button type="button" size="icon-lg" className="call-end" aria-label={end} title={end} onClick={onEnd}>
              <X aria-hidden="true" />
            </Button>
          </div>
          <p className="voice-privacy" id="call-note" aria-live="polite">
            {live ? t("আনমিউট করলে অডিও লাইভ এজেন্টে যাবে।", "Unmuting sends audio to the live agent.")
              : mic.error ? dictationError(mic.error, locale)
              : t("ব্রাউজার আপনার কথা অনলাইনে প্রক্রিয়া করতে পারে।", "Your browser may process speech online.")}
          </p>
        </form>
      </div>
    </div>
  );
}
