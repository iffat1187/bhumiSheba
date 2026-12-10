"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  AudioLines,
  BookOpen,
  CircleUserRound,
  Gauge,
  History,
  House,
  Layers,
  LayoutGrid,
  LibraryBig,
  LogOut,
  Menu,
  MessageCircle,
  MessagesSquare,
  Settings,
  ShieldCheck,
  Search,
  SquarePen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { logout } from "@/lib/account-actions";

const links = [
  { label: "Overview", href: "/app", icon: House },
  { label: "Talk to the agent", href: "/app/agent", icon: AudioLines },
  { label: "History", href: "/app/history", icon: History },
  { label: "Usage", href: "/app/usage", icon: Gauge },
  { label: "Support tickets", href: "/app/tickets", icon: MessagesSquare },
  { label: "Account", href: "/account", icon: CircleUserRound },
];

export function WorkspaceNavigation({ role }: { role: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const items = [...links];
  if (role === "moderator" || role === "admin")
    items.push({ label: "Moderation", href: "/moderator", icon: ShieldCheck });
  if (role === "admin")
    items.push({ label: "Administration", href: "/admin", icon: Settings });
  const voice = pathname === "/app/agent";
  const brand = (
    <Link
      className="inline-flex items-center gap-2.5 text-xl font-bold tracking-tight"
      href="/"
    >
      <span className="grid size-9 place-items-center rounded-lg bg-primary text-primary-foreground">
        <Layers size={21} />
      </span>{" "}
      VumiSheba
    </Link>
  );
  const contents = (
    <>
      <nav className="grid gap-1" aria-label="Workspace">
        {items.map(({ href, label, icon: Icon }) => (
          <Link
            className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm hover:bg-[#dcebe0] aria-[current=page]:bg-white aria-[current=page]:font-semibold aria-[current=page]:text-primary"
            key={href}
            href={href}
            onClick={() => setOpen(false)}
            aria-current={
              pathname === href ||
              (href !== "/app" && pathname.startsWith(href + "/"))
                ? "page"
                : undefined
            }
          >
            <Icon size={18} aria-hidden />
            {label}
          </Link>
        ))}
      </nav>
      <div className="mt-auto grid gap-1.5 border-t pt-3 [&_a]:flex [&_a]:min-h-11 [&_a]:items-center [&_a]:gap-3 [&_a]:px-3 [&_a]:text-sm">
        <Link href="/guides">
          <BookOpen size={17} />
          Browse public guides
        </Link>
        <form action={logout}>
          <Button variant="ghost" type="submit">
            <LogOut size={16} />
            Sign out
          </Button>
        </form>
      </div>
    </>
  );
  return (
    <>
      {voice && (
        <>
          <aside
            className="voice-rail sticky top-0 hidden h-dvh flex-col items-center gap-0.5 border-r border-neutral-800 bg-black pt-2.5 pb-4 min-[801px]:flex [&_a]:grid [&_a]:size-11 [&_a]:place-items-center [&_a]:rounded-full [&_a]:text-neutral-100 [&_a:hover]:bg-neutral-800 [&_a:first-child]:mb-4 [&_a:last-child]:mt-auto [&_a:last-child]:bg-purple-900"
            aria-label="Conversation shortcuts"
          >
            {[
              { href: "/", name: "VumiSheba home", icon: Layers },
              { href: "/app", name: "Start a conversation", icon: SquarePen },
              { href: "/guides", name: "Search land guides", icon: Search },
              {
                href: "/app/history",
                name: "Conversation history",
                icon: MessageCircle,
              },
              {
                href: "/app/tickets",
                name: "Support tickets",
                icon: LibraryBig,
              },
              { href: "/account", name: "Your account", icon: CircleUserRound },
            ].map(({ href, name, icon: Icon }) => (
              <Link key={href} href={href} aria-label={name} title={name}>
                <Icon size={21} strokeWidth={1.7} />
              </Link>
            ))}
          </aside>
          <nav
            className="fixed inset-x-0 bottom-0 z-10 flex h-[calc(50px+env(safe-area-inset-bottom))] items-center justify-evenly bg-black pb-[env(safe-area-inset-bottom)] min-[801px]:hidden [&_a]:grid [&_a]:min-h-11 [&_a]:min-w-11 [&_a]:place-items-center [&_a]:rounded-full [&_a]:text-white [&_a[aria-current]]:bg-neutral-800"
            aria-label="Citizen shortcuts"
          >
            <Link href="/app" aria-label="Workspace home">
              <House />
            </Link>
            <Link href="/app/agent" aria-label="Agent" aria-current="page">
              <AudioLines />
            </Link>
            <Link href="/guides" aria-label="Browse guides">
              <LayoutGrid />
            </Link>
          </nav>
        </>
      )}
      {!voice && (
        <aside className="sticky top-0 hidden h-dvh flex-col gap-8 overflow-y-auto border-r bg-[#edf4ee] px-4 py-6 min-[801px]:flex">
          {brand}
          {contents}
        </aside>
      )}
      <header
        className={
          voice
            ? "absolute top-[max(12px,env(safe-area-inset-top))] left-3.5 z-10 min-[801px]:hidden"
            : "flex items-center justify-between border-b bg-[#edf4ee] px-4 py-2.5 min-[801px]:hidden"
        }
      >
        {!voice && brand}
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger
            render={
              <Button
                variant="outline"
                size="icon-lg"
                className={
                  voice
                    ? "size-11 rounded-full border-neutral-700 bg-neutral-800 text-white hover:bg-neutral-700"
                    : undefined
                }
                aria-label="Open workspace menu"
              />
            }
          >
            <Menu />
          </SheetTrigger>
          <SheetContent
            side="left"
            className="flex flex-col gap-8 bg-[#edf4ee] px-4 py-6"
          >
            <SheetHeader>
              <SheetTitle>Your workspace</SheetTitle>
            </SheetHeader>
            {contents}
          </SheetContent>
        </Sheet>
      </header>
    </>
  );
}
