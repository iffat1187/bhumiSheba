"use client";

import { useRef, useState } from "react";
import { Play } from "lucide-react";
import type { JourneySlug } from "@/app/journey-examples";
import { Button } from "@/components/ui/button";
import { copyFor, type Locale } from "@/lib/locale";

export function JourneyPlayer({ slug, title, locale = "bn" }: { slug: JourneySlug; title: string; locale?: Locale }) {
  const t = copyFor(locale);
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [unavailable, setUnavailable] = useState(false);

  async function play() {
    const player = video.current;
    if (!player) return;
    setStarted(true);
    setUnavailable(false);
    player.focus();
    try {
      await player.play();
    } catch {
      setUnavailable(true);
    }
  }

  return (
    <div className="journey-player">
      <div className="example-media">
        <video
          ref={video}
          className="example-video"
          aria-label={title + t(" ভিডিও", " video")}
          aria-describedby={slug + "-video-note"}
          controls={started}
          tabIndex={started ? 0 : -1}
          playsInline
          preload="none"
          poster={"/journeys/" + slug + ".webp"}
          width={720}
          height={450}
          onError={() => setUnavailable(true)}
        >
          <source src={"/journeys/" + slug + ".mp4"} type="video/mp4" onError={() => setUnavailable(true)} />
          {locale === "en" && <track kind="captions" src={"/journeys/" + slug + ".en.vtt"} srcLang="en" label="English" default />}
          {t("কথোপকথন নিচে পড়ুন।", "Read the conversation below.")}
        </video>
        {!started && (
          <Button className="journey-play" variant="outline" type="button" aria-label={t(title + " ভিডিও চালান", "Play the " + title + " video")} onClick={play}>
            <Play data-icon="inline-start" aria-hidden="true" /> {t("ভিডিও চালান", "Play video")}
          </Button>
        )}
      </div>
      {unavailable && <p className="video-unavailable" role="status">{t("ভিডিওটি চালু করা যায়নি। নিচে কথোপকথন পড়ুন।", "The video could not play. Read the conversation below.")}</p>}
      <p className="sr-only" id={slug + "-video-note"}>{t("শব্দহীন নমুনা ভিডিও। নিচে বাংলায় কথোপকথন পড়তে পারবেন।", "Silent Bangla sample with English captions. The English transcript is below.")}</p>
    </div>
  );
}
