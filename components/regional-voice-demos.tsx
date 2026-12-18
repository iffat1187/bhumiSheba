import Image from "next/image";
import { AudioLines, Headphones, Headset, UserRound } from "lucide-react";
import { RegionalAudioPlayer } from "@/components/regional-audio-player";
import { RevealList } from "@/components/reveal-list";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { copyFor, type Locale } from "@/lib/locale";
import { callTime, type RegionalCall } from "@/lib/regional-voice";
import "./regional-voice.css";

export function RegionalVoiceDemos({ locale }: { locale: Locale }) {
  const t = copyFor(locale);
  const bangla = t("সাধারণ বাংলা", "Standard Bangla");
  const chatgaiya = t("চাটগাঁইয়া", "Chatgaiya");
  const samples: RegionalCall[] = [
    {
      id: "bangla-to-bangla", number: 1, durationMs: 49542,
      title: t("সাধারণ বাংলায় প্রশ্ন ও উত্তর", "Questions and answers in Standard Bangla"),
      citizen: bangla, agent: bangla,
    },
    {
      id: "chatgaiya-to-chatgaiya", number: 2, durationMs: 59484,
      title: t("চাটগাঁইয়ায় প্রশ্ন ও উত্তর", "Questions and answers in Chatgaiya"),
      citizen: chatgaiya, agent: chatgaiya,
    },
    {
      id: "chatgaiya-to-bangla", number: 3, durationMs: 54213,
      title: t("চাটগাঁইয়া প্রশ্ন, সহজ বাংলায় উত্তর", "Chatgaiya question, plain Bangla reply"),
      citizen: chatgaiya, agent: t("সহজ বাংলা", "Plain Bangla"),
    },
  ];

  return (
    <section className="shell section-block" id="regional-voices" tabIndex={-1} aria-labelledby="regional-voices-title">
      <div className="section-intro">
        <p className="voice-label"><AudioLines aria-hidden />{t("কলিং এজেন্টের নমুনা কল", "Calling Agent sample calls")}</p>
        <h2 id="regional-voices-title">
          {t("আপনার মাতৃভাষায়", "Land-service guidance")}{" "}
          <span>{t("ভূমিসেবা সহায়তা নিন", "in your own language")}</span>
        </h2>
        <p>{t(
          "বাবার জমি ওয়ারিশদের নামে তুলতে কী কী লাগবে? শুনুন, একই প্রশ্নের উত্তর কলিং এজেন্ট কীভাবে সাধারণ বাংলা বা চাটগাঁইয়ায় দেয়।",
          "What do heirs need to record their father’s land in their names? Hear the Calling Agent answer in Standard Bangla or Chatgaiya.",
        )}</p>
      </div>
      <RevealList className="feature-grid regional-voices-grid">
        {samples.map((call) => (
          <li key={call.id}>
            <Card className="regional-voice-card">
              <div className="voice-scene">
                <Image src={`/regional/${call.id}.webp`} alt="" width={1200} height={608}
                  sizes="(max-width: 760px) 95vw, (max-width: 1250px) 31vw, 380px" />
                <Badge variant="secondary" className="voice-duration">
                  <AudioLines aria-hidden />
                  <time dateTime={`PT${call.durationMs / 1000}S`}>{callTime(Math.ceil(call.durationMs / 1000), locale)}</time>
                </Badge>
              </div>
              <CardHeader><CardTitle><h3>{call.title}</h3></CardTitle></CardHeader>
              <CardContent className="mt-auto">
                <dl className="regional-voice-speakers">
                  <div><dt><UserRound aria-hidden />{t("নাগরিক", "Citizen")}</dt><dd>{call.citizen}</dd></div>
                  <div><dt><Headset aria-hidden />{t("কলিং এজেন্ট", "Calling Agent")}</dt><dd>{call.agent}</dd></div>
                </dl>
              </CardContent>
              <CardFooter>
                <RegionalAudioPlayer call={call} locale={locale} />
              </CardFooter>
            </Card>
          </li>
        ))}
      </RevealList>
      <p className="voice-notice">
        <Headphones aria-hidden />
        {t("এগুলো আগে রেকর্ড করা নমুনা কল। FERBEX একটি বেসরকারি ভূমিসেবা সহায়তা প্ল্যাটফর্ম।",
          "These are recorded samples. FERBEX is a private land-service assistance platform.")}
      </p>
    </section>
  );
}
