import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { usage } from "@/lib/store";
import { Section, WorkPage } from "@/components/work-sections";
export default async function Usage() {
  const user = await requireUser("/app/usage"),
    allowance = usage(user.id);
  return (
    <WorkPage
      title="Your usage"
      description="Track your monthly allowance for the land assistant."
    >
      <Section title="Monthly allowance">
        <div className="text-[clamp(2.3rem,5vw,4rem)] leading-tight tracking-[-.05em]">
          {Math.max(0, allowance.limit - allowance.used)} <span>left</span>
        </div>
        <progress
          aria-label="Monthly allowance used"
          value={Math.min(allowance.used, allowance.limit)}
          max={Math.max(1, allowance.limit)}
        />
        <p>
          {allowance.used} used of {allowance.limit} units. Resets{" "}
          {new Date(allowance.resets).toLocaleDateString("en-GB", {
            timeZone: "Asia/Dhaka",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}{" "}
          at 06:00 Bangladesh time.
        </p>
      </Section>
      <Section title="How units work">
        <p>
          One completed typed answer or one connected voice session of up to
          eight minutes uses one unit. You can still read public guides and
          contact support after using your allowance.
        </p>
        <p>
          <Link href="/app/tickets">
            Ask support about an allowance adjustment
          </Link>{" "}
          · <Link href="/usage-policy">Usage policy</Link>
        </p>
      </Section>
    </WorkPage>
  );
}
