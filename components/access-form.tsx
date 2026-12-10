"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  AudioLines,
  BookOpen,
  MessageSquareText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function AccessForm({
  signup,
  next,
}: {
  signup: boolean;
  next: string;
}) {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setError("");
    setPending(true);
    try {
      const response = await fetch(
        "/api/auth/" + (signup ? "sign-up/email" : "sign-in/email"),
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: data.get("email"),
            password: data.get("password"),
            ...(signup && { name: data.get("name") }),
          }),
        },
      );
      if (!response.ok) {
        setError(
          response.status === 429
            ? "Too many attempts. Wait a minute and try again."
            : signup
              ? "Could not create your account. Check your details or try signing in."
              : "Could not sign in. Check your email and password and try again.",
        );
        return;
      }
      window.location.assign(next);
    } catch {
      setError(
        "The service could not be reached. Check your connection and try again.",
      );
    } finally {
      setPending(false);
    }
  }
  return (
    <main className="min-h-svh bg-[#f6f9f7] px-5 pb-12 text-[#102e2a] sm:px-10 lg:px-20">
      <div className="mx-auto flex max-w-[1180px] items-center justify-between gap-4 py-6">
        <Link className="text-[1.35rem] font-extrabold" href="/">
          VumiSheba
          <span className="ml-1 text-xs font-normal tracking-widest text-[#46615b]">
            {" "}
            / FERBEX
          </span>
        </Link>
        <Link className="text-sm" href="/guides">
          Browse guides ↗
        </Link>
      </div>
      <div className="mx-auto mt-3 grid max-w-[1050px] items-center gap-7 lg:mt-[clamp(20px,6vh,90px)] lg:grid-cols-2 lg:gap-[clamp(32px,6vw,100px)]">
        <aside className="rounded-[26px] bg-[#174c43] p-7 text-white sm:p-12 lg:p-[clamp(28px,4.5vw,72px)]">
          <div className="mb-9 text-[#b7dcca] max-lg:hidden" aria-hidden="true">
            <AudioLines size={54} />
          </div>
          <h2
            className="font-serif text-[clamp(2.2rem,3.8vw,3.65rem)] leading-[1.3]"
            lang="bn"
          >
            আপনার জমির প্রশ্ন,
            <br />
            আপনার ভাষায়।
          </h2>
          <p className="my-5 leading-relaxed text-[#e1eeea] lg:mb-10">
            Talk through a land question in Bangla, keep track of your
            conversations, and ask FERBEX for a hand.
          </p>
          <ul className="max-lg:hidden">
            <li className="my-3 flex items-center gap-3">
              <AudioLines size={18} /> Voice conversations
            </li>
            <li className="my-3 flex items-center gap-3">
              <BookOpen size={18} /> Source-backed guides
            </li>
            <li className="my-3 flex items-center gap-3">
              <MessageSquareText size={18} /> Private support tickets
            </li>
          </ul>
        </aside>
        <Card className="border-[#d6e3dd] bg-white p-3 shadow-none sm:p-8">
          <CardHeader>
            <CardTitle>
              <h1 className="text-[clamp(1.75rem,3vw,2.4rem)] leading-tight tracking-[-.04em]">
                {signup ? "Create your account" : "Welcome back"}
              </h1>
            </CardTitle>
            <p>
              {signup
                ? "Open your citizen workspace with an email and password."
                : "Sign in to your citizen workspace."}
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={submit}><FieldGroup>
              {signup && (
                <Field>
                  <FieldLabel htmlFor="name">
                    Your name
                  </FieldLabel>
                  <Input
                    className="h-[46px] w-full"
                    id="name"
                    name="name"
                    autoComplete="name"
                    required
                    maxLength={100}
                  />
                </Field>
              )}
              <Field>
                <FieldLabel htmlFor="email">
                  Email address
                </FieldLabel>
                <Input
                  className="h-[46px] w-full"
                  type="email"
                  id="email"
                  name="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="password">
                  Password
                </FieldLabel>
                <Input
                  className="h-[46px] w-full"
                  type="password"
                  id="password"
                  name="password"
                  autoComplete={signup ? "new-password" : "current-password"}
                  minLength={signup ? 10 : undefined}
                  maxLength={128}
                  required
                />
                {signup && (
                  <small className="text-sm leading-relaxed text-[#48615a]">
                    Use at least 10 characters.
                  </small>
                )}
              </Field>
              {signup && (
                <p>
                  By creating an account, you agree to the{" "}
                  <Link
                    className="text-[#175f4d] underline underline-offset-3"
                    href="/terms"
                  >
                    terms
                  </Link>{" "}
                  and acknowledge the{" "}
                  <Link
                    className="text-[#175f4d] underline underline-offset-3"
                    href="/privacy"
                  >
                    privacy policy
                  </Link>
                  .
                </p>
              )}
              {error && (
                <p role="alert" className="text-[#983526]">
                  {error}
                </p>
              )}
              <Button
                className="h-[46px] bg-[#174c43] text-white"
                size="lg"
                type="submit"
                disabled={pending}
              >
                {pending
                  ? "Please wait…"
                  : signup
                    ? "Create account"
                    : "Sign in"}
                <ArrowRight />
              </Button>
            </FieldGroup></form>
            <p className="mt-6">
              {signup ? "Already have an account? " : "New to VumiSheba? "}
              <Link
                className="text-[#175f4d] underline underline-offset-3"
                href={
                  (signup ? "/sign-in" : "/sign-up") +
                  "?next=" +
                  encodeURIComponent(next)
                }
              >
                {signup ? "Sign in" : "Create an account"}
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
