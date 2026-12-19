"use client";

import { useRef, useState, type MouseEvent } from "react";
import Link from "next/link";
import { ChevronRight, Copy, Layers3, Menu, X } from "lucide-react";
import { CallingAction } from "@/components/calling-action";
import { CitizenActions } from "@/components/citizen-actions";
import { LanguageSwitch } from "@/components/language-switch";
import { ThemeControl } from "@/components/theme-control";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { copyFor, type Locale } from "@/lib/locale";

export function MobileNavigation({ links, number, home, path = "/", locale = "bn" }: {
  links: { href: string; label: string }[];
  number?: string;
  home: boolean;
  path?: string;
  locale?: Locale;
}) {
  const t = copyFor(locale);
  const [open, setOpen] = useState(false);
  const destination = useRef<string | null>(null);
  const SectionLink = home ? "a" : Link;

  function navigate(event: MouseEvent<HTMLAnchorElement>) {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const href = event.currentTarget.getAttribute("href");
    destination.current = href?.startsWith("#") ? href.slice(1) : null;
    setOpen(false);
  }

  return (
    <Sheet open={open} onOpenChange={setOpen} onOpenChangeComplete={(isOpen) => {
      if (isOpen || !destination.current) return;
      document.getElementById(destination.current)?.focus({ preventScroll: true });
      destination.current = null;
    }}>
      <SheetTrigger render={<Button variant="outline" className="menu-trigger" size="icon-lg" aria-label={t("মেনু খুলুন", "Open menu")} />}>
        <Menu aria-hidden="true" />
      </SheetTrigger>
      <SheetContent className="mobile-sheet" showCloseButton={false}>
        <SheetHeader className="mobile-menu-header">
          <SheetTitle className="mobile-menu-title">
            <span className="brand-mark"><Layers3 aria-hidden="true" /></span>
            <span>
              <span className="mobile-menu-brand">FERBEX</span>{" "}
              <span className="mobile-menu-name">{t("মেনু", "Menu")}</span>
            </span>
          </SheetTitle>
          <SheetClose render={<Button variant="outline" className="menu-trigger" size="icon-lg" aria-label={t("মেনু বন্ধ করুন", "Close menu")} />}>
            <X aria-hidden="true" />
          </SheetClose>
        </SheetHeader>
        {home && <CitizenActions locale={locale} inSheet />}
        <nav className="mobile-nav" aria-label={t("মোবাইল নেভিগেশন", "Mobile navigation")}>
          {links.map(({ href, label }) => (
            <SectionLink key={href} href={href} onClick={navigate}>
              {label}<ChevronRight aria-hidden="true" />
            </SectionLink>
          ))}
        </nav>
        <SheetFooter className="mobile-menu-footer">
          <ThemeControl locale={locale} showLabel />
          <LanguageSwitch locale={locale} path={path} />
          <CallingAction number={number} home={home} locale={locale} className="header-action sheet-action" onClick={navigate} />
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

export function CopyNumber({ number, locale = "bn" }: { number: string; locale?: Locale }) {
  const t = copyFor(locale);
  const [status, setStatus] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(number);
      setStatus(t("নম্বর কপি হয়েছে।", "Number copied."));
    } catch {
      setStatus(t("নম্বরটি নির্বাচন করে কপি করুন।", "Select the number to copy it."));
    }
  }

  return (
    <span className="copy-number">
      <Button variant="ghost" size="icon-lg" aria-label={t("ফোন নম্বর কপি করুন", "Copy phone number")} onClick={copy}>
        <Copy aria-hidden="true" />
      </Button>
      <span role="status">{status}</span>
    </span>
  );
}
