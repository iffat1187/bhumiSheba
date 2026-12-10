import { publicMeta } from "@/lib/public-seo";
export const metadata = publicMeta(
  "Terms of use · ব্যবহারের শর্ত",
  "The terms for using VumiSheba public guides and voice assistance.",
  "/terms",
);
export default function TermsPage() {
  return (
    <article className="mx-auto max-w-300 px-4 sm:px-6 py-14 md:py-24">
      <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-primary uppercase">
        Service policies · সেবার নীতি
      </div>
      <h1 className="mt-4 max-w-4xl text-balance text-4xl font-semibold tracking-tight text-primary sm:text-5xl md:text-7xl">
        Terms of use
      </h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
        Please read these terms before relying on VumiSheba information.
      </p>
      <div className="mt-10 grid max-w-3xl gap-3 text-[1.0625rem] leading-relaxed text-muted-foreground">
        <p className="text-sm text-muted-foreground">
          Effective 10 December 2026
        </p>
        <h2 className="mt-5 text-2xl font-semibold tracking-tight text-primary">
          Informational service
        </h2>
        <p>
          VumiSheba provides general educational guidance about Bangladesh land
          services. Content is not legal advice, an official instruction or a
          promise that a particular application will be accepted.
        </p>
        <h2 className="mt-5 text-2xl font-semibold tracking-tight text-primary">
          Your responsibility
        </h2>
        <p>
          Check the current requirements, fees, deadlines and jurisdiction with
          the relevant public authority. You are responsible for decisions made
          using the service and for keeping account details secure.
        </p>
        <h2 className="mt-5 text-2xl font-semibold tracking-tight text-primary">
          Availability and sources
        </h2>
        <p>
          We may update, pause or remove pages as sources change. External
          websites are operated by their own publishers; their terms and privacy
          practices apply when you visit them.
        </p>
        <h2 className="mt-5 text-2xl font-semibold tracking-tight text-primary">
          Contact
        </h2>
        <p>
          Questions about these terms can be sent through the FERBEX service
          team.
        </p>
      </div>
    </article>
  );
}
