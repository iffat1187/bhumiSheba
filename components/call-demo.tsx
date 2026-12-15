"use client";

import { useCallback, useEffect, useImperativeHandle, useRef, useState, type FormEvent, type Ref } from "react";
import { Checkbox } from "@base-ui/react/checkbox";
import Link from "next/link";
import { ArrowRight, ArrowUp, AudioLines, Check, ChevronDown, ClipboardList, ExternalLink, Play, RotateCcw, Route, Square } from "lucide-react";
import { getJourneyExamples, type JourneyPreview } from "@/app/journey-examples";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { copyFor, languageTag, localizedPath, type Locale } from "@/lib/locale";
import { playSampleAudio, releaseSampleAudio } from "@/lib/sample-audio";

const waveform = [7, 12, 8, 17, 11, 20, 13, 8, 14, 9, 6];
const stageDelays = [520, 600, 720];
const resultStage = stageDelays.length;
const examples = { bn: getJourneyExamples("bn"), en: getJourneyExamples("en") };
const welcomeSource = "/audio/bhumi-seba-welcome.m4a";

export type CallDemoHandle = { openExample: (preview: JourneyPreview) => void };

export function CallDemo({ locale = "bn", ref }: { locale?: Locale; ref?: Ref<CallDemoHandle> }) {
  const t = copyFor(locale);
  const journeyExamples = examples[locale];
  const format = new Intl.NumberFormat(languageTag[locale]);
  const phases = [t("নাগরিকের প্রশ্ন", "Citizen’s question"), t("তথ্য মিলিয়ে দেখা", "Checking details"), t("নমুনা ফল", "Sample result")];
  const findingService = t("প্রাসঙ্গিক সেবা খোঁজা হচ্ছে", "Finding the relevant service");
  const [draft, setDraft] = useState("");
  const [reply, setReply] = useState<{ question: string; followUp: string } | null>(null);
  const [showError, setShowError] = useState(false);
  const [session, setSession] = useState({ choice: 0, stage: resultStage, run: 0, animate: false });
  const [checked, setChecked] = useState<Record<string, string[]>>({});
  const [welcomePlaying, setWelcomePlaying] = useState(false);
  const replyInput = useRef<HTMLInputElement>(null);
  const writtenDemo = useRef<HTMLDetailsElement>(null);
  const section = useRef<HTMLElement>(null);
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const focusResult = useRef(false);
  const welcomeAudio = useRef<HTMLAudioElement>(null);

  const { choice, stage, run, animate } = session;
  const { slug, title, question, followUp, demo } = journeyExamples[choice];
  const citizen = t("নাগরিক", "Citizen");
  const turns = [
    { speaker: "citizen", label: citizen, text: question },
    { speaker: "agent", label: "FERBEX", text: followUp },
    { speaker: "citizen", label: citizen, text: demo.reply },
  ];
  const completed = checked[slug] ?? [];
  const showResult = stage === resultStage;
  const searching = stage === resultStage - 1;
  const phase = showResult ? 2 : stage > 0 ? 1 : 0;

  const playWelcome = useCallback(() => {
    const player = welcomeAudio.current ?? new Audio(welcomeSource);
    welcomeAudio.current = player;

    function syncPlayback() {
      if (welcomeAudio.current === player) {
        setWelcomePlaying(!player.paused && !player.ended && !player.error);
      }
    }

    player.onplay = syncPlayback;
    player.onpause = syncPlayback;
    player.onended = syncPlayback;
    player.onerror = syncPlayback;
    if (player.error) player.load();
    player.currentTime = 0;
    void playSampleAudio(player).catch(syncPlayback);
  }, []);

  useEffect(() => {
    if (locale !== "bn") return;

    function handleWelcomeLink(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      const isWelcomeLink = event.composedPath().some((node) =>
        node instanceof HTMLAnchorElement && node.hasAttribute("data-demo-welcome"),
      );
      if (isWelcomeLink) playWelcome();
    }

    document.addEventListener("click", handleWelcomeLink, true);
    let directEntryFrame: number | undefined;
    if (window.location.hash === "#demo") {
      directEntryFrame = window.requestAnimationFrame(() => {
        if (!welcomeAudio.current && window.location.hash === "#demo") playWelcome();
      });
    }

    return () => {
      document.removeEventListener("click", handleWelcomeLink, true);
      if (directEntryFrame !== undefined) window.cancelAnimationFrame(directEntryFrame);
      const player = welcomeAudio.current;
      welcomeAudio.current = null;
      if (player) releaseSampleAudio(player);
    };
  }, [locale, playWelcome]);

  useEffect(() => {
    if (showResult) {
      if (focusResult.current) {
        resultHeading.current?.focus();
        focusResult.current = false;
      }
      return;
    }
    const timer = window.setTimeout(() => {
      setSession((current) => current.run === run && current.stage === stage
        ? { ...current, stage: stage + 1 }
        : current);
    }, stageDelays[stage]);
    return () => window.clearTimeout(timer);
  }, [run, showResult, stage]);

  function toggleWelcome() {
    const player = welcomeAudio.current;
    if (player && !player.paused && !player.ended && !player.error) {
      player.pause();
      player.currentTime = 0;
    } else {
      playWelcome();
    }
  }

  function startDemo(chosen: number) {
    welcomeAudio.current?.pause();
    focusResult.current = false;
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    setSession((current) => ({
      choice: chosen,
      stage: reduceMotion ? resultStage : 0,
      run: current.run + 1,
      animate: !reduceMotion,
    }));
  }

  useImperativeHandle(ref, () => ({
    openExample(preview) {
      if ("followUp" in preview) {
        welcomeAudio.current?.pause();
        setShowError(false);
        setReply(preview);
        if (writtenDemo.current) {
          writtenDemo.current.open = true;
          writtenDemo.current.focus({ preventScroll: true });
        }
        return;
      }
      const index = journeyExamples.findIndex((example) => example.slug === preview.slug);
      if (index === -1) return;
      startDemo(index);
      section.current?.focus({ preventScroll: true });
    },
  }));

  function revealResult() {
    if (showResult) {
      resultHeading.current?.focus();
    } else {
      focusResult.current = true;
    }
    setSession((current) => ({ ...current, stage: resultStage, animate: false }));
  }

  function toggleItem(item: string, isChecked: boolean) {
    setChecked((current) => {
      const items = current[slug] ?? [];
      return {
        ...current,
        [slug]: isChecked ? [...items, item] : items.filter((entry) => entry !== item),
      };
    });
  }

  function sendReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = draft.trim();
    if (!message) {
      setShowError(true);
      replyInput.current?.focus();
      return;
    }
    setReply({
      question: message,
      followUp: t("জমি কোন এলাকায়? কাজটি নামজারি, রেকর্ড, কর নাকি অন্য কিছু নিয়ে?", "Where is the land? Is this about mutation, records, tax, or something else?"),
    });
    setDraft("");
  }

  function resetDemo() {
    setDraft("");
    setReply(null);
    setShowError(false);
    setChecked((current) => ({ ...current, [slug]: [] }));
    startDemo(choice);
  }

  return (
    <section className="call-demo" id="demo" aria-labelledby="demo-title" tabIndex={-1} ref={section}>
      <header className="demo-header">
        <span className="demo-icon"><AudioLines aria-hidden="true" /></span>
        <div className="demo-intro">
          <h2 id="demo-title">{t("FERBEX কলিং এজেন্ট", "FERBEX Calling Agent")}</h2>
          <p>{title}</p>
        </div>
        <Badge variant="secondary">{t("নমুনা কল", "Sample call")}</Badge>
      </header>
      {locale === "bn" && (
        <div className="demo-welcome">
          <Button variant="outline" size="lg" type="button" className="min-h-11" onClick={toggleWelcome}>
            {welcomePlaying ? <Square data-icon="inline-start" aria-hidden="true" /> : <Play data-icon="inline-start" aria-hidden="true" />}
            {welcomePlaying ? "স্বাগতবার্তা বন্ধ করুন" : "স্বাগতবার্তা শুনুন"}
          </Button>
        </div>
      )}
      <div className="demo-picker" role="group" aria-labelledby="demo-picker-label">
        <p id="demo-picker-label">{t("একটি প্রশ্ন বেছে নিন", "Choose a question")}</p>
        <div className="demo-options">
          {journeyExamples.map(({ slug: key, demo: example }, index) => (
            <Button
              key={key}
              type="button"
              variant="outline"
              className="demo-option"
              aria-pressed={choice === index}
              onClick={() => startDemo(index)}
            >
              {example.option}
            </Button>
          ))}
        </div>
      </div>
      <div className="demo-progress">
        <ol aria-label={t("কথোপকথনের অগ্রগতি", "Conversation progress")}>
          {phases.map((label, index) => (
            <li key={label} aria-current={index === phase ? "step" : undefined} data-reached={index <= phase}>
              {label}
            </li>
          ))}
        </ol>
        <div className="demo-actions">
          <Button variant="ghost" size="lg" type="button" onClick={resetDemo}>
            <RotateCcw data-icon="inline-start" aria-hidden="true" /> {t("আবার দেখুন", "Replay")}
          </Button>
          <Button variant="outline" size="lg" type="button" aria-controls="demo-result" onClick={revealResult}>
            {t("ফল দেখুন", "See result")} <ArrowRight data-icon="inline-end" aria-hidden="true" />
          </Button>
        </div>
      </div>
      <p className="sr-only" role="status">
        {showResult ? t("নমুনা ফল ও চেকলিস্ট প্রস্তুত।", "The sample result and checklist are ready.") : searching ? findingService : ""}
      </p>
      <div className="demo-body" key={run} data-animate={animate}>
        <div className="demo-conversation">
          <h3 id="demo-transcript-title">{t("নমুনা কথোপকথন", "Sample conversation")}</h3>
          <ol className="transcript" aria-labelledby="demo-transcript-title">
            {turns.map(({ speaker, label, text }, index) => (
              <li className="message demo-reveal" key={text} data-speaker={speaker} data-revealed={index <= stage} aria-hidden={index > stage || undefined}>
                <span className="message-speaker">{label}</span>
                <p>{text}</p>
              </li>
            ))}
          </ol>
          <div className="demo-searching" data-searching={searching} aria-hidden="true">
            <div className="waveform">
              {waveform.map((height, index) => <span key={index} style={{ height, animationDelay: (index % 4) * 32 + "ms" }} />)}
            </div>
            <span>{findingService}</span>
          </div>
        </div>
        <section className="demo-result demo-reveal" id="demo-result" aria-labelledby="demo-result-title" data-revealed={showResult} inert={!showResult} aria-hidden={!showResult || undefined}>
          <div className="demo-result-header">
            <h3 id="demo-result-title" tabIndex={-1} ref={resultHeading}>{t("নমুনা ফল", "Sample result")}</h3>
            <span className="demo-check-count" aria-live="polite">{format.format(completed.length)} / {format.format(demo.checklist.length)} {t("প্রস্তুত", "ready")}</span>
          </div>
          <fieldset className="demo-checklist">
            <legend><ClipboardList aria-hidden="true" /> {t("নমুনা চেকলিস্ট", "Sample checklist")}</legend>
            <p className="demo-checklist-note">{t("যা গুছিয়েছেন, তাতে টিক দিন।", "Tick the items you’ve gathered.")}</p>
            <ul>
              {demo.checklist.map((item) => (
                <li key={item}>
                  <label>
                    <Checkbox.Root
                      className="demo-checkbox"
                      aria-label={item}
                      checked={completed.includes(item)}
                      onCheckedChange={(value) => toggleItem(item, value)}
                    >
                      <Checkbox.Indicator className="demo-checkmark" keepMounted>
                        <Check aria-hidden="true" />
                      </Checkbox.Indicator>
                    </Checkbox.Root>
                    <span>{item}</span>
                  </label>
                </li>
              ))}
            </ul>
          </fieldset>
          <dl className="demo-outcomes">
            <div>
              <dt><ArrowRight aria-hidden="true" />{t("পরের করণীয়", "Next step")}</dt>
              <dd>{demo.nextStep}</dd>
            </div>
            <div>
              <dt><Route aria-hidden="true" />{t("সরকারি সেবার পথ", "Official service")}</dt>
              <dd><a href={demo.officialLink.href}>{demo.officialLink.name} <ExternalLink aria-hidden="true" /></a></dd>
            </div>
          </dl>
          <Link className={buttonVariants({ size: "lg", className: "demo-service-link" })} href={localizedPath(locale, "/services/" + slug)} prefetch={false}>
            {t("সেবার বিস্তারিত দেখুন", "See service details")} <ArrowRight data-icon="inline-end" aria-hidden="true" />
          </Link>
        </section>
      </div>
      <details className="typed-demo" id="written-demo" ref={writtenDemo} tabIndex={-1}>
        <summary>{t("লিখে নমুনা দেখুন", "Try the written sample")} <ChevronDown aria-hidden="true" /></summary>
        <form className="demo-form" onSubmit={sendReply}>
          <FieldGroup>
            <Field data-invalid={showError || undefined}>
              <FieldLabel htmlFor="sample-reply">{t("আপনার জমির কাজটি লিখুন", "Describe your land matter")}</FieldLabel>
              <InputGroup>
                <InputGroupInput
                  id="sample-reply"
                  ref={replyInput}
                  value={draft}
                  onChange={(event) => {
                    setShowError(false);
                    setDraft(event.target.value);
                  }}
                  placeholder={t("যেমন — বাবার জমিতে আমাদের সবার নাম তুলতে চাই", "For example, I want to add all our names to my father’s land record")}
                  maxLength={160}
                  autoComplete="off"
                  aria-invalid={showError || undefined}
                  aria-describedby={showError ? "demo-note demo-error" : "demo-note"}
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupButton type="submit" variant="default" size="icon-sm" aria-label={t("নমুনা প্রশ্ন পাঠান", "Send sample question")}>
                    <ArrowUp aria-hidden="true" />
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
            </Field>
          </FieldGroup>
          {showError && <p className="demo-error" id="demo-error" role="alert">{t("জমির কাজটি লিখে শুরু করুন।", "Describe the land matter to get started.")}</p>}
          <p className="demo-note" id="demo-note">{t("অনুশীলনের জন্য কাল্পনিক তথ্য ব্যবহার করুন। লেখা এই পেজেই থাকে।", "Use fictional information in this sample. What you type stays on this page.")}</p>
          <div aria-live="polite">
            {reply && (
              <div className="written-reply">
                <p><strong>{t("নমুনা প্রশ্ন", "Sample question")}</strong> {reply.question}</p>
                <p><strong>{t("নমুনা জিজ্ঞাসা", "Sample follow-up")}</strong> {reply.followUp}</p>
                <a href="#support">{t("সহায়তার পথ দেখুন", "Find help")} <ArrowRight aria-hidden="true" /></a>
              </div>
            )}
          </div>
        </form>
      </details>
    </section>
  );
}
