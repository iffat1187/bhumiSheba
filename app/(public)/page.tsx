import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  BookOpen,
  Mic,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GuideLinks, agentLink } from "@/components/public/guide-links";
import { CitizenHero } from "@/components/public/citizen-hero";
import { VoiceOrb } from "@/components/voice-orb";
import { guides } from "@/lib/guides";
import { publicMeta } from "@/lib/public-seo";

export const metadata = publicMeta(
  "Land guidance for Bangladesh · ভূমি সহায়তা",
  "Find plain-language guides to mutation, inheritance, khatian, mouza maps and land tax. Explore public sources or talk to the FERBEX citizen voice agent.",
  "/",
);

const featuredTopics = [
  "inheritance-mutation",
  "khatian-copy",
  "mouza-map",
  "land-tax",
];
const featuredGuides = guides.filter(({ slug }) =>
  featuredTopics.includes(slug),
);

export default function Home() {
  return (
    <>
      <CitizenHero />

      <section className="border-t bg-background py-18 md:py-24">
        <div className="mx-auto grid max-w-300 items-start gap-10 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-primary uppercase">
              <BookOpen className="size-4" aria-hidden /> Citizen guides
            </div>
            <h2 className="mt-3 max-w-lg text-4xl font-semibold tracking-tight md:text-6xl">
              Which paper is in your hand?
            </h2>
            <p className="mt-4 max-w-md leading-relaxed text-muted-foreground">
              Start with a familiar word. Each guide pairs the Bangla term with
              a preparation list and a public source.
            </p>
            <Link
              className="mt-6 inline-flex items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline"
              href="/guides"
            >
              Browse all {guides.length} guides{" "}
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          <GuideLinks items={featuredGuides} />
        </div>
      </section>

      <section className="bg-[#102e36] py-18 text-[#e6f5ec] md:py-24">
        <div className="mx-auto grid max-w-300 items-start gap-10 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-20">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-[#b8dccb] uppercase">
              <AudioLines className="size-4" aria-hidden /> Citizen voice agent
            </div>
            <h2 className="mt-3 max-w-lg text-4xl font-semibold tracking-tight text-white md:text-6xl">
              Ask it in{" "}
              <em className="font-serif font-normal">your own words.</em>
            </h2>
            <p className="mt-4 max-w-md leading-relaxed">
              Sign in to talk or type in Bangla. Begin with the detail that
              brought you here. The agent can help narrow down the next
              question.
            </p>
            <Link
              className={buttonVariants({
                className: "mt-6 rounded-full",
                variant: "secondary",
                size: "lg",
              })}
              href={agentLink("inheritance-mutation")}
            >
              Start a conversation{" "}
              <ArrowUpRight data-icon="inline-end" aria-hidden />
            </Link>
          </div>
          <Card className="border border-white/20 bg-white/5 py-5 text-inherit ring-0 sm:py-7">
            <CardHeader>
              <CardTitle className="flex flex-wrap justify-between gap-2 text-xs font-semibold tracking-wide text-[#b8dccb] uppercase">
                <span className="inline-flex items-center gap-2">
                  <Mic className="size-4" aria-hidden /> Voice preview
                </span>
                <span>Example exchange</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Link href={agentLink("inheritance-mutation")} className="mx-auto mb-7 grid size-32 place-items-center rounded-full bg-[#163d47] focus-visible:ring-2 focus-visible:ring-white" aria-label="Sign in to start a voice conversation"><VoiceOrb state="idle" className="size-[86px]" /></Link>
              <p
                className="ml-auto mb-3 w-fit max-w-[90%] rounded-2xl bg-[#edf4da] px-4 py-3 leading-relaxed text-primary"
                lang="bn"
              >
                বাবার জমি আমাদের নামে করতে কোথা থেকে শুরু করব?
              </p>
              <p
                className="mr-auto w-fit max-w-[90%] rounded-2xl bg-[#204651] px-4 py-3 leading-relaxed text-white"
                lang="bn"
              >
                আপনারা কি সব ওয়ারিশের নাম একসঙ্গে তুলতে চান, নাকি পৃথক খতিয়ান
                চান?
              </p>
              <Link
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold underline-offset-4 hover:underline"
                href="/guides/inheritance-mutation"
              >
                <BookOpen className="size-4" aria-hidden /> Joint inheritance
                guide <ArrowUpRight className="size-4" aria-hidden />
              </Link>
            </CardContent>
          </Card>
        </div>
      </section>
    </>
  );
}
