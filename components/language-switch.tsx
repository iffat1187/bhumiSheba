"use client";

import { buttonVariants } from "@/components/ui/button";
import { languageTag, localizedPath, type Locale } from "@/lib/locale";

export function LanguageSwitch({ locale, path }: { locale: Locale; path: string }) {
  const target = locale === "bn" ? "en" : "bn";
  const href = localizedPath(target, path);

  return (
    <a
      href={href}
      hrefLang={languageTag[target]}
      lang={languageTag[target]}
      aria-label={target === "en" ? "View in English" : "বাংলায় দেখুন"}
      className={buttonVariants({ variant: "outline", className: "language-switch" })}
      onClick={(event) => {
        event.currentTarget.href = href + window.location.search + window.location.hash;
      }}
    >
      <span className={locale === "bn" ? "language-current" : undefined} aria-hidden="true">BN</span>
      <span aria-hidden="true">/</span>
      <span className={locale === "en" ? "language-current" : undefined} aria-hidden="true">EN</span>
    </a>
  );
}
