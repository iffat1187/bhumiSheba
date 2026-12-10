import Link from "next/link";
import { ArrowUpRight, Compass, MapPinned } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";

const topics = [
  {
    slug: "inheritance-mutation",
    bn: "নামজারি",
    en: "Mutation",
    position: "left-[7%] top-[12%]",
  },
  {
    slug: "khatian-copy",
    bn: "খতিয়ান",
    en: "Khatian",
    position: "right-[6%] top-[38%]",
  },
  {
    slug: "land-tax",
    bn: "ভূমি কর",
    en: "Land tax",
    position: "bottom-[8%] left-[22%]",
  },
] as const;

export function ParcelAtlas() {
  return (
    <Card className="gap-0 rounded-3xl border border-primary/15 bg-[#edf5e8] py-0 shadow-xl shadow-primary/10">
      <CardHeader className="py-4">
        <CardTitle className="flex items-center justify-between gap-2 text-sm text-primary">
          <span className="inline-flex items-center gap-2">
            <MapPinned className="size-4" aria-hidden /> Topic atlas
          </span>
          <span lang="bn">ভূমি নির্দেশিকা</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="pb-4">
        <div className="relative h-67 overflow-hidden rounded-2xl bg-[#8fbdbc] md:h-86">
          <div
            aria-hidden
            className="absolute inset-0 bg-[#d7e6c3] [clip-path:polygon(0_0,69%_0,67%_15%,54%_32%,52%_49%,59%_71%,56%_100%,0_100%)]"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-[#cadcaf] [clip-path:polygon(74%_0,100%_0,100%_100%,61%_100%,65%_72%,60%_51%,60%_35%,72%_16%)]"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-[#b2cd9d] [clip-path:polygon(0_18%,24%_12%,33%_33%,22%_61%,0_58%)]"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-[#c1d7a2] [clip-path:polygon(28%_10%,45%_6%,62%_14%,50%_33%,35%_30%)]"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-[#adc78c] [clip-path:polygon(34%_36%,50%_37%,48%_51%,53%_67%,29%_74%,25%_62%)]"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-[#b6cf91] [clip-path:polygon(0_63%,21%_66%,27%_79%,18%_100%,0_100%)]"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-[#bfce96] [clip-path:polygon(29%_80%,54%_72%,51%_100%,22%_100%)]"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-[#a9c58c] [clip-path:polygon(77%_6%,100%_13%,100%_37%,67%_34%,76%_19%)]"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-[#b5cd97] [clip-path:polygon(66%_41%,100%_44%,100%_70%,72%_68%,66%_51%)]"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-[#acc993] [clip-path:polygon(70%_73%,100%_76%,100%_100%,66%_100%)]"
          />
          <Compass
            className="absolute right-3 bottom-3 size-7 text-primary"
            aria-hidden
            strokeWidth={1.4}
          />
          {topics.map(({ slug, bn, en, position }) => (
            <Link
              className={buttonVariants({
                variant: "outline",
                className:
                  "absolute h-auto gap-2 bg-background px-2.5 py-1.5 shadow-md motion-safe:transition-transform motion-safe:hover:-translate-y-0.5 sm:px-3 " +
                  position,
              })}
              href={`/guides/${slug}`}
              key={slug}
            >
              <span className="flex flex-col items-start">
                <span
                  className="text-base leading-snug font-semibold"
                  lang="bn"
                >
                  {bn}
                </span>
                <span className="text-xs text-muted-foreground">{en}</span>
              </span>
              <ArrowUpRight data-icon="inline-end" aria-hidden />
            </Link>
          ))}
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Illustrated topic map
        </p>
      </CardContent>
    </Card>
  );
}
