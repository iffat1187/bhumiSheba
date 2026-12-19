"use client";

import { LoaderCircle, LogOut, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { authClient } from "@/lib/auth-client";
import { copyFor, localizedPath, type Locale } from "@/lib/locale";

function GoogleMark() {
  return (
    <svg aria-hidden="true" data-icon="inline-start" viewBox="0 0 48 48">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65Z" />
      <path fill="#FBBC05" d="M10.53 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19a24.04 24.04 0 0 0 0 21.56Z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.31-8.16 2.31-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z" />
    </svg>
  );
}

type AccessButtonProps = {
  locale: Locale;
  mode: "sign-in" | "sign-up" | "sign-out";
  initialError?: "cancelled" | "failed" | "verification";
};

export function AccessButton({ locale, mode, initialError }: AccessButtonProps) {
  const t = copyFor(locale);
  const exiting = mode === "sign-out";
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<AccessButtonProps["initialError"] | "limited">(initialError);
  const messages = {
    cancelled: t("Google দিয়ে সাইন ইন বাতিল হয়েছে। আবার চেষ্টা করতে পারেন।", "Google sign-in was cancelled. You can try again."),
    verification: t(
      "FERBEX আপনার Google অ্যাকাউন্ট যাচাই করতে পারেনি। আবার ‘Google দিয়ে চালিয়ে যান’ চাপুন।",
      "FERBEX couldn’t verify your Google account. Select Continue with Google to start again.",
    ),
    limited: t("খুব দ্রুত কয়েকবার চেষ্টা করেছেন। একটু অপেক্ষা করে আবার চেষ্টা করুন।", "Too many attempts. Wait a moment and try again."),
    failed: exiting
      ? t("সাইন আউট করা যায়নি। আবার চেষ্টা করুন।", "Couldn’t sign out. Please try again.")
      : t("Google দিয়ে সাইন ইন করা যায়নি। আবার চেষ্টা করুন।", "Couldn’t sign in with Google. Please try again."),
  };

  useEffect(() => {
    // Recheck the session when returning from Google or restoring a signed-out tab.
    function onShow(event: PageTransitionEvent) {
      if (event.persisted) window.location.reload();
    }
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  async function handleAccess() {
    if (pending) return;
    setPending(true);
    setError(undefined);
    let status;
    try {
      if (exiting) {
        const result = await authClient.signOut();
        if (result.data?.success) {
          window.location.replace(localizedPath(locale, "/"));
          return;
        }
        status = result.error?.status;
      } else {
        const result = await authClient.signIn.social({
          provider: "google",
          callbackURL: localizedPath(locale, "/agent"),
          errorCallbackURL: localizedPath(locale, `/${mode}`),
        });
        // Better Auth navigates to the provider after a successful response.
        if (result.data?.redirect && result.data.url) return;
        status = result.error?.status;
      }
    } catch {
      // Network errors and provider failures have the same retry action.
    }
    setPending(false);
    setError(status === 429 ? "limited" : "failed");
  }

  return (
    <div className="access-action">
      <Button
        type="button"
        variant="outline"
        size="lg"
        className={exiting ? "access-exit" : "access-google"}
        onClick={handleAccess}
        disabled={pending}
        aria-busy={pending}
      >
        {pending ? <LoaderCircle data-icon="inline-start" aria-hidden="true" className="motion-safe:animate-spin" />
          : exiting ? <LogOut data-icon="inline-start" aria-hidden="true" /> : <GoogleMark />}
        <span aria-live="polite">
          {exiting
            ? pending ? t("সাইন আউট হচ্ছে…", "Signing out…") : t("সাইন আউট", "Sign out")
            : pending ? t("Google খুলছে…", "Opening Google…") : t("Google দিয়ে চালিয়ে যান", "Continue with Google")}
        </span>
      </Button>
      {error && <p role="alert">{messages[error]}</p>}
    </div>
  );
}

export function AccessInfo({ locale }: { locale: Locale }) {
  const t = copyFor(locale);
  const items = [
    {
      label: t("গোপনীয়তা", "Privacy"),
      text: t(
        "সাইন ইন করলে Google থেকে আপনার নাম, ইমেইল, প্রোফাইল ছবি ও অ্যাকাউন্ট আইডি পায় FERBEX। এগুলো দিয়ে আপনার অ্যাকাউন্ট চেনা হয়। সাইন ইন চালু রাখতে এই ব্রাউজারে একটি কুকি রাখা হয়।",
        "Google shares your name, email, profile picture and account ID with FERBEX so we can identify your account. We use a cookie to keep you signed in on this browser.",
      ),
    },
    {
      label: t("সাইন ইন সহায়তা", "Sign-in help"),
      text: t(
        "প্রথমবার Google দিয়ে চালিয়ে গেলে আপনার FERBEX অ্যাকাউন্ট তৈরি হবে। পরে একই Google অ্যাকাউন্ট বেছে নিন। Google পেজ না খুললে ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।",
        "Continuing with Google creates your FERBEX account on your first visit. Choose the same Google account when you return. If Google doesn’t open, check your connection and try again.",
      ),
    },
  ];
  return items.map(({ label, text }) => (
    <Sheet key={label}>
      <SheetTrigger render={<Button variant="ghost" />}>{label}</SheetTrigger>
      <SheetContent side="bottom" showCloseButton={false} className="access-info">
        <SheetHeader>
          <SheetTitle>{label}</SheetTitle>
          <SheetDescription>{text}</SheetDescription>
        </SheetHeader>
        <SheetClose render={<Button variant="ghost" size="icon-lg" className="absolute top-3 right-3" aria-label={t("বন্ধ করুন", "Close")} />}>
          <X aria-hidden="true" />
        </SheetClose>
      </SheetContent>
    </Sheet>
  ));
}
