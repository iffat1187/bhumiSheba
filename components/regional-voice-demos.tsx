import { Headphones, UserRound } from "lucide-react";
import { RegionalAudioPlayer } from "@/components/regional-audio-player";
import { RevealList } from "@/components/reveal-list";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { copyFor, type Locale } from "@/lib/locale";

export function RegionalVoiceDemos({ locale }: { locale: Locale }) {
  const t = copyFor(locale);
  const bangla = t("সাধারণ বাংলা", "Standard Bangla");
  const chatgaiya = t("চাটগাঁইয়া", "Chatgaiya");
  const samples = [
    {
      id: "bangla-to-bangla",
      title: t("সাধারণ বাংলায় প্রশ্ন ও উত্তর", "Questions and answers in Standard Bangla"),
      citizenLanguage: bangla,
      agentLanguage: bangla,
      duration: 54,
    },
    {
      id: "chatgaiya-to-chatgaiya",
      title: t("চাটগাঁইয়ায় উত্তর", "Replying in Chatgaiya"),
      citizenLanguage: chatgaiya,
      agentLanguage: chatgaiya,
      duration: 63,
    },
    {
      id: "chatgaiya-to-bangla",
      title: t("চাটগাঁইয়া প্রশ্ন, সহজ বাংলায় উত্তর", "Chatgaiya question, plain Bangla reply"),
      citizenLanguage: chatgaiya,
      agentLanguage: bangla,
      duration: 59,
    },
  ];

  return (
    <section className="shell section-block" id="regional-voices" tabIndex={-1} aria-labelledby="regional-voices-title">
      <div className="section-intro">
        <h2 id="regional-voices-title">{t("আপনার মাতৃভাষায় ভূমিসেবার সহায়তা নিন", "Land-service guidance in your own language")}</h2>
        <p>{t(
          "আমাদের কলিং এজেন্ট সাধারণ বাংলা, সিলেটি ও চাটগাঁইয়া বুঝতে পারে এবং এই ভাষাগুলোতে উত্তরও দিতে পারে। জমি-সংক্রান্ত আপনার প্রশ্ন করুন নিজের ভাষায়। চাইলে উত্তর শুনতে পারেন সহজ বাংলায়।",
          "Our Calling Agent understands and speaks Standard Bangla, Sylheti, and Chatgaiya. Ask your land question in your own language. You can also hear the answer in plain Bangla.",
        )}</p>
      </div>
      <RevealList className="feature-grid regional-voices-grid">
        {samples.map(({ id, title, citizenLanguage, agentLanguage, duration }) => (
          <li key={id}>
            <Card className="regional-voice-card">
              <CardHeader className="gap-2">
                <Badge variant="secondary">{t("নমুনা কল", "Sample call")}</Badge>
                <CardTitle><h3>{title}</h3></CardTitle>
              </CardHeader>
              <CardContent>
                <dl className="regional-voice-speakers">
                  <div>
                    <dt><UserRound aria-hidden="true" /> {t("নাগরিক", "Citizen")}</dt>
                    <dd>{citizenLanguage}</dd>
                  </div>
                  <div>
                    <dt><Headphones aria-hidden="true" /> {t("FERBEX কলিং এজেন্ট", "FERBEX Calling Agent")}</dt>
                    <dd>{agentLanguage}</dd>
                  </div>
                </dl>
              </CardContent>
              <CardFooter className="mt-auto">
                <RegionalAudioPlayer src={`/audio/regional/${id}.mp3`} title={title} locale={locale} duration={duration} />
              </CardFooter>
            </Card>
          </li>
        ))}
      </RevealList>
    </section>
  );
}
