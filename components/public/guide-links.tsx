import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { Guide } from "@/lib/guides";

export function GuideLinks({ items }: { items: Guide[] }) {
  return (
    <ul className="grid gap-2.5">
      {items.map((guide) => (
        <li key={guide.slug}>
          <Card className="py-0 motion-safe:transition-transform motion-safe:hover:-translate-y-0.5">
            <CardContent className="px-0">
              <Link
                className="flex items-center justify-between gap-4 rounded-xl px-4 py-3 hover:text-primary sm:px-5"
                href={`/guides/${guide.slug}`}
              >
                <div>
                  <span
                    className="block text-sm text-muted-foreground"
                    lang="bn"
                  >
                    {guide.bn}
                  </span>
                  <strong className="block">{guide.title}</strong>
                </div>
                <ArrowUpRight className="size-5 shrink-0" aria-hidden />
              </Link>
            </CardContent>
          </Card>
        </li>
      ))}
    </ul>
  );
}

export function agentLink(slug?: string) {
  return (
    "/sign-in?next=" +
    encodeURIComponent("/app/agent" + (slug ? "?topic=" + slug : ""))
  );
}
