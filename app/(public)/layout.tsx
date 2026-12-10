import Link from "next/link";
import { ArrowUpRight, Menu } from "lucide-react";
import { Brand } from "@/components/public/brand";
import { buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const navigation = [
  ["Guides", "/guides"],
  ["Sources", "/sources"],
  ["About FERBEX", "/about"],
];

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#f7faf6] text-[#13251f]">
      <a
        href="#content"
        className="fixed -top-20 left-4 z-50 rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground focus:top-3"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-20 border-b border-primary/10 bg-[#f7faf6]/95 text-primary backdrop-blur-xl">
        <div className="mx-auto flex min-h-17 max-w-300 items-center justify-between gap-3 px-4 sm:px-6 md:gap-8">
          <Brand />
          <nav
            aria-label="Main"
            className="ml-auto hidden items-center gap-7 text-sm md:flex"
          >
            {navigation.map(([name, url]) => (
              <Link
                className="hover:underline underline-offset-4"
                key={url}
                href={url}
              >
                {name}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Link
              href="/sign-in"
              className={buttonVariants({ size: "lg", variant: "outline" })}
            >
              Sign in <ArrowUpRight data-icon="inline-end" />
            </Link>
            <Sheet>
              <SheetTrigger
                aria-label="Open navigation"
                className={buttonVariants({
                  variant: "outline",
                  size: "icon-lg",
                  className: "md:hidden",
                })}
              >
                <Menu aria-hidden />
              </SheetTrigger>
              <SheetContent>
                <SheetHeader>
                  <SheetTitle>Navigation</SheetTitle>
                </SheetHeader>
                <nav
                  aria-label="Mobile navigation"
                  className="flex flex-col items-start gap-2 px-4"
                >
                  {navigation.map(([name, url]) => (
                    <SheetClose
                      key={url}
                      render={<Link href={url} />}
                      className={buttonVariants({
                        variant: "ghost",
                        size: "lg",
                      })}
                    >
                      {name}
                    </SheetClose>
                  ))}
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>
      <main id="content" tabIndex={-1}>
        {children}
      </main>
      <footer className="bg-[#0c3f34] text-[#d0e4da]">
        <div className="mx-auto grid max-w-300 gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 md:grid-cols-[2fr_1fr_1fr]">
          <div className="text-white sm:col-span-2 md:col-span-1">
            <Brand />
            <p className="mt-4 text-sm leading-relaxed text-[#d0e4da]">
              Independent land guidance for Bangladesh
              <br />A product of FERBEX Limited
            </p>
          </div>
          <nav
            aria-label="Explore"
            className="grid content-start gap-3 text-sm [&_a:hover]:underline"
          >
            <b className="text-white">Explore</b>
            <Link href="/guides">Citizen guides</Link>
            <Link href="/sources">Source library</Link>
            <Link href="/about">About FERBEX</Link>
          </nav>
          <nav
            aria-label="Policies"
            className="grid content-start gap-3 text-sm [&_a:hover]:underline"
          >
            <b className="text-white">Service policies</b>
            <Link href="/privacy">Privacy policy</Link>
            <Link href="/terms">Terms of use</Link>
            <Link href="/usage-policy">Usage policy</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
