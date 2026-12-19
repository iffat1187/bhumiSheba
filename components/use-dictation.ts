"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { copyFor, type Locale } from "@/lib/locale";

// TypeScript includes the Web Speech result types, but not both browser constructors.
type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onstart: () => void;
  onresult: (event: { results: SpeechRecognitionResultList }) => void;
  onerror: (event: { error: string }) => void;
  onend: () => void;
  start(): void;
  stop(): void;
  abort(): void;
};

type SpeechWindow = Window & {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};

type Phase = "idle" | "starting" | "listening" | "finishing";

export function dictationError(code: string, locale: Locale) {
  const t = copyFor(locale);
  switch (code) {
    case "unsupported":
    case "language-not-supported":
    case "service-not-allowed":
      return t("এই ব্রাউজারে কথা থেকে লেখা যাচ্ছে না। কিবোর্ডের মাইক ব্যবহার করুন বা টাইপ করুন।",
        "Dictation is unavailable here. Use your keyboard’s microphone or type instead.");
    case "not-allowed":
      return t("ব্রাউজারের সাইট সেটিংসে মাইক্রোফোনের অনুমতি দিয়ে আবার চেষ্টা করুন।",
        "Allow microphone access in your browser’s site settings and try again.");
    case "audio-capture":
      return t("মাইক্রোফোন পাওয়া যাচ্ছে না। সংযোগ পরীক্ষা করুন।", "Check that your microphone is connected and available.");
    case "no-speech":
      return t("কথা শোনা যায়নি। আবার মাইকে চাপুন।", "No speech detected. Tap the microphone to try again.");
    case "timeout":
      return t("কথা থেকে লেখার সময় শেষ হয়েছে। আবার মাইকে চাপুন।", "Dictation timed out. Tap the mic to try again.");
    case "network":
      return t("কথা থেকে লেখার সেবায় সংযোগ হয়নি। ইন্টারনেট পরীক্ষা করুন বা টাইপ করুন।",
        "Couldn’t reach the speech service. Check your connection or type instead.");
    default:
      return t("কথা থেকে লেখা যায়নি। আবার চেষ্টা করুন বা টাইপ করুন।", "Dictation failed. Try again or type instead.");
  }
}

export function useDictation(locale: Locale, onAccept: (text: string) => void, mode: "draft" | "call" = "draft") {
  const current = useRef<Recognition | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState("");

  const release = useCallback(() => {
    const recognition = current.current;
    // Invalidate this session before abort can deliver a late result or end event.
    current.current = null;
    recognition?.abort();
  }, []);

  const cancel = useCallback(() => {
    release();
    setPhase("idle");
    setTranscript("");
  }, [release]);

  const finish = useCallback(() => {
    if (!current.current || phase !== "listening") return;
    setPhase("finishing");
    try {
      current.current.stop();
    } catch {
      cancel();
      setError("unavailable");
    }
  }, [phase, cancel]);

  useEffect(() => {
    function leave() {
      if (current.current) cancel();
    }
    function onHidden() {
      if (document.hidden) leave();
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") leave();
    }
    window.addEventListener("pagehide", leave);
    document.addEventListener("visibilitychange", onHidden);
    document.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pagehide", leave);
      document.removeEventListener("visibilitychange", onHidden);
      document.removeEventListener("keydown", onKey);
      release();
    };
  }, [cancel, release]);

  // A browser can stop delivering events if permission or the speech service stalls.
  useEffect(() => {
    if (phase === "idle") return;
    const recognition = current.current;
    const timer = window.setTimeout(() => {
      if (!recognition || current.current !== recognition) return;
      if (phase === "listening") return finish();
      cancel();
      setError("timeout");
    }, phase === "finishing" ? 8000 : 60000);
    return () => window.clearTimeout(timer);
  }, [phase, cancel, finish]);

  function start() {
    if (current.current) return;
    const browser = window as SpeechWindow;
    const Recognizer = browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
    if (!Recognizer || window.isSecureContext === false) {
      setError("unsupported");
      return;
    }

    setError("");
    setPhase("starting");
    try {
      const recognition = new Recognizer();
      current.current = recognition;
      recognition.lang = locale === "bn" ? "bn-BD" : "en-US";
      recognition.continuous = mode === "call";
      recognition.interimResults = true;
      let committed = 0;
      let latest = "";
      recognition.onstart = () => {
        if (current.current === recognition) setPhase("listening");
      };
      recognition.onresult = ({ results }) => {
        if (current.current !== recognition) return;
        // A continuous session repeats earlier results. Keep only its unfinished tail editable.
        if (mode === "call") {
          while (results[committed]?.isFinal) {
            const text = results[committed++][0].transcript.trim();
            if (text) onAccept(text);
          }
        }
        latest = Array.from(results).slice(committed).map((result) => result[0].transcript.trim()).join(" ").trim();
        setTranscript(latest);
      };
      recognition.onerror = ({ error }) => {
        if (current.current !== recognition) return;
        cancel();
        setError(error);
      };
      recognition.onend = () => {
        if (current.current !== recognition) return;
        current.current = null;
        setPhase("idle");
        setTranscript("");
        if (latest) onAccept(latest);
        else if (!committed) setError("no-speech");
      };
      recognition.start();
    } catch (cause) {
      cancel();
      setError(cause instanceof DOMException && cause.name === "NotAllowedError" ? "not-allowed" : "unavailable");
    }
  }

  return { phase, transcript, error, start, finish, cancel, clearError: () => setError("") };
}
