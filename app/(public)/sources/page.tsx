import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { sources } from "@/lib/guides";
import { publishedNotes } from "@/lib/store";
import { publicMeta } from "@/lib/public-seo";
export const dynamic = "force-dynamic";
export const metadata = publicMeta(
  "Public source library · তথ্যসূত্র",
  "Check the named public sources behind FERBEX land preparation guides, including Bhumipedia, land records and tax portals.",
  "/sources",
);
export default function SourcesPage() {
  const notes = publishedNotes();
  return (
    <div className="mx-auto max-w-300 px-4 sm:px-6 py-14 md:py-24">
      <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-primary uppercase">
        Public knowledge · তথ্যসূত্র
      </div>
      <h1 className="mt-4 max-w-4xl text-balance text-4xl font-semibold tracking-tight text-primary sm:text-5xl md:text-7xl">
        Follow the source.
      </h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
        FERBEX selects publicly available material and connects it to common
        citizen questions. Follow each title to read it at the original
        publisher.
      </p>
      <div className="mt-10 grid items-start gap-8 md:grid-cols-[minmax(0,1fr)_17.5rem] md:gap-x-12 lg:gap-x-16">
        <section>
          <h2 className="mt-5 text-2xl font-semibold tracking-tight text-primary">
            Official references
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Source selection reviewed 10 December 2026
          </p>
          <ul className="mt-4 mb-10 grid gap-3">
            {Object.entries(sources).map(([k, s]) => (
              <li key={k}>
                <Card>
                  <CardContent>
                    <a
                      className="flex w-fit items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline"
                      href={s.url}
                    >
                      {s.title}
                      <ExternalLink className="size-4 shrink-0" aria-hidden />
                    </a>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {s.description}
                    </p>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
          {notes.length > 0 && (
            <>
              <h2 className="mt-5 text-2xl font-semibold tracking-tight text-primary">
                Guide updates
              </h2>
              <ul className="mt-4 mb-10 grid gap-3">
                {notes.map((n) => (
                  <li key={n.guide + n.title + n.updated}>
                    <Card>
                      <CardContent className="grid gap-2">
                        <Link
                          className="font-semibold text-primary hover:underline"
                          href={"/guides/" + n.guide}
                        >
                          {n.title}
                        </Link>
                        <p>{n.body}</p>
                        <a
                          className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
                          href={n.url}
                        >
                          Read source <ExternalLink size={14} />
                        </a>
                      </CardContent>
                    </Card>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
        <aside className="md:sticky md:top-24">
          <Card>
            <CardContent className="flex flex-col gap-3 text-sm leading-relaxed text-muted-foreground">
              <h2 className="mt-5 text-2xl font-semibold tracking-tight text-primary">
                How to read a guide
              </h2>
              <p>
                Each guide gives you a question, a preparation list and the
                relevant public destination. Some sources explain the subject;
                others are where an official action begins.
              </p>
              <p>
                Public pages can change. Check the publisher’s current
                instructions before you pay, apply or rely on a deadline.
              </p>
              <Link
                className="mt-6 inline-flex items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline"
                href="/guides"
              >
                Open the guide directory →
              </Link>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
