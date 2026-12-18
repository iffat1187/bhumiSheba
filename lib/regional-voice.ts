import type { Locale } from "./locale";

export type RegionalCall = {
  id: keyof typeof import("./regional-cues.json");
  number: number;
  title: string;
  citizen: string;
  agent: string;
  durationMs: number;
};

export function callTime(seconds: number, locale: Locale) {
  const minutes = String(Math.floor(seconds / 60)).padStart(2, "0");
  const remainder = String(Math.floor(seconds % 60)).padStart(2, "0");
  const time = `${minutes}:${remainder}`;
  return locale === "bn" ? time.replace(/\d/g, (digit) => "০১২৩৪৫৬৭৮৯"[Number(digit)]) : time;
}
