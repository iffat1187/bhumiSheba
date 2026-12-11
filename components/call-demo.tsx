"use client";

import { useRef, useState, type FormEvent } from "react";
import { ArrowRight, ArrowUp, AudioLines, ChevronDown, ClipboardList, ExternalLink, RotateCcw, Route } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";

const turns = [
  { speaker: "নাগরিক", text: "মায়ের জমিতে আমাদের সবার নাম তুলতে চাই।" },
  { speaker: "FERBEX", text: "জমি কোন উপজেলা বা ভূমি সার্কেলে? ওয়ারিশ সনদ আছে? যৌথ খতিয়ান চান, নাকি পৃথক খতিয়ান?" },
  { speaker: "নাগরিক", text: "নবশাল উপজেলায়। ওয়ারিশ সনদ আছে, যৌথ খতিয়ান চাই।" },
];

const waveform = [8, 13, 9, 20, 15, 25, 12, 19, 28, 15, 21, 13, 19, 24, 12, 17, 11, 20, 27, 14, 23, 16, 19, 10, 14, 8, 12, 7];

export function CallDemo() {
  const [draft, setDraft] = useState("");
  const [reply, setReply] = useState("");
  const [showError, setShowError] = useState(false);
  const [replay, setReplay] = useState(0);
  const replyInput = useRef<HTMLInputElement>(null);
  const typedDemo = useRef<HTMLDetailsElement>(null);

  function sendReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = draft.trim();
    if (!message) {
      setShowError(true);
      replyInput.current?.focus();
      return;
    }
    setReply(message);
    setDraft("");
  }

  function resetDemo() {
    setDraft("");
    setReply("");
    setShowError(false);
    setReplay((previous) => previous + 1);
    if (typedDemo.current?.open) replyInput.current?.focus();
  }

  return (
    <section className="call-demo" id="demo" aria-labelledby="demo-title" tabIndex={-1}>
      <header className="demo-header">
        <span className="demo-icon"><AudioLines aria-hidden="true" /></span>
        <div className="demo-intro">
          <h2 id="demo-title">FERBEX কলিং এজেন্ট</h2>
          <p>উত্তরাধিকার সূত্রে নামজারি</p>
        </div>
        <Badge variant="secondary">নমুনা কল</Badge>
      </header>
      <div className="demo-audio">
        <div className="waveform" aria-hidden="true">
          {waveform.map((height, index) => <span key={index} style={{ height }} />)}
        </div>
        <Button variant="ghost" size="icon-lg" type="button" aria-label="নমুনা কল আবার দেখুন" onClick={resetDemo}>
          <RotateCcw aria-hidden="true" />
        </Button>
      </div>
      <div key={replay}>
        <ol className="transcript" aria-label="কাল্পনিক কথোপকথন">
          {turns.map(({ speaker, text }, index) => (
            <li className="message demo-reveal" key={text} data-speaker={speaker} style={{ animationDelay: index * 130 + "ms" }}>
              <span className="message-speaker">{speaker}</span>
              <p>{text}</p>
            </li>
          ))}
        </ol>
        <dl className="demo-outcomes demo-reveal">
          <div>
            <dt><ClipboardList aria-hidden="true" />প্রযোজ্য কাগজ</dt>
            <dd>ওয়ারিশ সনদ ও বর্তমান খতিয়ান</dd>
          </div>
          <div>
            <dt><ArrowRight aria-hidden="true" />পরের করণীয়</dt>
            <dd>মৌজা ও দাগ নম্বর মিলিয়ে নিন</dd>
          </div>
          <div>
            <dt><Route aria-hidden="true" />সরকারি সেবার পথ</dt>
            <dd><a href="https://mutation.land.gov.bd/nirdeshika">সরকারি ই-নামজারি নির্দেশিকা <ExternalLink aria-hidden="true" /></a></dd>
          </div>
        </dl>
      </div>
      <details className="typed-demo" ref={typedDemo}>
        <summary>লিখে নমুনা দেখুন <ChevronDown aria-hidden="true" /></summary>
        <form className="demo-form" onSubmit={sendReply}>
          <FieldGroup>
            <Field data-invalid={showError || undefined}>
              <FieldLabel htmlFor="sample-reply">আপনার জমির কাজটি লিখুন</FieldLabel>
              <InputGroup>
                <InputGroupInput
                  id="sample-reply"
                  ref={replyInput}
                  value={draft}
                  onChange={(event) => {
                    setShowError(false);
                    setDraft(event.target.value);
                  }}
                  placeholder="যেমন — বাবার জমিতে আমাদের সবার নাম তুলতে চাই"
                  maxLength={160}
                  autoComplete="off"
                  aria-invalid={showError || undefined}
                  aria-describedby={showError ? "demo-note demo-error" : "demo-note"}
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupButton type="submit" variant="default" size="icon-sm" aria-label="নমুনা প্রশ্ন পাঠান">
                    <ArrowUp aria-hidden="true" />
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
            </Field>
          </FieldGroup>
          {showError && <p className="demo-error" id="demo-error" role="alert">জমির কাজটি লিখে শুরু করুন।</p>}
          <p className="demo-note" id="demo-note">অনুশীলনের জন্য কাল্পনিক তথ্য ব্যবহার করুন। লেখা এই পেজেই থাকে।</p>
          <div aria-live="polite">
            {reply && (
              <div className="written-reply">
                <p><strong>নমুনা প্রশ্ন</strong> {reply}</p>
                <p><strong>নমুনা জিজ্ঞাসা</strong> জমি কোন এলাকায়? কাজটি নামজারি, রেকর্ড, কর নাকি অন্য কিছু নিয়ে?</p>
                <a href="#support">সহায়তার পথ দেখুন <ArrowRight aria-hidden="true" /></a>
              </div>
            )}
          </div>
        </form>
      </details>
    </section>
  );
}
