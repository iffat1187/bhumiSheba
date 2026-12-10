import Link from "next/link";
import { publicMeta } from "@/lib/public-seo";

export const metadata = publicMeta("Privacy policy · গোপনীয়তা নীতি", "How VumiSheba handles account, conversation and service information.", "/privacy");

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-300 px-4 py-14 sm:px-6 md:py-24">
      <p className="text-xs font-semibold tracking-wide text-primary uppercase">Service policies · <span lang="bn">সেবার নীতি</span></p>
      <h1 className="mt-4 max-w-4xl text-balance text-4xl font-semibold tracking-tight text-primary sm:text-5xl md:text-7xl">Privacy policy</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">A short explanation of the information needed to provide VumiSheba.</p>
      <div className="mt-10 grid max-w-3xl gap-6 text-[1.0625rem] leading-relaxed text-muted-foreground">
        <p className="text-sm">Effective 10 December 2026</p>
        <section>
          <h2 className="mb-2 text-2xl font-semibold tracking-tight text-primary">Information we receive</h2>
          <p>When you create an account or use the agent, we may receive your account identifier, the questions you submit and basic technical information needed to keep the service safe and working.</p>
        </section>
        <section>
          <h2 className="mb-2 text-2xl font-semibold tracking-tight text-primary">How we use it</h2>
          <p>We use this information to authenticate you, respond to requests, improve reliability and investigate abuse. A conversation does not form part of an official land record or application.</p>
        </section>
        <section>
          <h2 className="mb-2 text-2xl font-semibold tracking-tight text-primary">Voice and typed conversations</h2>
          <p>When voice is configured, LiveKit carries your microphone audio and OpenAI processes the conversation. When typed replies are configured, OpenAI receives your question and recent messages from that conversation so it can answer in context.</p>
        </section>
        <section>
          <h2 className="mb-2 text-2xl font-semibold tracking-tight text-primary">Sharing and retention</h2>
          <p>The app stores typed messages and available voice transcripts in your conversation history. Saved conversations remain available until deleted. We share information with service providers as needed to operate VumiSheba and when disclosure is required by law.</p>
        </section>
        <section>
          <h2 className="mb-2 text-2xl font-semibold tracking-tight text-primary">Your choices</h2>
          <p>You can delete individual conversations from <Link className="font-medium text-primary underline underline-offset-4" href="/app/history">Conversation history</Link>. To ask FERBEX to remove your account and associated data, sign in and send a private deletion request from <Link className="font-medium text-primary underline underline-offset-4" href="/account">Account</Link>. You can follow the response in your support tickets. External websites have their own privacy policies.</p>
        </section>
      </div>
    </article>
  );
}
