import Link from "next/link";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { getJourneyDisplayQuestion, getJourneyExamples } from "@/app/journey-examples";
import { JourneyPlayer } from "@/components/journey-player";
import { RevealList } from "@/components/reveal-list";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { copyFor, localizedPath, type Locale } from "@/lib/locale";

export function JourneyExamples({ locale = "bn" }: { locale?: Locale }) {
  const t = copyFor(locale);
  return (
    <section className="shell section-block" id="examples" tabIndex={-1} aria-labelledby="examples-title">
      <div className="section-intro">
        <h2 id="examples-title">{t("ভিন্ন প্রশ্ন, ভিন্ন সেবার পথ", "Different questions lead to different services")}</h2>
        <p>{t("তিনটি নমুনায় দেখুন, জমির প্রশ্ন থেকে কীভাবে পরের কাজটি জানা যায়।", "See how a land question leads to a practical next step in three examples.")}</p>
      </div>
      <RevealList className="example-grid">
        {getJourneyExamples(locale).map((example) => (
          <li key={example.slug}>
            <Card className="example-card">
              <CardHeader>
                <Badge variant="secondary">{t("নমুনা", "Sample")}</Badge>
                <CardTitle><h3>{getJourneyDisplayQuestion(locale, example)}</h3></CardTitle>
                <CardDescription>{example.result}</CardDescription>
              </CardHeader>
              <CardContent>
                <JourneyPlayer slug={example.slug} title={example.title} locale={locale} />
                <details className="example-transcript">
                  <summary>{t("কথোপকথন পড়ুন", "Read the conversation")} <ChevronDown aria-hidden="true" /></summary>
                  <ol>
                    <li><strong>{t("প্রশ্ন", "Question")}</strong> {example.question}</li>
                    <li><strong>{t("এজেন্টের জিজ্ঞাসা", "Agent’s follow-up")}</strong> {example.followUp}</li>
                    <li><strong>{t("সেবার পথ", "Service guidance")}</strong> {example.result}</li>
                  </ol>
                </details>
              </CardContent>
              <CardFooter>
                <Link
                  className={buttonVariants({ variant: "link", size: "lg", className: "example-link" })}
                  prefetch={false}
                  href={localizedPath(locale, "/services/" + example.slug)}
                >
                  {example.routeName} <ArrowUpRight data-icon="inline-end" aria-hidden="true" />
                </Link>
              </CardFooter>
            </Card>
          </li>
        ))}
      </RevealList>
    </section>
  );
}
