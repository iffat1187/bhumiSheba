"use client";

import { useRef, useState, type FormEvent } from "react";
import { ArrowUp, AudioLines, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";

const initialTranscript = [
  { speaker: "Agent", text: "Hi, thanks for calling. How can I help?" },
  { speaker: "Caller", text: "I’d like to book an appointment." },
  { speaker: "Agent", text: "Of course. What day works for you?" },
];

const waveform = [10, 14, 9, 18, 22, 10, 28, 19, 33, 21, 12, 26, 35, 22, 41, 30, 20, 34, 49, 27, 39, 23, 14, 34, 20, 29, 17, 11, 22, 14, 8, 19, 12, 8, 14];

export function CallDemo() {
  const [draft, setDraft] = useState("");
  const [reply, setReply] = useState("");
  const replyInput = useRef<HTMLInputElement>(null);

  function sendReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = draft.trim();
    if (!message) return;
    setReply(message);
    setDraft("");
  }

  function resetDemo() {
    setDraft("");
    setReply("");
    replyInput.current?.focus();
  }

  return (
    <section className="call-demo" id="demo" aria-labelledby="demo-title" tabIndex={-1}>
      <div className="demo-header">
        <span className="demo-icon"><AudioLines size={23} aria-hidden="true" /></span>
        <div className="demo-intro">
          <h2 id="demo-title">Sample call</h2>
          <p>Appointment inquiry</p>
        </div>
        <Button
          variant="ghost"
          size="icon-lg"
          aria-label="Reset sample call"
          disabled={!reply && !draft}
          onClick={resetDemo}
        >
          <RotateCcw aria-hidden="true" />
        </Button>
      </div>

      <div className="waveform" aria-hidden="true">
        {waveform.map((height, index) => <span key={index} style={{ height }} />)}
      </div>

      <ol className="transcript" aria-label="Sample transcript">
        {initialTranscript.map(({ speaker, text }) => (
          <li className="message" data-speaker={speaker} key={text}>
            <span className="message-speaker">{speaker}</span>
            <p>{text}</p>
          </li>
        ))}
      </ol>
      <div aria-live="polite">
        {reply && (
          <ol className="transcript reply-transcript" aria-label="Latest reply">
            <li className="message" data-speaker="Caller"><span className="message-speaker">Caller</span><p>{reply}</p></li>
            <li className="message" data-speaker="Agent"><span className="message-speaker">Agent</span><p>Thanks. I’ve noted your preferred time. The team can follow up to confirm.</p></li>
          </ol>
        )}
      </div>

      <form className="demo-form" onSubmit={sendReply}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="sample-reply">Reply as the caller</FieldLabel>
            <InputGroup>
              <InputGroupInput
                id="sample-reply"
                ref={replyInput}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="e.g. Thursday afternoon"
                maxLength={160}
                autoComplete="off"
              />
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  type="submit"
                  variant="default"
                  size="icon-sm"
                  aria-label="Send sample reply"
                  disabled={!draft.trim()}
                >
                  <ArrowUp aria-hidden="true" />
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
          </Field>
        </FieldGroup>
        <p className="demo-note">This is a simulated conversation.</p>
      </form>
    </section>
  );
}
