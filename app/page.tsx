import { ArrowDown, ArrowRight, AudioLines, ClipboardList, MessageCircle, Phone, Route } from "lucide-react";
import { CallDemo } from "@/components/call-demo";
import { buttonVariants } from "@/components/ui/button";

const callSteps = [
  {
    icon: MessageCircle,
    title: "Understand the request",
    description: "The agent greets the caller and asks how it can help.",
  },
  {
    icon: ClipboardList,
    title: "Get the relevant detail",
    description: "A follow-up question turns a broad request into a specific one.",
  },
  {
    icon: Route,
    title: "Clarify what happens next",
    description: "The agent confirms what it heard and explains the next step.",
  },
];

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="site-header" id="top">
        <div className="shell header-inner">
          <a className="brand" href="#top">
            <span className="brand-mark"><AudioLines size={21} aria-hidden="true" /></span>
            Calling Agent
          </a>
          <nav className="header-nav" aria-label="Main navigation">
            <a href="#demo">Demo</a>
            <a href="#how-it-works">How it works</a>
          </nav>
          <a className={buttonVariants({ variant: "outline", size: "lg", className: "header-action" })} href="#demo">
            Try the demo <ArrowRight data-icon="inline-end" aria-hidden="true" />
          </a>
        </div>
      </header>

      <main id="main-content" tabIndex={-1}>
        <section className="hero" aria-labelledby="hero-title">
          <div className="shell hero-grid">
            <div className="hero-copy">
              <h1 id="hero-title">Give every call <span>a clear next step.</span></h1>
              <p>
                See how an AI calling agent can understand a request, ask the right
                follow-up, and tell the caller what happens next.
              </p>
              <div className="hero-actions">
                <a className={buttonVariants({ size: "lg", className: "hero-action" })} href="#demo">
                  <Phone data-icon="inline-start" aria-hidden="true" />
                  Try a sample call
                </a>
                <a className="text-link" href="#how-it-works">
                  How it works <ArrowDown size={17} aria-hidden="true" />
                </a>
              </div>
            </div>
            <CallDemo />
          </div>
        </section>

        <section className="call-flow" id="how-it-works" aria-labelledby="flow-title" tabIndex={-1}>
          <div className="shell">
            <div className="section-intro">
              <h2 id="flow-title">What happens on the call</h2>
              <p>Follow an appointment inquiry from the first greeting to a clear handoff.</p>
            </div>
            <ol className="steps">
              {callSteps.map(({ icon: Icon, title, description }) => (
                <li className="step" key={title}>
                  <span className="step-icon"><Icon size={22} aria-hidden="true" /></span>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="shell footer-inner">
          <span>Calling Agent</span>
          <a className="text-link" href="#demo">Try the sample call <ArrowRight size={16} aria-hidden="true" /></a>
        </div>
      </footer>
    </>
  );
}
