import type { MouseEventHandler } from "react";
import Link from "next/link";
import { Phone, Play } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { copyFor, localizedPath, type Locale } from "@/lib/locale";

export function CallingAction({ number, className, home = true, onClick, locale = "bn", variant = "default" }: {
  number?: string;
  className: string;
  home?: boolean;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
  locale?: Locale;
  variant?: "default" | "outline";
}) {
  const t = copyFor(locale);
  const ActionLink = number || home ? "a" : Link;
  const href = number ? "tel:" + number : home ? "#demo" : localizedPath(locale, "/#demo");

  return (
    <ActionLink
      className={buttonVariants({ variant, size: "lg", className })}
      href={href}
      data-demo-welcome={locale === "bn" && home && !number ? "" : undefined}
      onClick={onClick}
    >
      {number ? <Phone data-icon="inline-start" aria-hidden="true" /> : <Play data-icon="inline-start" aria-hidden="true" />}
      <span className="calling-action-label">{number ? t("ফোন করুন", "Call now") : t("কলের ডেমো দেখুন", "Watch the call demo")}</span>
    </ActionLink>
  );
}
