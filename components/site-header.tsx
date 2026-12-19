import Link from "next/link";
import { Layers3 } from "lucide-react";
import { getNavigation } from "@/app/ferbex-content";
import { CallingAction } from "@/components/calling-action";
import { CitizenActions } from "@/components/citizen-actions";
import { LanguageSwitch } from "@/components/language-switch";
import { MobileNavigation } from "@/components/landing-controls";
import { ThemeControl } from "@/components/theme-control";
import { copyFor, localizedPath, type Locale } from "@/lib/locale";

export function Brand({ home = true, locale = "bn" }: { home?: boolean; locale?: Locale }) {
  const BrandLink = home ? "a" : Link;
  const t = copyFor(locale);
  return (
    <BrandLink className="brand" href={home ? "#top" : localizedPath(locale, "/")} aria-label={home
      ? t("FERBEX পেজের শুরুতে যান", "FERBEX, back to top")
      : t("FERBEX মূল পাতায় যান", "FERBEX home")}>
      <span className="brand-mark"><Layers3 aria-hidden="true" /></span>
      <span>FERBEX</span>
    </BrandLink>
  );
}

export function SiteHeader({ number, home = false, path = "/", locale = "bn" }: {
  number?: string;
  home?: boolean;
  path?: string;
  locale?: Locale;
}) {
  const t = copyFor(locale);
  const links = getNavigation(locale).map(({ href, label }) => ({
    href: home ? href : localizedPath(locale, "/" + href),
    label,
  }));
  const SectionLink = home ? "a" : Link;

  return (
    <>
      <a className="skip-link" href="#main-content">{t("মূল অংশে যান", "Skip to main content")}</a>
      <header className={home ? "site-header home-header" : "site-header"} id="top">
        <div className="shell header-inner">
          <Brand home={home} locale={locale} />
          <nav className="header-nav" aria-label={t("প্রধান নেভিগেশন", "Main navigation")}>
            {links.map(({ href, label }) => <SectionLink href={href} key={href}>{label}</SectionLink>)}
          </nav>
          <div className="header-actions">
            <div className="desktop-theme"><ThemeControl locale={locale} /></div>
            <LanguageSwitch locale={locale} path={path} />
            <CallingAction number={number} home={home} locale={locale} className="header-action" variant={home ? "outline" : "default"} />
            {home && <CitizenActions locale={locale} />}
            <div className="mobile-menu"><MobileNavigation links={links} number={number} home={home} locale={locale} path={path} /></div>
          </div>
        </div>
      </header>
    </>
  );
}
