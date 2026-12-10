import { publicMeta } from "@/lib/public-seo";

export const metadata = publicMeta("Usage policy · ব্যবহারের নীতি", "Safe and fair-use rules for the VumiSheba voice and guide service.", "/usage-policy");

export default function UsagePolicyPage() {
  return (
    <article className="mx-auto max-w-300 px-4 py-14 sm:px-6 md:py-24">
      <p className="text-xs font-semibold tracking-wide text-primary uppercase">Service policies · <span lang="bn">সেবার নীতি</span></p>
      <h1 className="mt-4 max-w-4xl text-balance text-4xl font-semibold tracking-tight text-primary sm:text-5xl md:text-7xl">Usage policy</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">Use VumiSheba to learn and prepare, with care for the people and systems around you.</p>
      <div className="mt-10 grid max-w-3xl gap-6 text-[1.0625rem] leading-relaxed text-muted-foreground">
        <p className="text-sm">Effective 10 December 2026</p>
        <section>
          <h2 className="mb-2 text-2xl font-semibold tracking-tight text-primary">Good-faith use</h2>
          <p>Ask genuine questions, keep credentials private and use the service for lawful research and preparation. Treat generated answers as a starting point and verify important details with official sources.</p>
        </section>
        <section>
          <h2 className="mb-2 text-2xl font-semibold tracking-tight text-primary">Monthly allowance</h2>
          <p>One completed typed reply or one connected voice session of up to eight minutes uses one unit. Your allowance resets at 00:00 UTC on the first day of each month (06:00 Bangladesh time). VumiSheba has no checkout. If you need more units, contact support to request an adjustment. Public guides remain available after you use your allowance.</p>
        </section>
        <section>
          <h2 className="mb-2 text-2xl font-semibold tracking-tight text-primary">Do not misuse the service</h2>
          <ul className="list-disc pl-5"><li>Do not attempt to bypass access controls, overload the service or probe private systems.</li><li>Do not submit another person’s sensitive information without a lawful reason.</li><li>Do not use an answer to impersonate an official, fabricate a record or mislead another person.</li><li>Do not use automated extraction or resale in a way that harms availability for citizens.</li></ul>
        </section>
        <section>
          <h2 className="mb-2 text-2xl font-semibold tracking-tight text-primary">Enforcement</h2>
          <p>FERBEX may limit or suspend access when needed to protect people, sources and service reliability. We may update this policy as the product develops.</p>
        </section>
      </div>
    </article>
  );
}
