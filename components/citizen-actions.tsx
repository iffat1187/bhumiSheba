"use client";

import { Avatar } from "@base-ui/react/avatar";
import { Popover } from "@base-ui/react/popover";
import { AudioLines, ChevronDown, UserRound } from "lucide-react";
import Link from "next/link";
import { AccessButton } from "@/components/access-controls";
import { Button, buttonVariants } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { copyFor, localizedPath, type Locale } from "@/lib/locale";

type Citizen = Pick<typeof authClient.$Infer.Session.user, "name" | "email" | "image">;

function Portrait({ user }: { user: Citizen }) {
  return (
    <Avatar.Root className="citizen-avatar" aria-hidden="true">
      {user.image && <Avatar.Image src={user.image} referrerPolicy="no-referrer" alt="" />}
      <Avatar.Fallback><UserRound /></Avatar.Fallback>
    </Avatar.Root>
  );
}

export function Profile({ user, locale }: { user: Citizen; locale: Locale }) {
  return (
    <div className="citizen-details" role="group" aria-label={copyFor(locale)("প্রোফাইল", "Profile")}>
      <Portrait user={user} />
      <div>
        <strong dir="auto">{user.name}</strong>
        <bdi>{user.email}</bdi>
      </div>
    </div>
  );
}

export function CitizenActions({ locale, inSheet = false }: { locale: Locale; inSheet?: boolean }) {
  const t = copyFor(locale);
  const { data, isPending } = authClient.useSession();
  const user = data?.user;
  const profile = t("প্রোফাইল", "Profile");

  if (isPending) {
    return <div className="citizen-actions citizen-pending" role="status">
      <span className="sr-only">{t("অ্যাকাউন্ট যাচাই হচ্ছে", "Checking account")}</span>
    </div>;
  }

  if (!user) {
    return (
      <div className="citizen-actions">
        <Link href={localizedPath(locale, "/sign-in")} prefetch={false}
          className={buttonVariants({ variant: inSheet ? "outline" : "ghost", size: "lg" })}>
          {t("সাইন ইন", "Sign in")}
        </Link>
        <Link href={localizedPath(locale, "/sign-up")} prefetch={false}
          className={buttonVariants({ size: "lg" })}>
          {t("সাইন আপ", "Sign up")}
        </Link>
      </div>
    );
  }

  return (
    <div className="citizen-actions">
      {inSheet && <Profile user={user} locale={locale} />}
      <Link href={localizedPath(locale, "/agent")} prefetch={false}
        className={buttonVariants({ size: "lg", className: "open-agent" })}>
        <AudioLines data-icon="inline-start" aria-hidden="true" />
        {t("এজেন্ট খুলুন", "Open Agent")}
      </Link>
      {inSheet ? <AccessButton mode="sign-out" locale={locale} /> : (
        <Popover.Root>
          <Popover.Trigger render={<Button variant="ghost" className="profile-trigger" aria-label={profile} />}>
            <Portrait user={user} />
            <span>{profile}</span>
            <ChevronDown data-icon="inline-end" aria-hidden="true" />
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Positioner align="end" sideOffset={10} className="profile-positioner">
              <Popover.Popup className="profile-popup">
                <Popover.Title>{profile}</Popover.Title>
                <Profile user={user} locale={locale} />
                <AccessButton mode="sign-out" locale={locale} />
              </Popover.Popup>
            </Popover.Positioner>
          </Popover.Portal>
        </Popover.Root>
      )}
    </div>
  );
}
