"use client";

import { ArrowUp, AudioLines, Check, Info, LoaderCircle, Mic, X } from "lucide-react";
import { useRef } from "react";
import { InputGroup, InputGroupButton, InputGroupTextarea } from "@/components/ui/input-group";
import { dictationError, useDictation } from "@/components/use-dictation";
import { copyFor, type Locale } from "@/lib/locale";

type ComposerProps = {
  locale: Locale;
  autoFocus: boolean;
  draft: string;
  onDraft: (value: string) => void;
  onPreview: (value: string) => void;
  onVoice: () => void;
  live?: boolean;
};

export function ChatComposer({ locale, autoFocus, draft, onDraft, onPreview, onVoice, live }: ComposerProps) {
  const t = copyFor(locale);
  const input = useRef<HTMLTextAreaElement>(null);
  const append = (text: string) => draft + (draft && !/\s$/.test(draft) ? " " : "") + text;
  const mic = useDictation(locale, (text) => onDraft(live ? append(text).slice(0, 1000) : append(text)));
  const busy = mic.phase !== "idle";
  const listening = mic.phase === "listening";
  const dictate = t("মাইকে বলে লিখুন", "Dictate message");
  const cancel = t("বাতিল করুন", "Cancel dictation");
  const finish = t("থামিয়ে লেখা রাখুন", "Stop dictation and keep text");
  const voice = live ? t("ভয়েস শুরু করুন", "Start voice") : t("ভয়েস প্রিভিউ খুলুন", "Open voice preview");
  const preview = live ? t("পাঠান", "Send") : t("মেসেজের প্রিভিউ দেখুন", "Preview message");

  return (
    <form data-dictation={mic.phase} onSubmit={(event) => {
      event.preventDefault();
      if (busy || !draft.trim()) return;
      mic.clearError();
      onPreview(draft.trim());
      input.current?.focus();
    }}>
      <InputGroup>
        {busy && (
          <span className="dictation-meter" aria-hidden="true">
            {listening ? <><i /><i /><i /><i /><i /></> : <LoaderCircle className="motion-safe:animate-spin" />}
          </span>
        )}
        <InputGroupTextarea autoFocus={autoFocus} ref={input} rows={1} readOnly={busy} maxLength={live ? 1000 : undefined}
          value={mic.transcript ? append(mic.transcript) : draft}
          aria-label={t("প্রশ্ন লিখুন", "Type a question")}
          placeholder={busy ? t("কথা বলুন…", "Speak now…") : t("জমি নিয়ে প্রশ্ন লিখুন", "Ask about land services")}
          onChange={(event) => { mic.clearError(); onDraft(event.target.value); }}
          onKeyDown={(event) => {
            if (!busy && event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }} />
        <InputGroupButton size="icon-sm" className="dictation-trigger" aria-label={busy ? cancel : dictate}
          title={busy ? cancel : dictate} aria-describedby="dictation-note" onClick={busy ? mic.cancel : mic.start}>
          {busy ? <X aria-hidden="true" /> : <Mic aria-hidden="true" />}
        </InputGroupButton>
        {busy ? (
          <InputGroupButton size="icon-sm" variant="default" aria-label={finish} title={finish}
            disabled={!listening} onClick={mic.finish}>
            <Check aria-hidden="true" />
          </InputGroupButton>
        ) : (
          <>
            <InputGroupButton size="icon-sm" variant={draft.trim() ? "ghost" : "default"} aria-label={voice}
              title={voice} onClick={onVoice}>
              <AudioLines aria-hidden="true" />
            </InputGroupButton>
            {draft.trim() && (
              <InputGroupButton type="submit" variant="default" size="icon-sm" aria-label={preview} title={preview}>
                <ArrowUp aria-hidden="true" />
              </InputGroupButton>
            )}
          </>
        )}
      </InputGroup>
      <p className="voice-privacy" id="dictation-note" aria-live="polite">
        {mic.error ? dictationError(mic.error, locale)
          : mic.phase === "starting" ? t("মাইক্রোফোন চালু হচ্ছে…", "Starting microphone…")
          : mic.phase === "finishing" ? t("লেখা তৈরি হচ্ছে…", "Finishing dictation…")
          : listening ? t("শুনছি… লেখা রাখতে টিক চিহ্নে চাপুন।", "Listening… Select the checkmark to keep the text.")
          : <><Info aria-hidden="true" />{t("মাইক ব্যবহার করলে ব্রাউজার অডিও অনলাইনে প্রক্রিয়া করতে পারে।",
            "Your browser may process dictation audio online.")}</>}
      </p>
    </form>
  );
}
