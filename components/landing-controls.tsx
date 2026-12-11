"use client";

import { useRef, useState, type MouseEvent } from "react";
import { Copy, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export function MobileNavigation({ links }: { links: { href: string; label: string }[] }) {
  const [open, setOpen] = useState(false);
  const destination = useRef<HTMLAnchorElement | null>(null);

  function navigate(event: MouseEvent<HTMLAnchorElement>) {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    destination.current = event.currentTarget;
    setOpen(false);
  }

  return (
    <Sheet open={open} onOpenChange={setOpen} onOpenChangeComplete={(isOpen) => {
      if (isOpen || !destination.current) return;
      document.getElementById(destination.current.hash.slice(1))?.focus({ preventScroll: true });
      destination.current = null;
    }}>
      <SheetTrigger render={<Button variant="outline" className="menu-trigger" size="icon-lg" aria-label="মেনু খুলুন" />}>
        <Menu aria-hidden="true" />
      </SheetTrigger>
      <SheetContent showCloseButton={false}>
        <SheetHeader className="mobile-menu-header">
          <SheetTitle>মেনু</SheetTitle>
          <SheetClose render={<Button variant="ghost" size="icon-lg" aria-label="মেনু বন্ধ করুন" />}>
            <X aria-hidden="true" />
          </SheetClose>
        </SheetHeader>
        <nav className="mobile-nav" aria-label="মোবাইল নেভিগেশন">
          {links.map(({ href, label }) => (
            <a key={href} href={href} onClick={navigate}>{label}</a>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  );
}

export function CopyNumber({ number }: { number: string }) {
  const [status, setStatus] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(number);
      setStatus("নম্বর কপি হয়েছে।");
    } catch {
      setStatus("নম্বরটি নির্বাচন করে কপি করুন।");
    }
  }

  return (
    <span className="copy-number">
      <Button variant="ghost" size="icon-lg" aria-label="ফোন নম্বর কপি করুন" onClick={copy}>
        <Copy aria-hidden="true" />
      </Button>
      <span role="status">{status}</span>
    </span>
  );
}
