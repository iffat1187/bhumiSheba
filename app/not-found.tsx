import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-svh max-w-xl flex-col items-start justify-center gap-5 px-6">
      <p className="font-semibold text-primary">VumiSheba</p>
      <h1 className="text-4xl font-semibold tracking-tight">
        Page unavailable
      </h1>
      <p className="text-muted-foreground">
        Check the address or choose a topic from the citizen guides.
      </p>
      <Link href="/guides" className={buttonVariants()}>
        Browse guides
      </Link>
    </main>
  );
}
