import Link from "next/link";
import { ArrowRight, AudioLines } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { agentLink } from "./guide-links";
import { HeroVoiceOrbit } from "./hero-voice-orbit";

export function CitizenHero() {
  return (
    <section aria-labelledby="citizen-hero-title" className="relative isolate grid min-h-[max(510px,calc(100svh-4.25rem))] place-items-center overflow-hidden bg-[#edf6f5] bg-[radial-gradient(#15586426_1px,transparent_1px)] bg-size-[24px_24px] px-5 py-20">
      <h1 id="citizen-hero-title" className="sr-only">VumiSheba voice agent and land guides</h1>
      <div className="w-full max-w-[min(32rem,calc(100svh-12rem))] min-w-[min(15rem,100%)] motion-safe:animate-[citizen-enter_620ms_ease-out_both]">
        <HeroVoiceOrbit />
      </div>
      <div className="absolute inset-x-4 bottom-6 flex flex-wrap justify-center gap-3 sm:bottom-9">
        <Link href={agentLink()} className={buttonVariants({ size: "lg", className: "h-11 rounded-full px-5" })}>
          <AudioLines data-icon="inline-start" aria-hidden /> Ask by voice
        </Link>
        <Link href="/guides" className={buttonVariants({ size: "lg", variant: "outline", className: "h-11 rounded-full px-5" })}>
          Explore guides <ArrowRight data-icon="inline-end" aria-hidden />
        </Link>
      </div>
    </section>
  );
}

