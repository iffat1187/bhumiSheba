"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import type { JourneyPreview } from "@/app/journey-examples";
import { CallDemo, type CallDemoHandle } from "@/components/call-demo";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { copyFor, languageTag, type Locale } from "@/lib/locale";

const slideDelay = 4000;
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
  questions: JourneyPreview[];
  locale: Locale;
  onOpen: (preview: JourneyPreview) => void;
}) {
  const t = copyFor(locale);
  const format = new Intl.NumberFormat(languageTag[locale]);
  const panel = useRef<HTMLDivElement>(null);
  const swipeStart = useRef<{ id: number; x: number; y: number; width: number } | null>(null);
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(true);
  const [paused, setPaused] = useState(false);
  const [dragging, setDragging] = useState(false);
  const reduceMotion = useSyncExternalStore(subscribeToMotion, prefersReducedMotion, () => false);
  const count = questions.length;
  const playing = !reduceMotion && !paused;
  const rotating = playing && inView && !dragging;
  const current = questions[active];
  const position = format.format(active + 1) + " / " + format.format(count);

  useEffect(() => {
    if (!panel.current || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting);
    });
    observer.observe(panel.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!rotating) return;
    let timer: number | undefined;

    function schedule() {
      window.clearTimeout(timer);
      if (document.hidden) return;
      timer = window.setTimeout(() => setActive((index) => (index + 1) % count), slideDelay);
    }

    schedule();
    document.addEventListener("visibilitychange", schedule);
    return () => {
      document.removeEventListener("visibilitychange", schedule);
      window.clearTimeout(timer);
    };
  }, [active, count, rotating]);

  function move(direction: number) {
    setActive((index) => (index + direction + count) % count);
  }

  function startSwipe(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    swipeStart.current = { id: event.pointerId, x: event.clientX, y: event.clientY, width: event.currentTarget.clientWidth };
    setDragging(true);
  }

  function dragSwipe(event: PointerEvent<HTMLDivElement>) {
    const start = swipeStart.current;
    if (!start || start.id !== event.pointerId || reduceMotion) return;
    const x = event.clientX - start.x;
    const distance = Math.max(-start.width, Math.min(start.width, x));
    event.currentTarget.style.setProperty("--swipe", distance + "px");
  }

  function finishSwipe(event: PointerEvent<HTMLDivElement>) {
    const start = swipeStart.current;
    if (!start || start.id !== event.pointerId) return;
    swipeStart.current = null;
    setDragging(false);
    event.currentTarget.style.removeProperty("--swipe");
    if (event.type !== "pointerup") return;
    const x = event.clientX - start.x;
    const y = event.clientY - start.y;
    if (Math.abs(x) < 40 || Math.abs(x) < Math.abs(y) * 1.25) return;
    move(x < 0 ? 1 : -1);
  }

  function openQuestion(event: MouseEvent<HTMLAnchorElement>) {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    onOpen(current);
  }

  return (
    <Card
      ref={panel}
      className="question-preview"
      role="region"
      aria-label={t("নাগরিকের নমুনা প্রশ্ন", "Sample citizen questions")}
      aria-roledescription={t("প্রশ্নের ক্যারোসেল", "carousel")}
      onFocusCapture={(event) => { if (event.target.matches(":focus-visible")) setPaused(true); }}
    >
      <div className="question-preview-meta">
        <Badge variant="outline" className="question-preview-badge">{t("নমুনা", "Sample")}</Badge>
        <span className="question-position" aria-hidden="true">{position}</span>
      </div>
      <div
        className="question-viewport"
        data-dragging={dragging}
        onPointerDown={startSwipe}
        onPointerMove={dragSwipe}
        onPointerUp={finishSwipe}
        onLostPointerCapture={finishSwipe}
        onPointerCancel={finishSwipe}
      >
        <div className="question-track">
          {questions.map(({ slug, question }, index) => {
            // Keep the adjacent questions one swipe away, including across the loop boundary.
            const ahead = (index - active + count) % count;
            const offset = ahead > count / 2 ? ahead - count : ahead;
            return (
              <blockquote
                className="question-slide"
                key={slug}
                aria-hidden={index !== active}
                data-adjacent={Math.abs(offset) <= 1}
                style={{ translate: `calc(${offset * 100}% + var(--swipe, 0px))` }}
              >
                <p id={"question-preview-" + slug}>“{question}”</p>
              </blockquote>
            );
          })}
        </div>
      </div>
      <p className="sr-only" aria-live={playing ? "off" : "polite"} aria-atomic="true">{position} {current.question}</p>
      <div className="question-preview-actions">
        <a
          href={"followUp" in current ? "#written-demo" : "#demo"}
          aria-describedby={"question-preview-" + current.slug}
          onClick={openQuestion}
          className={buttonVariants({ size: "lg", className: "question-example-action" })}
        >
          {t("এই প্রশ্নের নমুনা দেখুন", "Try this question")} <ArrowRight data-icon="inline-end" aria-hidden="true" />
        </a>
        <div className="question-controls" role="group" aria-label={t("প্রশ্ন বদলানোর নিয়ন্ত্রণ", "Question navigation")}>
          <Button type="button" variant="outline" size="icon-lg" aria-label={t("আগের প্রশ্ন", "Previous question")} onClick={() => move(-1)}>
            <ChevronLeft aria-hidden="true" />
          </Button>
          <Button type="button" variant="outline" size="lg" className="question-rotation" aria-disabled={reduceMotion} onClick={() => { if (!reduceMotion) setPaused(playing); }}>
            {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
            {playing ? t("বিরতি", "Pause") : t("চালান", "Play")}
          </Button>
          <Button type="button" variant="outline" size="icon-lg" aria-label={t("পরের প্রশ্ন", "Next question")} onClick={() => move(1)}>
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
  questions: JourneyPreview[];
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
            <QuestionPreview questions={questions} locale={locale} onOpen={(preview) => demo.current?.openExample(preview)} />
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
