"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight, Keyboard, LockKeyhole, MessageSquareText,
  Mic, X,
} from "lucide-react";
import { getJourneyExamples, type JourneySlug } from "@/app/journey-examples";
import { Button } from "@/components/ui/button";
import { CallPreview } from "@/components/call-preview";
import { ChatComposer } from "@/components/chat-composer";
import { useLiveAgent } from "@/components/use-live-agent";
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { copyFor, localizedPath, type Locale } from "@/lib/locale";

type VoicePreviewProps = {
  locale: Locale;
  sample?: JourneySlug;
  onSample: (sample: JourneySlug) => void;
  liveEnabled?: boolean;
};

type Mode = "idle" | "call" | "text";

function showLatest(node: HTMLParagraphElement | null) {
  node?.scrollIntoView?.({ block: "nearest" });
}

export function VoicePreview({ locale, sample, onSample, liveEnabled }: VoicePreviewProps) {
  const t = copyFor(locale);
  const examples = getJourneyExamples(locale);
  const selected = examples.find(({ slug }) => slug === sample);
  const [mode, setMode] = useState<Mode>(sample ? "text" : "idle");
  const [messages, setMessages] = useState<string[]>([]);
  const [draft, setDraft] = useState("");
  const agent = useLiveAgent(locale);
  const live = liveEnabled && !sample;
  const status = agent.error === "busy" ? t("আবার চেষ্টা করার আগে একটু অপেক্ষা করুন।", "Wait a moment and try again.")
    : agent.error === "mic" ? t("মাইক্রোফোন চালু করা যায়নি।", "Couldn’t start the microphone.")
    : agent.error ? t("লাইভ এজেন্ট এখন পাওয়া যাচ্ছে না। আবার চেষ্টা করুন।", "The live agent is unavailable. Try again.")
    : agent.state === "connecting" ? t("সংযোগ হচ্ছে…", "Connecting…")
    : agent.state === "speaking" ? t("এজেন্ট কথা বলছেন", "Agent speaking")
    : agent.state === "ready" ? t("সংযোগ হয়েছে", "Connected") : "";
  const text = mode === "text";
  const hasHistory = Boolean(selected || messages.length || agent.turns.length);

  function appendMessage(message: string) {
    setMessages((previous) => [...previous, message]);
  }

  function previewMessage(message: string) {
    if (live) {
      void agent.send(message).then((sent) => {
        if (sent) setDraft((current) => current.trim() === message ? "" : current);
      });
      return;
    }
    appendMessage(message);
    setDraft("");
  }

  const conversation = (
    <>
      {selected && (
        <>
          <h2>{t("নমুনা চ্যাট", "Sample chat")} · {selected.title}</h2>
          <p className="voice-bubble">{selected.question}</p>
          <p>{selected.followUp}</p>
          <p className="voice-bubble">{selected.demo.reply}</p>
          <p>{selected.result}</p>
          <Link href={localizedPath(locale, "/services/" + selected.slug)}>
            {selected.routeName}<ArrowRight aria-hidden="true" />
          </Link>
        </>
      )}
      {messages.map((message, index) => <p className="voice-bubble" dir="auto" key={index}>{message}</p>)}
      {agent.turns.map((turn) => (
        <div key={turn.id}>
          <small>{turn.role === "agent" ? t("এজেন্ট", "Agent") : t("আপনি", "You")}</small>
          <p className={turn.role === "citizen" ? "voice-bubble" : undefined} dir="auto">{turn.text}</p>
        </div>
      ))}
    </>
  );

  if (mode === "call") {
    return (
      <CallPreview locale={locale} draft={draft} onDraft={setDraft} onPreview={previewMessage}
        live={live ? {
          muted: agent.muted, status, toggleMic: agent.toggleMic,
          enableAudio: agent.audioBlocked ? agent.enableAudio : undefined,
        } : undefined}
        onSpeech={appendMessage} onEnd={() => {
          agent.end();
          setMode(hasHistory || draft ? "text" : "idle");
        }}>
        {hasHistory && conversation}
      </CallPreview>
    );
  }

  return (
    <div className="voice-preview" data-mode={mode}>
      {text && hasHistory ? (
        <section className="voice-thread" aria-label={t("চ্যাট", "Chat")}>
          <div role="log" aria-label={t("কথোপকথন", "Conversation")}>{conversation}</div>
          {messages.length > 0 && (
            <p className="voice-local" role="status" key={messages.length} ref={showLatest}>
              {t("লেখাটি শুধু এই পেজে আছে। এজেন্ট এখনো যুক্ত হয়নি।", "Your message stays on this page. Live replies aren’t connected yet.")}
            </p>
          )}
        </section>
      ) : (
        <div className="agent-stage">
          <div className="voice-orb" aria-hidden="true" />
          <h2>{t("কীভাবে সাহায্য করতে পারি?", "How can I help you?")}</h2>
          <p>{text
            ? t("প্রশ্ন লিখুন বা মাইকে বলে লিখুন।", "Type your question or tap the mic to dictate.")
            : t("শুরু করতে মাইক্রোফোনে চাপুন", "Tap the microphone to start")}</p>
        </div>
      )}

      <div className="agent-dock">
        {live && status && <p className="voice-local" role="status">{status}</p>}
        {text ? (
          <ChatComposer locale={locale} autoFocus={!sample} draft={draft} onDraft={setDraft}
            onPreview={previewMessage} onVoice={() => setMode("call")} live={live} />
        ) : (
          <div className="voice-controls">
            <Button variant="ghost" onClick={() => setMode("text")}>
              <span><Keyboard aria-hidden="true" /></span>{t("লিখুন", "Type")}
            </Button>
            <Button variant="ghost" className="voice-primary" onClick={() => setMode("call")}>
              <span><Mic aria-hidden="true" /></span>{t("ভয়েস শুরু করুন", "Start voice")}
            </Button>
            <Sheet>
              <SheetTrigger render={<Button variant="ghost" />}>
                <span><MessageSquareText aria-hidden="true" /></span>{t("নমুনা", "Samples")}
              </SheetTrigger>
              <SheetContent className="voice-samples" side="bottom" showCloseButton={false}>
                <SheetHeader>
                  <SheetTitle>{t("নমুনা চ্যাট বেছে নিন", "Choose a sample chat")}</SheetTitle>
                  <SheetClose render={<Button variant="ghost" size="icon-lg" aria-label={t("বন্ধ করুন", "Close")} />}>
                    <X aria-hidden="true" />
                  </SheetClose>
                </SheetHeader>
                {examples.map(({ slug, question }) => (
                  <Button key={slug} variant="ghost" onClick={() => onSample(slug)}>
                    {question}<ArrowRight aria-hidden="true" />
                  </Button>
                ))}
              </SheetContent>
            </Sheet>
          </div>
        )}
        {!text && (
          <p className="voice-privacy">
            <LockKeyhole aria-hidden="true" />
            {t("কলের শুরুতে মাইক্রোফোন বন্ধ থাকে।", "Your microphone stays off until you unmute.")}
          </p>
        )}
      </div>
    </div>
  );
}
