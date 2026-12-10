import Link from "next/link";
import { AudioLines, FileText, Landmark, MapPinned } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { agentLink } from "./guide-links";

const topics = [
  { label: "Inheritance and mutation", slug: "inheritance-mutation", icon: FileText, angle: "-145deg", arm: "w-[38%]" },
  { label: "Mouza maps", slug: "mouza-map", icon: MapPinned, angle: "-26deg", arm: "w-[38%]" },
  { label: "Land development tax", slug: "land-tax", icon: Landmark, angle: "98deg", arm: "w-[38%]" },
];

export function HeroVoiceOrbit() {
  return (
    <div className="group/orbit relative isolate mx-auto grid aspect-square w-full place-items-center">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute inset-[2%] rounded-full bg-[radial-gradient(circle,#8dd9cd_0%,#d6eeec_39%,transparent_70%)]" />
        <div className="absolute inset-[12%] rounded-full border border-[#75b8b0]/65" />
        <div className="absolute inset-[22%] rounded-full border border-dashed border-[#75b8b0]/55" />
        <div className="absolute inset-[6%] rounded-[50%] border border-[#80bdb6]/65 [transform:rotate(-28deg)_scaleY(.64)]" />
        <div className="absolute inset-[22%] rounded-full motion-safe:animate-[citizen-orbit_12s_linear_infinite_reverse] group-hover/orbit:[animation-play-state:paused] group-focus-within/orbit:[animation-play-state:paused]">
          <div className="absolute bottom-0 left-1/2 size-2 -translate-x-1/2 translate-y-1/2 rounded-full bg-[#247ca9] shadow-[0_0_12px_2px_#5bafd0]" />
        </div>
      </div>
      <div className="pointer-events-none absolute inset-0 motion-safe:animate-[citizen-orbit_48s_linear_infinite] group-hover/orbit:[animation-play-state:paused] group-focus-within/orbit:[animation-play-state:paused]">
        {topics.map(({ label, slug, icon: Icon, angle, arm }) => (
          <div key={slug} style={{ rotate: angle }} className={`absolute top-1/2 left-1/2 h-px origin-left ${arm}`}>
            <div aria-hidden="true" className="absolute inset-0 bg-linear-to-r from-[#008485]/40 via-[#53bfb7] to-[#097677] shadow-[0_0_7px_#53bfb7]" />
            <div aria-hidden="true" className="absolute top-1/2 left-0 size-1.5 -translate-y-1/2 rounded-full bg-white shadow-[0_0_8px_3px_#38bfb2] motion-safe:animate-[citizen-signal_4s_ease-in-out_infinite] group-hover/orbit:[animation-play-state:paused] group-focus-within/orbit:[animation-play-state:paused]" />
            <Link
              href={`/guides/${slug}`}
              aria-label={label}
              title={label}
              className={buttonVariants({ variant: "outline", className: "pointer-events-auto absolute top-1/2 right-0 size-11 translate-x-1/2 -translate-y-1/2 rounded-full! border-[#bededb] bg-white text-[#146568] shadow-md sm:size-14" })}
            >
              <span style={{ rotate: `calc(-1 * ${angle})` }} className="grid place-items-center motion-safe:animate-[citizen-orbit_48s_linear_infinite_reverse] group-hover/orbit:[animation-play-state:paused] group-focus-within/orbit:[animation-play-state:paused]">
                <Icon className="size-5" aria-hidden="true" />
              </span>
            </Link>
          </div>
        ))}
      </div>
      <Link
        href={agentLink()}
        aria-label="Sign in to the voice agent"
        className={buttonVariants({ className: "z-10 h-[26%]! w-[26%] rounded-full! border-0 bg-[#0e6c6d] p-0 text-white shadow-[0_0_0_10px_#72c9c344,0_12px_42px_#0e6c6d5c] hover:bg-[#0b585a] focus-visible:ring-offset-4" })}
      >
        <AudioLines className="size-[40%]" aria-hidden="true" />
      </Link>
    </div>
  );
}

