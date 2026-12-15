"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import type { JourneySlug } from "@/app/journey-examples";
import { CallDemo, type CallDemoHandle } from "@/components/call-demo";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { copyFor, languageTag, type Locale } from "@/lib/locale";

type Question = { slug: JourneySlug; question: string };

const slideDelay = 6000;
const motionPreference = "(prefers-reduced-motion: reduce)";

function subscribeToMotion(notify: () => void) {
  const query = window.matchMedia?.(motionPreference);
  query?.addEventListener("change", notify);
  return () => query?.removeEventListener("change", notify);
}

function prefersReducedMotion() {
  return window.matchMedia?.(motionPreference).matches ?? false;
}

function QuestionPreview({ questions, locale, onOpen }: {
  questions: Question[];
  locale: Locale;
  onOpen: (slug: JourneySlug) => void;
}) {
  const t = copyFor(locale);
  const format = new Intl.NumberFormat(languageTag[locale]);
  const panel = useRef<HTMLDivElement>(null);
  const touchStart = useRef<{ id: number; x: number; y: number } | null>(null);
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);
  const [paused, setPaused] = useState(false);
  const reduceMotion = useSyncExternalStore(subscribeToMotion, prefersReducedMotion, () => false);
  const last = questions.length - 1;
  const canPlay = !reduceMotion && active < last;
  const playing = canPlay && !paused;
  const current = questions[active];
  const position = format.format(active + 1) + " / " + format.format(questions.length);

  useEffect(() => {
    if (!panel.current || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting && entry.intersectionRatio >= 0.5);
    }, { threshold: 0.5 });
    observer.observe(panel.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || !inView) return;
    let timer: number | undefined;

    function schedule() {
      window.clearTimeout(timer);
      if (document.hidden) return;
      timer = window.setTimeout(() => setActive((index) => Math.min(index + 1, last)), slideDelay);
    }

    schedule();
    document.addEventListener("visibilitychange", schedule);
    return () => {
      document.removeEventListener("visibilitychange", schedule);
      window.clearTimeout(timer);
    };
  }, [active, inView, last, playing]);

  function move(direction: number) {
    setPaused(true);
    setActive((index) => Math.min(last, Math.max(0, index + direction)));
  }

  function startSwipe(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.pointerType === "mouse") return;
    setPaused(true);
    touchStart.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
  }

  function finishSwipe(event: PointerEvent<HTMLDivElement>) {
    const start = touchStart.current;
    if (!start || start.id !== event.pointerId) return;
    touchStart.current = null;
    const x = event.clientX - start.x;
    const y = event.clientY - start.y;
    if (Math.abs(x) < 40 || Math.abs(x) < Math.abs(y) * 1.25) return;
    move(x < 0 ? 1 : -1);
  }

  function openQuestion(event: MouseEvent<HTMLAnchorElement>) {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    setPaused(true);
    onOpen(current.slug);
  }

  return (
    <Card
      ref={panel}
      className="question-preview"
      role="region"
      aria-label={t("নাগরিকের নমুনা প্রশ্ন", "Sample citizen questions")}
      aria-roledescription={t("প্রশ্নের ক্যারোসেল", "carousel")}
      onPointerEnter={(event) => { if (event.pointerType === "mouse") setPaused(true); }}
      onFocusCapture={(event) => { if (event.target.matches(":focus-visible")) setPaused(true); }}
    >
      <div className="question-preview-meta">
        <Badge variant="outline" className="question-preview-badge">{t("নমুনা", "Sample")}</Badge>
        <span className="question-position" aria-hidden="true">{position}</span>
      </div>
      <div
        className="question-viewport"
        onPointerDown={startSwipe}
        onPointerUp={finishSwipe}
        onPointerCancel={() => { touchStart.current = null; }}
      >
        <div className="question-track" style={{ transform: `translateX(-${active * 100}%)` }}>
          {questions.map(({ slug, question }, index) => (
            <blockquote className="question-slide" key={slug} aria-hidden={index !== active}>
              <p id={"question-preview-" + slug}>“{question}”</p>
            </blockquote>
          ))}
        </div>
      </div>
      <p className="sr-only" aria-live={playing ? "off" : "polite"} aria-atomic="true">{position} {current.question}</p>
      <div className="question-preview-actions">
        <a
          href="#demo"
          aria-describedby={"question-preview-" + current.slug}
          onClick={openQuestion}
          className={buttonVariants({ size: "lg", className: "question-example-action" })}
        >
          {t("এই প্রশ্নের নমুনা দেখুন", "Try this question")} <ArrowRight data-icon="inline-end" aria-hidden="true" />
        </a>
        <div className="question-controls" role="group" aria-label={t("প্রশ্ন বদলানোর নিয়ন্ত্রণ", "Question navigation")}>
          <Button type="button" variant="outline" size="icon-lg" aria-label={t("আগের প্রশ্ন", "Previous question")} aria-disabled={active === 0} onClick={() => move(-1)}>
            <ChevronLeft aria-hidden="true" />
          </Button>
          <Button type="button" variant="outline" size="lg" className="question-rotation" aria-disabled={!canPlay} onClick={() => { if (canPlay) setPaused(playing); }}>
            {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
            {playing ? t("বিরতি", "Pause") : t("চালান", "Play")}
          </Button>
          <Button type="button" variant="outline" size="icon-lg" aria-label={t("পরের প্রশ্ন", "Next question")} aria-disabled={active === last} onClick={() => move(1)}>
            <ChevronRight aria-hidden="true" />
          </Button>
        </div>
      </div>
    </Card>
  );
}

export function HeroJourney({ intro, note, questions, locale, children }: {
  intro: ReactNode;
  note: ReactNode;
  questions: Question[];
  locale: Locale;
  children: ReactNode;
}) {
  const demo = useRef<CallDemoHandle>(null);

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="shell hero-grid">
          <div className="hero-copy">{intro}</div>
          <div className="hero-question-wrap">
            <div className="survey-art" aria-hidden="true">
              <span className="survey-plot survey-plot-main" />
              <span className="survey-plot survey-plot-side" />
              <span className="survey-marker survey-marker-top" />
              <span className="survey-marker survey-marker-bottom" />
            </div>
            <QuestionPreview questions={questions} locale={locale} onOpen={(slug) => demo.current?.openExample(slug)} />
          </div>
          <div className="hero-note">{note}</div>
        </div>
      </section>
      {children}
      <div className="shell demo-shell">
        <CallDemo locale={locale} ref={demo} />
      </div>
    </>
  );
}
