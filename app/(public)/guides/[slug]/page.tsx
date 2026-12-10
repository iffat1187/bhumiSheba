import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  AudioLines,
  ExternalLink,
  FileCheck2,
} from "lucide-react";
import { guides, reviewed, sources } from "@/lib/guides";
import { publicMeta } from "@/lib/public-seo";
import { publishedNotes } from "@/lib/store";
import { buttonVariants } from "@/components/ui/button";
import { agentLink } from "@/components/public/guide-links";
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const g = guides.find((item) => item.slug === slug);
  return g
    ? publicMeta(g.title + " · " + g.bn, g.question, "/guides/" + slug)
    : {};
}
export default async function GuidePage({ params }: Props) {
  const { slug } = await params;
  const g = guides.find((item) => item.slug === slug);
  if (!g) notFound();
  const source = sources[g.source];
  const notes = publishedNotes(g.slug);
  return (
    <article className="mx-auto max-w-300 px-4 sm:px-6 py-14 md:py-24">
      <Link
        className="inline-flex items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline"
        href="/guides"
      >
        <ArrowLeft size={16} /> Citizen guides
      </Link>
      <div className="mt-8 grid items-start gap-8 md:grid-cols-[minmax(0,1fr)_17.5rem] md:gap-x-12 lg:gap-x-16">
        <header>
          <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-primary uppercase">
            {g.group}
          </div>
          <h1 className="mt-4 max-w-4xl text-balance text-4xl font-semibold tracking-tight text-primary sm:text-5xl md:text-7xl">
            {g.title}
          </h1>
          <p
            className="mt-4 text-xl font-semibold leading-relaxed text-primary"
            lang="bn"
          >
            {g.bn}
          </p>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            {g.question}
          </p>
        </header>
        <aside className="md:sticky md:top-24 md:row-span-2">
          <Card>
            <CardContent className="grid gap-3">
              <AudioLines size={24} />
              <h2 className="mt-5 text-2xl font-semibold tracking-tight text-primary">
                Ask about this guide
              </h2>
              <p lang="bn">{g.ask}</p>
              <Link
                href={agentLink(g.slug)}
                className={buttonVariants({ className: "rounded-full" })}
              >
                Discuss with the agent <ArrowUpRight size={16} />
              </Link>
            </CardContent>
          </Card>
        </aside>
        <section>
          <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-primary uppercase">
            <FileCheck2 size={17} /> Preparation
          </div>
          <h2 className="mt-5 text-2xl font-semibold tracking-tight text-primary">
            Before you contact the office
          </h2>
          <ol className="mt-4 grid gap-3">
            {g.prep.map((p, i) => (
              <li
                key={p}
                className="flex items-baseline gap-3 rounded-lg border bg-background p-4"
              >
                <span className="text-sm font-medium tabular-nums text-primary">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {p}
              </li>
            ))}
          </ol>
          <p className="my-4 rounded-lg border border-primary/15 bg-primary/5 p-4 text-sm leading-relaxed text-muted-foreground">
            Use this list to organize your question. The responsible office
            confirms current requirements for your location and case.
          </p>
          <h2 className="my-4 text-2xl font-semibold tracking-tight text-primary">
            Source and next step
          </h2>
          <a
            href={source.url}
            className="inline-flex items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline"
          >
            {source.title}
            <ExternalLink size={16} />
          </a>
          <p className="my-2 text-muted-foreground">{source.description}</p>
          <small className="text-muted-foreground">
            Source selection reviewed{" "}
            <time dateTime={reviewed}>10 December 2026</time>
          </small>
          {notes.length > 0 && (
            <section>
              <h2 className="mt-5 text-2xl font-semibold tracking-tight text-primary">
                Published guidance notes
              </h2>
              {notes.map((n) => (
                <Card className="my-4" key={n.title + n.updated}>
                  <CardContent className="grid gap-2 leading-relaxed">
                    <h3 className="font-semibold">{n.title}</h3>
                    <p>{n.body}</p>
                    <a
                      className="inline-flex items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline"
                      href={n.url}
                    >
                      Read source <ExternalLink size={14} />
                    </a>
                    <small>{n.updated.slice(0, 10)}</small>
                  </CardContent>
                </Card>
              ))}
            </section>
          )}
        </section>
      </div>
    </article>
  );
}
