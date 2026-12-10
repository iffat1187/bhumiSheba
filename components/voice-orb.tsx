import { cn } from "cn";
import "./voice-orb-motion.css";

type VoiceState = "idle" | "connecting" | "listening" | "speaking" | "muted";

// Adapted from VoiceOrbs' Tailwind Minimal Orb. The reference palette uses a single cloud band.
export function VoiceOrb({
  state,
  className,
}: {
  state: VoiceState;
  className?: string;
}) {
  return (
    <span
      role="img"
      aria-label={`Voice agent: ${state}`}
      data-state={state}
      className={cn(
        "group relative isolate inline-grid size-[114px] shrink-0 place-items-center rounded-full [--mtw-breathe:1] [--orb-speed:9s] max-[800px]:size-[90px] data-[state=speaking]:[--orb-speed:3s] data-[state=listening]:[--orb-speed:6s]",
        className,
      )}
    >
      <span className="absolute inset-0 overflow-hidden rounded-full bg-[#b9cafa] motion-safe:animate-[minimal-orb-tw-breathe_5s_ease-in-out_infinite] max-[800px]:bg-[#a4e5ff] group-data-[state=muted]:[animation-play-state:paused]">
        <span className="absolute -inset-[28%] bg-[radial-gradient(ellipse_at_85%_4%,#3464da_0%,#4979e8_35%,#f3f8ff_44%,transparent_52%)] blur-[2px] motion-safe:animate-[minimal-orb-tw-flow_var(--orb-speed)_ease-in-out_infinite] max-[800px]:bg-[radial-gradient(ellipse_at_60%_0%,#02a9ea_0%,#14b6ed_38%,#e3f9ff_49%,transparent_60%)] group-data-[state=muted]:[animation-play-state:paused]" />
      </span>
    </span>
  );
}
