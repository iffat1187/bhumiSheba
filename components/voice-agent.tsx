"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import {
  AudioLines, Headphones, LayoutGrid, Menu, MessageSquare, PanelLeftClose, PanelLeftOpen, SquarePen, X,
} from "lucide-react";
import { getJourneyExamples, type JourneySlug } from "@/app/journey-examples";
import { AccessButton } from "@/components/access-controls";
import { Profile } from "@/components/citizen-actions";
import { LanguageSwitch } from "@/components/language-switch";
import { ThemeControl } from "@/components/theme-control";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { VoicePreview } from "@/components/voice-preview";
import { copyFor, localizedPath, type Locale } from "@/lib/locale";
import "./voice-agent.css";

type VoiceAgentProps = {
  locale: Locale;
  citizen: { name: string; email: string; image?: string | null };
  children: ReactNode;
  liveEnabled?: boolean;
};

export function VoiceAgent({ locale, citizen, children, liveEnabled }: VoiceAgentProps) {
  const t = copyFor(locale);
  const [collapsed, setCollapsed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [chat, setChat] = useState<{ id: number; sample?: JourneySlug }>({ id: 0 });

  function openChat(sample?: JourneySlug) {
    setChat((previous) => ({ id: previous.id + 1, sample }));
    setMenuOpen(false);
  }

  const navigation = (
    <>
      <nav className="agent-links" aria-label={t("এজেন্ট মেনু", "Agent menu")}>
        <Button className="agent-new" variant="secondary" onClick={() => openChat()}>
          <SquarePen aria-hidden="true" />{t("নতুন চ্যাট", "New chat")}
        </Button>
        <Link href={localizedPath(locale, "/#services")}>
          <LayoutGrid aria-hidden="true" />{t("ভূমিসেবা", "Land services")}
        </Link>
        <Link href={localizedPath(locale, "/#demo")}>
          <Headphones aria-hidden="true" />{t("নমুনা কল দেখুন", "Try the sample call")}
        </Link>
        <h2>{t("নমুনা চ্যাট", "Sample chats")}</h2>
        {getJourneyExamples(locale).map(({ slug, title }) => (
          <Button variant="ghost" key={slug} onClick={() => openChat(slug)}
            aria-current={chat.sample === slug ? "true" : undefined}>
            <MessageSquare aria-hidden="true" />{title}
          </Button>
        ))}
      </nav>
      <div className="agent-account">
        <Profile user={citizen} locale={locale} />
        <AccessButton mode="sign-out" locale={locale} />
      </div>
    </>
  );

  return (
    <div className="agent-layout" data-collapsed={collapsed}>
      <a href="#agent-main" className="skip-link">{t("এজেন্টে যান", "Skip to agent")}</a>
      <aside className="agent-sidebar">
        <div className="agent-sidebar-top">
          {children}
          <Button size="icon-lg" variant="ghost" onClick={() => setCollapsed(true)}
            aria-label={t("সাইডবার বন্ধ করুন", "Close sidebar")}>
            <PanelLeftClose aria-hidden="true" />
          </Button>
        </div>
        {navigation}
      </aside>
      <main className="agent-main" id="agent-main" tabIndex={-1}>
        <header className="agent-header">
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger render={<Button className="agent-menu" variant="ghost" size="icon-lg"
              aria-label={t("মেনু খুলুন", "Open menu")} />}>
              <Menu aria-hidden="true" />
            </SheetTrigger>
            <SheetContent side="left" showCloseButton={false} className="agent-sidebar agent-drawer">
              <SheetTitle className="sr-only">{t("এজেন্ট মেনু", "Agent menu")}</SheetTitle>
              <div className="agent-sidebar-top">
                {children}
                <SheetClose render={<Button variant="ghost" size="icon-lg" aria-label={t("মেনু বন্ধ করুন", "Close menu")} />}>
                  <X aria-hidden="true" />
                </SheetClose>
              </div>
              {navigation}
            </SheetContent>
          </Sheet>
          {collapsed && (
            <Button size="icon-lg" variant="ghost" className="agent-expand" onClick={() => setCollapsed(false)}
              aria-label={t("সাইডবার খুলুন", "Open sidebar")}>
              <PanelLeftOpen aria-hidden="true" />
            </Button>
          )}
          <h1><AudioLines aria-hidden="true" />{t("ভয়েস এজেন্ট", "Voice Agent")}</h1>
          {!liveEnabled && <span className="agent-badge">{t("প্রিভিউ", "Preview")}</span>}
          <div className="access-tools">
            <ThemeControl locale={locale} />
            <LanguageSwitch locale={locale} path="/agent" />
          </div>
        </header>
        <VoicePreview key={chat.id} locale={locale} sample={chat.sample} onSample={openChat} liveEnabled={liveEnabled} />
      </main>
    </div>
  );
}
