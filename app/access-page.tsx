import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AccessButton, AccessInfo } from "@/components/access-controls";
import { LanguageSwitch } from "@/components/language-switch";
import { Brand } from "@/components/site-header";
import { ThemeControl } from "@/components/theme-control";
import { VoiceAgent } from "@/components/voice-agent";
import { getAuth } from "@/lib/auth.mts";
import { copyFor, localizedPath, type Locale } from "@/lib/locale";
import "./access.css";

export type AccessPageProps = {
  searchParams: Promise<{ error?: string | string[] }>;
};

async function currentCitizen() {
  const requestHeaders = await headers();
  try {
    const session = await getAuth().api.getSession({ headers: requestHeaders });
    return session?.user ?? null;
  } catch {
    // Public previews can run without credentials. Never render private data on failure.
    return null;
  }
}

function VoiceMark() {
  return (
    <div className="access-voice" aria-hidden="true">
      <svg className="access-waves" viewBox="0 0 440 100" fill="none" stroke="currentColor">
        {Array.from({ length: 11 }, (_, i) => (
          <path key={i} style={{ animationDelay: `-${i * 95}ms` }}
            d={`M0 50 C55 50 63 ${10 + i * 6} 110 50 S169 ${99 - i * 9} 220 50 S285 ${i * 9} 330 50 S389 ${95 - i * 6} 440 50`} />
        ))}
      </svg>
      <div className="access-orb">
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round">
          {[7, 21, 34, 17, 8].map((height, i) => (
            <path key={i} style={{ animationDelay: `-${i * 265}ms` }}
              d={`M${6 + 9 * i} ${24 - height / 2}v${height}`} />
          ))}
        </svg>
      </div>
    </div>
  );
}

type AccessProps = {
  locale: Locale;
  mode: "sign-in" | "sign-up" | "agent";
  searchParams?: AccessPageProps["searchParams"];
};

export async function AccessPage({ locale, mode, searchParams }: AccessProps) {
  const t = copyFor(locale);
  const [citizen, params] = await Promise.all([currentCitizen(), searchParams]);
  if (mode === "agent") {
    if (!citizen) redirect(localizedPath(locale, "/sign-in"));
    const { name, email, image } = citizen;
    return (
      <VoiceAgent locale={locale} citizen={{ name, email, image }}>
        <Brand locale={locale} home={false} />
      </VoiceAgent>
    );
  }
  if (citizen) redirect(localizedPath(locale, "/agent"));

  const signingUp = mode === "sign-up";
  const error = params?.error;
  const initialError = error === "access_denied" ? "cancelled"
    : error === "invalid_code" || error === "unable_to_get_user_info" ? "verification"
    : error ? "failed" : undefined;
  return (
    <div className="access-page">
      <header className="access-header">
        <Brand locale={locale} home={false} />
        <div className="access-tools">
          <ThemeControl locale={locale} />
          <LanguageSwitch locale={locale} path={`/${mode}`} />
        </div>
      </header>
      <main className="access-main">
        <VoiceMark />
        <h1>{signingUp ? t("অ্যাকাউন্ট তৈরি করুন", "Create your account") : t("আবারও স্বাগতম", "Welcome back")}</h1>
        <p className="access-description">
          {signingUp
            ? t("FERBEX-এর ভূমিসেবা সহায়তা পেতে সাইন আপ করুন।", "Sign up for land service guidance from FERBEX.")
            : t("আপনার FERBEX অ্যাকাউন্টে সাইন ইন করুন।", "Sign in to your FERBEX account.")}
        </p>
        <AccessButton
          locale={locale}
          mode={mode}
          initialError={initialError}
        />
        <p className="access-switch">
          {signingUp ? t("আগেই অ্যাকাউন্ট খুলেছেন?", "Already have an account?") : t("অ্যাকাউন্ট নেই?", "Don’t have an account?")}{" "}
          <Link href={localizedPath(locale, signingUp ? "/sign-in" : "/sign-up")}>
            {signingUp ? t("সাইন ইন করুন", "Sign in") : t("সাইন আপ করুন", "Sign up")}
          </Link>
        </p>
      </main>
      <footer className="access-footer">
        <AccessInfo locale={locale} />
      </footer>
    </div>
  );
}
