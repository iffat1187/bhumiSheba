import { guides } from "@/lib/guides";
import { publicMeta } from "@/lib/public-seo";
import { GuideFinder } from "@/components/public/guide-finder";
export const metadata = publicMeta(
  "Citizen land guides · ভূমি নির্দেশিকা",
  "Explore 18 land topics, from heirship and mutation to land tax, maps and resolving a record mismatch.",
  "/guides",
);
export default function GuidesPage() {
  return (
    <section className="mx-auto max-w-300 px-4 sm:px-6 py-14 md:py-24">
      <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-primary uppercase">
        Guide directory · ভূমি নির্দেশিকা
      </div>
      <h1 className="mt-4 max-w-4xl text-balance text-4xl font-semibold tracking-tight text-primary sm:text-5xl md:text-7xl">
        Find your land guide.
      </h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
        Search a Bangla term, an English name, or the question you want to ask.
      </p>
      <GuideFinder items={guides} />
    </section>
  );
}
