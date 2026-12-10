import Image from "next/image";
import Link from "next/link";

export function Brand() {
  return (
    <Link
      className="inline-flex shrink-0 items-center gap-2.5 font-semibold tracking-tight"
      href="/"
      aria-label="VumiSheba home"
    >
      <Image src="/vumisheba.svg" alt="" width={34} height={34} unoptimized />
      <span>VumiSheba</span>
    </Link>
  );
}
