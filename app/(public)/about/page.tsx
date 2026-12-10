import { publicMeta } from "@/lib/public-seo";
export const metadata = publicMeta(
  "About FERBEX · FERBEX সম্পর্কে",
  "Learn why FERBEX publishes bilingual land preparation guides for Bangladesh.",
  "/about",
);
export default function AboutPage() {
  return (
    <article className="mx-auto max-w-300 px-4 sm:px-6 py-14 md:py-24">
      <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-primary uppercase">
        About FERBEX · FERBEX সম্পর্কে
      </div>
      <h1 className="max-w-4xl text-5xl font-semibold tracking-tight md:text-7xl">
        Clearer land guidance, in the language you use.
      </h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
        VumiSheba is an independent public-information project by FERBEX
        Limited. It helps people understand the next practical step in a land
        question before they visit an office or portal.
      </p>
      <div className="mt-10 grid max-w-3xl gap-3 text-[1.0625rem] leading-relaxed text-muted-foreground">
        <h2 className="mt-12 text-2xl font-semibold text-[#0c3f34]">
          What we publish
        </h2>
        <p>
          Our guides pair a plain-language question with a preparation list and
          links to public sources. English and Bangla sit together so families
          can plan with the words that feel most natural.
        </p>
        <h2 className="mt-12 text-2xl font-semibold text-[#0c3f34]">
          What we do not do
        </h2>
        <p>
          VumiSheba is not a government office, law firm, surveyor or case
          representative. A guide cannot replace an official decision. Always
          confirm current requirements with the named authority.
        </p>
        <h2 className="mt-12 text-2xl font-semibold text-[#0c3f34]">
          Built for careful first steps
        </h2>
        <p>
          We favour traceable sources, dated reviews and useful uncertainty over
          confident guesses. If an official page changes, our source library
          makes it easier to spot where to check next.
        </p>
      </div>
    </article>
  );
}
