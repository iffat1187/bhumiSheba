import Link from "next/link";
import {
  ArrowDown, ArrowRight, AudioLines, Bookmark, Check, ClipboardList, ExternalLink, FileCheck2, FileQuestion,
  FolderOpen, Headphones, LockKeyhole, Mail, MapPin, MessageCircle, Route,
} from "lucide-react";
import { CallingAction } from "@/components/calling-action";
import { HeroJourney } from "@/components/hero-journey";
import { JourneyExamples } from "@/components/journey-examples";
import { CopyNumber } from "@/components/landing-controls";
import { RegionalVoiceDemos } from "@/components/regional-voice-demos";
import { RevealGroup, RevealList } from "@/components/reveal-list";
import { ServiceCatalogueSearch } from "@/components/service-catalogue-search";
import { Brand, SiteHeader } from "@/components/site-header";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { copyFor, languageTag, localizedPath, type Locale } from "@/lib/locale";
import { getCallingNumber, getContactEmail, getServiceGroups, taxPortal } from "./ferbex-content";
import { getJourneyPreviews } from "./journey-examples";

function CitizenNeeds({ locale }: { locale: Locale }) {
  const t = copyFor(locale);
  const needs = [
    {
      icon: FileQuestion,
      question: t("কোন সেবা লাগবে বুঝতে পারছি না।", "I’m unsure which service I need."),
      explanation: t("নিজের ভাষায় প্রশ্ন করলে কীভাবে সেবা খুঁজে নিতে হয়, নমুনায় দেখুন।", "See how asking in your own words can help you find the right service."),
      action: t("কলের ডেমো দেখুন", "Watch the call demo"),
      href: "#demo",
    },
    {
      icon: ClipboardList,
      question: t("কী কাগজ লাগবে জানি না।", "I don’t know what papers I need."),
      explanation: t("কাগজপত্র গুছিয়ে তথ্য মিলিয়ে নেওয়ার ধাপগুলো দেখুন।", "See how to gather your documents and check the details step by step."),
      action: t("প্রস্তুতির ধাপ দেখুন", "See the preparation steps"),
      href: "#how-it-works",
    },
    {
      icon: MapPin,
      question: t("কোথায় আবেদন করব বুঝতে পারছি না।", "I’m unsure where to apply."),
      explanation: t("আপনার সেবার পাতায় প্রযোজ্য সরকারি ওয়েবসাইট বা অফিসের তথ্য দেখুন।", "Find the relevant government website or office on your service’s page."),
      action: t("সেবাসমূহ দেখুন", "Browse services"),
      href: "#services",
    },
  ];

  return (
    <section className="citizen-needs" id="citizen-needs" aria-labelledby="needs-title" tabIndex={-1}>
      <div className="shell section-block">
        <div className="section-intro">
          <h2 id="needs-title">{t("জমির কাজে কোথায় আটকে আছেন?", "Where are you getting stuck?")}</h2>
          <p>{t("বাংলাদেশের প্রতিটি নাগরিকের জন্য ভূমিসেবার পথ হোক আরও সহজ।", "Making land services easier to navigate for everyone in Bangladesh.")}</p>
        </div>
        <RevealList className="needs-grid">
          {needs.map(({ icon: Icon, question, explanation, action, href }) => (
            <li key={href}>
              <Card className="needs-card">
                <CardHeader>
                  <span className="feature-icon"><Icon aria-hidden="true" /></span>
                  <CardTitle><h3>{question}</h3></CardTitle>
                </CardHeader>
                <CardContent>
                  <p>{explanation}</p>
                  <a
                    className={buttonVariants({ variant: "link", size: "lg", className: "needs-action" })}
                    href={href}
                    data-demo-welcome={locale === "bn" && href === "#demo" ? "" : undefined}
                  >
                    {action} <ArrowRight data-icon="inline-end" aria-hidden="true" />
                  </a>
                </CardContent>
              </Card>
            </li>
          ))}
        </RevealList>
      </div>
    </section>
  );
}

function ServiceCatalogue({ locale }: { locale: Locale }) {
  const t = copyFor(locale);
  return (
    <section className="shell section-block" id="services" aria-labelledby="services-title" tabIndex={-1}>
      <div className="section-intro">
        <p className="section-label">{t("ভূমিসেবা ক্যাটালগ", "Land service catalogue")}</p>
        <h2 id="services-title">{t("১৮টি সেবা, কাজ ধরে খুঁজুন", "Find the right service for your task")}</h2>
        <p>{t("প্রতিটি সেবার পাতায় কী গুছিয়ে নেবেন এবং কোন সরকারি চ্যানেলে যাবেন, তা দেখুন।", "Each service page explains what to prepare and which government channel to use.")}</p>
      </div>
      <ServiceCatalogueSearch locale={locale} groups={getServiceGroups(locale).map(({ title, description, icon: Icon, services }) => ({
        title,
        description,
        icon: <Icon aria-hidden="true" />,
        services: services.map(({ id, slug, name, searchTerms }) => ({ id, slug, name, searchTerms })),
      }))} />
    </section>
  );
}

function ApplyFromHome({ locale, canCall }: { locale: Locale; canCall: boolean }) {
  const t = copyFor(locale);
  const stepNumber = new Intl.NumberFormat(languageTag[locale]);
  const steps = [
    {
      icon: MessageCircle,
      title: t("নিজের ভাষায় প্রশ্ন করুন", "Ask in your own words"),
      description: canCall
        ? t("জমি নিয়ে কী জানতে চান, FERBEX কলিং এজেন্টকে বাংলায় বলুন। প্রয়োজন হলে জমির এলাকা ও আপনার কাছে কী কাগজ আছে, তা জানান।", "Tell the FERBEX Calling Agent what you want to know about your land in Bangla. Share the land’s location and which documents you have if asked.")
        : t("FERBEX-এর নমুনা কলে দেখুন, কীভাবে বাংলায় প্রশ্ন করবেন এবং দরকার হলে জমির এলাকা বা কাগজের কথা জানাবেন।", "Use the FERBEX sample call to see how to ask in Bangla and share the land’s location or document details if asked."),
    },
    {
      icon: ClipboardList,
      title: t("প্রযোজ্য কাগজ মিলিয়ে নিন", "Gather the relevant papers"),
      description: t("সেবার পাতায় কাগজের তালিকা ও তথ্যের উৎস দেখুন। আপনার ক্ষেত্রে যেসব কাগজ লাগতে পারে, সেগুলো গুছিয়ে নিন।", "Check the service page for the documents and sources, then gather the papers that may apply to your situation."),
    },
    {
      icon: FolderOpen,
      title: t("তথ্য দেখে নিজে নিশ্চিত করুন", "Check your details"),
      description: t("আবেদনের আগে নাম, মৌজা, দাগ ও খতিয়ান নম্বর মূল কাগজের সঙ্গে মিলিয়ে নিন।", "Before applying, check the name, mouza, plot number, and khatian number against the original documents."),
    },
    {
      icon: Route,
      title: t("সরকারি চ্যানেলে আবেদন করুন", "Apply through the official channel"),
      description: t("অনলাইনে আবেদনের সুযোগ থাকলে সংশ্লিষ্ট সরকারি পোর্টালে আবেদন করুন। অফিসে যেতে হলে কোথায় যোগাযোগ করবেন, তা সেবার পাতায় দেখে নিন।", "Apply through the relevant government portal if the service accepts online applications. If you need to visit an office, check the service page for where to go."),
      government: true,
    },
  ];

  return (
    <section className="steps-band" id="how-it-works" aria-labelledby="steps-title" tabIndex={-1}>
      <div className="shell section-block">
        <div className="section-intro">
          <h2 id="steps-title">{t("ঘরে বসে প্রস্তুতি নিন, নিজেই আবেদন করুন", "Prepare at home and apply yourself")}</h2>
          <p>{t("কী কাগজ গুছিয়ে রাখবেন, কোন তথ্য মিলিয়ে নেবেন আর কোথায় আবেদন করবেন, চার ধাপে জেনে নিন। যে সেবায় অনলাইনে আবেদনের সুযোগ আছে, সে সেবার জন্য ঘরে বসেই আবেদন করতে পারবেন।", "Four steps show which papers to gather, what details to check, and where to apply. You can apply from home for services that accept online applications.")}</p>
        </div>
        <p className="steps-phase">{t("আপনার প্রস্তুতি", "Your preparation")}</p>
        <RevealList as="ol" className="steps-grid">
          {steps.map(({ icon: Icon, title, description, government }, index) => (
            <li key={title}>
              <span className="step-number" aria-hidden="true">{stepNumber.format(index + 1)}</span>
              <Card className={government ? "step-card step-card-government" : "step-card"}>
                <CardHeader>
                  <div className="step-card-label">
                    <span className="feature-icon"><Icon aria-hidden="true" /></span>
                    {government && <Badge variant="outline">{t("সরকারি আবেদন", "Government application")}</Badge>}
                  </div>
                  <CardTitle><h3>{title}</h3></CardTitle>
                </CardHeader>
                <CardContent>
                  <p>{description}</p>
                  {government && (
                    <p className="step-responsibility">{t("আবেদন যাচাই ও সিদ্ধান্তের দায়িত্ব সংশ্লিষ্ট সরকারি কর্তৃপক্ষের।", "The relevant government authority reviews the application and makes the decision.")}</p>
                  )}
                </CardContent>
              </Card>
            </li>
          ))}
        </RevealList>
        <a className={buttonVariants({ size: "lg", className: "action-primary steps-action" })} href="#services">
          {t("সেবা বেছে নিন", "Choose a service")} <ArrowRight data-icon="inline-end" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}

function ProductFeatures({ number, locale }: { number?: string; locale: Locale }) {
  const t = copyFor(locale);
  return (
    <section className="shell section-block" aria-labelledby="features-title">
      <div className="section-intro">
        <p className="section-label">{t("FERBEX প্ল্যাটফর্ম", "FERBEX platform")}</p>
        <h2 id="features-title">{t("কাগজ, তথ্য ও পরের কাজ এক জায়গায়", "Documents, details, and next steps in one place")}</h2>
        <p>{t("FERBEX-এর পরিকল্পিত কাজের জায়গায় জমির তথ্য, কাগজ ও আবেদনের প্রস্তুতি কীভাবে গুছিয়ে রাখা যাবে দেখুন।", "See how the planned FERBEX workspace could help you organise land information, documents, and application preparation.")}</p>
      </div>
      <div className="agent-feature" id="calling-agent">
        <div className="agent-feature-copy">
          <span className="feature-icon"><Headphones aria-hidden="true" /></span>
          <h3>{t("FERBEX কলিং এজেন্ট", "FERBEX Calling Agent")}</h3>
          <p>{t("জমির কাজটি সাধারণ বাংলায় বলুন। প্রশ্নের ধরন ও এলাকা বুঝে এজেন্ট প্রাসঙ্গিক সেবা খুঁজবে, প্রয়োজন হলে আরও জানতে চাইবে এবং আপনাকে পরের কাজটি বুঝিয়ে দেবে।", "Describe your land matter in everyday Bangla. The agent uses the question and location to identify the relevant service, ask for any missing details, and explain the next step.")}</p>
          <CallingAction number={number} locale={locale} className="action-primary" />
          {!number && <small>{t("ফোনসেবা চালুর অপেক্ষায় আছে।", "The phone service is awaiting launch.")}</small>}
        </div>
        <div className="agent-feature-list">
          <p><AudioLines aria-hidden="true" /> {t("সাধারণ বাংলায় প্রশ্ন", "Questions in everyday Bangla")}</p>
          <p><FileCheck2 aria-hidden="true" /> {t("পরিস্থিতি অনুযায়ী কাগজের তালিকা", "Document checklists for the situation")}</p>
          <p><Route aria-hidden="true" /> {t("সংশ্লিষ্ট সরকারি সেবার ঠিকানা", "Directions to the relevant government service")}</p>
        </div>
      </div>
      <div className="feature-grid">
        <div className="product-card-item">
          <Card className="product-card">
            <CardHeader>
              <span className="feature-icon"><FileCheck2 aria-hidden="true" /></span>
              <CardTitle><h3>{t("সেবার তথ্য ও পর্যালোচিত উৎস", "Service information and reviewed sources")}</h3></CardTitle>
              <CardDescription>{t("কাজ ধরে সেবা খুঁজুন। নির্দেশনার পাশে উৎস, প্রযোজ্য এলাকা ও পর্যালোচনার তারিখ থাকলে বুঝতে পারবেন তথ্যটি আপনার জন্য খাটে কি না।", "Find a service by task. Source links, applicable areas, and review dates help you decide whether the guidance fits your situation.")}</CardDescription>
            </CardHeader>
            <CardContent className="feature-sample">
              <Badge variant="outline">{t("পর্যালোচিত উৎসের উদাহরণ", "Sample reviewed source")}</Badge>
              <dl className="sample-rows">
                <div><dt>{t("উৎস", "Source")}</dt><dd><a href="https://mutation.land.gov.bd/nirdeshika">{t("সরকারি ই-নামজারি নির্দেশিকা", "Official e-mutation guide")} <ExternalLink aria-hidden="true" /></a></dd></div>
                <div><dt>{t("প্রযোজ্য এলাকা", "Applicable area")}</dt><dd>{t("বাংলাদেশ", "Bangladesh")}</dd></div>
                <div><dt>{t("লিংক পর্যালোচনা", "Link reviewed")}</dt><dd><time dateTime="2026-12-11">{t("১১ ডিসেম্বর ২০২৬", "11 December 2026")}</time></dd></div>
              </dl>
            </CardContent>
          </Card>
        </div>
        <div className="product-card-item">
          <Card className="product-card">
            <CardHeader>
              <span className="feature-icon"><Bookmark aria-hidden="true" /></span>
              <CardTitle><h3>{t("আমার কাজ", "My Work")}</h3></CardTitle>
              <CardDescription>{t("আমার কাজ চালু হলে পরিস্থিতি অনুযায়ী চেকলিস্ট পাবেন। জমির কাগজ যোগ করে ছবি থেকে পাওয়া প্রস্তাবিত তথ্য নিজে যাচাই করুন এবং নোট ও রিমাইন্ডার রেখে পরে কাজ চালিয়ে যান।", "When My Work launches, you will be able to use checklists for your situation, check suggested information from document photos, and keep notes and reminders to pick up later.")}</CardDescription>
            </CardHeader>
            <CardContent className="feature-sample">
              <Badge variant="outline">{t("নমুনা", "Sample")}</Badge>
              <dl className="sample-rows">
                <div><dt>{t("প্রস্তুতির চেকলিস্ট", "Preparation checklist")}</dt><dd>{t("বর্তমান খতিয়ান মিলিয়ে দেখুন", "Check the current khatian")}</dd></div>
                <div><dt>{t("নথিতে দাগ নম্বর", "Plot number in the document")}</dt><dd>{t("প্রস্তাবিত তথ্য", "Suggested value")} <strong>· {t("১২৩", "123")}</strong></dd></div>
                <div><dt>{t("যোগ করা রেফারেন্স", "Added reference")}</dt><dd><Badge variant="secondary">{t("যাচাই হয়নি", "Unverified")}</Badge></dd></div>
              </dl>
            </CardContent>
          </Card>
        </div>
        <div className="product-card-item">
          <Card className="product-card">
            <CardHeader>
              <span className="feature-icon"><LockKeyhole aria-hidden="true" /></span>
              <CardTitle><h3>{t("গোপনীয়তা ও সহায়তা", "Privacy and help")}</h3></CardTitle>
              <CardDescription>{t("প্রশ্ন শুরু করতে পরিচয়পত্র বা নথি দেওয়ার দরকার নেই। ব্রাউজার ভয়েস চালু হলে মাইক্রোফোন আপনার অনুমতিতে চালু হবে এবং আপনি বন্ধ করতে পারবেন।", "You can start a question without sharing ID or documents. If browser voice launches, it will use the microphone only with your permission and you will be able to turn it off.")}</CardDescription>
            </CardHeader>
            <CardContent className="feature-sample" id="support" tabIndex={-1}>
              <p>{t("FERBEX সহায়তা চালু হলে অস্পষ্ট তথ্য বা নথি প্রস্তুতিতে মানুষের সাহায্য চাইতে পারবেন। আপাতত", "When FERBEX support launches, you will be able to ask someone for help with unclear information or preparing documents. For now, see")} <Link href={localizedPath(locale, "/services/general-guidance")} prefetch={false}>{t("সাধারণ ভূমি সহায়তার পথ", "general land guidance")}</Link>{t(" দেখুন।", ".")}</p>
            </CardContent>
          </Card>
        </div>
      </div>
      <div className="tax-feature">
        <div>
          <h3>{t("ভূমি উন্নয়ন কর ও দাখিলা", "Land development tax and receipts")}</h3>
          <p>{t("হোল্ডিং, করের দাবি ও দাখিলা বুঝে নিন। কোনো নমুনা হিসাব", "Understand holdings, tax assessments, and dakhila receipts. Sample calculations are")} <strong>{t("আনুমানিক", "estimates")}</strong>{t("। চূড়ান্ত দাবি যাচাই ও পরিশোধের জন্য সরকারি পোর্টাল ব্যবহার করুন।", ". Use the government portal to check the final assessment and pay.")}</p>
        </div>
        <a className={buttonVariants({ variant: "outline", size: "lg", className: "action-outline" })} href={taxPortal.href}>{t("সরকারি কর পোর্টালে যান", "Go to the government tax portal")} <ExternalLink data-icon="inline-end" aria-hidden="true" /></a>
      </div>
    </section>
  );
}

function FrequentlyAsked({ number, locale }: { number?: string; locale: Locale }) {
  const t = copyFor(locale);
  const questions = [
    {
      question: t("কলিং এজেন্টকে কীভাবে ফোন করব?", "How do I call the agent?"),
      answer: number ? (
        <>{t("“", "Choose “")}<a href={"tel:" + number}>{t("ফোন করুন", "Call now")}</a>{t("” চাপুন অথবা পেজে দেখানো নম্বরে ফোন করুন। জমি নিয়ে কী জানতে চান, নিজের ভাষায় বলুন।", "” or dial the number shown on this page. Tell us in your own words what you want to know about your land.")}</>
      ) : (
        <>{t("FERBEX-এর ফোনসেবা চালুর অপেক্ষায় আছে। আপাতত “", "The FERBEX phone service is awaiting launch. Choose “")}<a href="#demo" data-demo-welcome={locale === "bn" ? "" : undefined}>{t("কলের ডেমো দেখুন", "Watch the call demo")}</a>{t("” থেকে নমুনা কথোপকথন দেখতে বা লিখে অনুশীলন করতে পারবেন।", "” to watch a sample conversation or try the written demo.")}</>
      ),
    },
    {
      question: t("ডেমোতে কি মাইক্রোফোন বা নথি লাগবে?", "Do I need a microphone or documents for the demo?"),
      answer: t("অ্যাকাউন্ট, নথি বা মাইক্রোফোনের অনুমতি ছাড়াই নমুনা কল দেখতে পারবেন। লিখে অনুশীলন করতে চাইলে কাল্পনিক তথ্য দিন। আপনার লেখা এই পেজেই থাকে।", "You can watch the sample call without an account, documents, or microphone permission. Use fictional details if you try the written demo. What you type stays on this page."),
    },
    {
      question: t("আবেদন কোথায় করব?", "Where do I apply?"),
      answer: t("সেবার পাতায় দেওয়া সংশ্লিষ্ট সরকারি পোর্টালে বা অফিসে আবেদন করুন। FERBEX Limited-এর বেসরকারি প্ল্যাটফর্মে প্রস্তুতির দিকনির্দেশনা পাবেন। আবেদন যাচাই ও সিদ্ধান্তের দায়িত্ব সংশ্লিষ্ট সরকারি কর্তৃপক্ষের।", "Apply through the government portal or office listed on the service page. FERBEX Limited’s private platform helps you prepare. The relevant government authority reviews your application and makes the decision."),
      action: <a href="#services">{t("সেবার তালিকা দেখুন", "Browse the service catalogue")}</a>,
    },
    {
      question: t("ঘরে বসে কি নিজেই আবেদন করতে পারব?", "Can I apply from home?"),
      answer: t("যে সেবায় অনলাইন আবেদন চালু আছে, সে সেবার জন্য ঘরে বসেই সরকারি পোর্টালে আবেদন জমা দিতে পারবেন। তার আগে প্রযোজ্য কাগজ গুছিয়ে নাম, মৌজা, দাগ ও খতিয়ান নম্বর মিলিয়ে নিন।", "If a service accepts online applications, you can apply from home through its government portal. Gather the relevant papers and check the name, mouza, plot number, and khatian number before you apply."),
      action: <a href="#how-it-works">{t("প্রস্তুতির ধাপ দেখুন", "See the preparation steps")}</a>,
    },
    {
      question: t("সেবার তথ্য কোথা থেকে এসেছে, কীভাবে বুঝব?", "How can I check where service information comes from?"),
      answer: t("নির্দেশনার পাশে উৎসের নাম ও লিংক দেওয়া থাকলে সেখান থেকে মূল নির্দেশনা দেখুন। প্রযোজ্য এলাকা ও পর্যালোচনার তারিখ দেওয়া থাকলে সেগুলোও মিলিয়ে নিন।", "If the guidance names and links to a source, use it to read the original instructions. Check the applicable area and review date when they’re provided."),
    },
    {
      question: t("ভূমি কর বা দাখিলা সম্পর্কে কী জানতে পারব?", "What can I learn about land tax or receipts?"),
      answer: t("হোল্ডিং, করের দাবি ও দাখিলার সরকারি পথ সেবার পাতায় দেখুন। নমুনা হিসাব আনুমানিক। চূড়ান্ত দাবি মিলিয়ে দেখা ও কর পরিশোধের জন্য সরকারি কর পোর্টাল ব্যবহার করুন।", "The service page points you to the official routes for holdings, tax assessments, and dakhila receipts. Sample calculations are estimates. Use the government tax portal to confirm the final assessment and pay your tax."),
      action: <Link href={localizedPath(locale, "/services/tax-receipt")}>{t("ভূমি উন্নয়ন কর ও দাখিলা", "Land development tax and receipts")}</Link>,
    },
    {
      question: t("নিজের যোগ করা আবেদন নম্বর কীভাবে দেখব?", "How will I see an application reference I added?"),
      answer: t("‘আমার কাজ’ চালু হলে আপনার যোগ করা নম্বরের পাশে “যাচাই হয়নি” লেখা থাকবে। আবেদনের সরকারি অবস্থা সংশ্লিষ্ট সরকারি চ্যানেলে দেখুন।", "When My Work launches, any reference you add will be marked “Unverified”. Check the official status of your application through the relevant government channel."),
    },
    {
      question: t("কোন সেবা লাগবে বুঝতে না পারলে কোথায় সাহায্য পাব?", "Where can I get help choosing a service?"),
      answer: <>{t("জমির এলাকা ও কাজের ধরন দিয়ে ", "Start with your land’s location and the task you need help with on the ")}<Link href={localizedPath(locale, "/services/general-guidance")}>{t("সাধারণ ভূমি সহায়তা", "general land guidance")}</Link>{t("র পাতায় শুরু করুন। FERBEX সহায়তা চালু হলে নথি প্রস্তুতি বা অস্পষ্ট নির্দেশনা নিয়ে সহায়তা দলের কাছে প্রশ্ন করতে পারবেন।", " page. When FERBEX support launches, you can ask the team about preparing documents or clarifying instructions.")}</>,
    },
  ];

  return (
    <section className="faq-band" id="faq" aria-labelledby="faq-title" tabIndex={-1}>
      <div className="shell section-block faq-grid">
        <div className="section-intro">
          <h2 id="faq-title">{t("সাধারণ জিজ্ঞাসা", "Frequently asked questions")}</h2>
        </div>
        <Accordion className="faq-list" keepMounted>
          {questions.map(({ question, answer, action }) => (
            <AccordionItem key={question} value={question}>
              <AccordionTrigger><span>{question}</span></AccordionTrigger>
              <AccordionContent className="faq-answer">
                <p>{answer}</p>
                {action && <div className="faq-answer-action">{action}</div>}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}

export default function Home({ locale = "bn" }: { locale?: Locale }) {
  const t = copyFor(locale);
  const number = getCallingNumber();
  const contactEmail = getContactEmail();

  return (
    <>
      <SiteHeader number={number} locale={locale} home />
      <main className="landing-page" id="main-content" tabIndex={-1}>
        <HeroJourney
          locale={locale}
          questions={getJourneyPreviews(locale)}
          intro={(
            <>
              <p className="identity"><Headphones aria-hidden="true" /> {t("FERBEX কলিং এজেন্ট", "FERBEX Calling Agent")}</p>
              <h1 id="hero-title">{t("জমি সংক্রান্ত আপনার যত প্রশ্ন,", "Questions about land?")} <span>{t("আমাদের বলুন।", "Ask us.")}</span></h1>
              <p className="hero-description">{t("কী কাগজ লাগতে পারে, কীভাবে প্রস্তুতি নেবেন আর কোথায় আবেদন করবেন, সহজ বাংলায় জেনে নিন।", "Find out what papers you may need, how to prepare, and where to apply, with guidance in everyday Bangla.")}</p>
              <div className="hero-actions">
                <CallingAction number={number} locale={locale} className="action-primary" />
                <a className="hero-secondary" href="#services">
                  {t("১৮টি সেবা দেখুন", "Browse 18 services")} <ArrowDown aria-hidden="true" />
                </a>
              </div>
            </>
          )}
          note={(
            <>
              {number ? (
                <div className="phone-line">
                  <a href={"tel:" + number}><bdi dir="ltr">{number}</bdi></a>
                  <CopyNumber number={number} locale={locale} />
                </div>
              ) : (
                <p className="hero-status"><Check aria-hidden="true" /> {t("এখন নমুনা কল দেখতে পারবেন। সরাসরি কল চালু হলে নম্বর এখানে পাবেন।", "You can watch a sample call now. The number will appear here when the phone service launches.")}</p>
              )}
              <p className="hero-operator">{t("FERBEX Limited-এর বেসরকারি ভূমিসেবা সহায়তা প্ল্যাটফর্ম", "A private land service guidance platform from FERBEX Limited")}</p>
            </>
          )}
        >
          <RegionalVoiceDemos locale={locale} />
        </HeroJourney>
        <CitizenNeeds locale={locale} />
        <JourneyExamples locale={locale} />
        <ApplyFromHome locale={locale} canCall={Boolean(number)} />
        <ServiceCatalogue locale={locale} />
        <ProductFeatures number={number} locale={locale} />
        <FrequentlyAsked number={number} locale={locale} />
        <section className="final-wrap shell" id="final-call" aria-labelledby="final-title" tabIndex={-1}>
          <RevealGroup className="final-cta">
            <div className="final-copy">
              <h2 id="final-title">{t("ভূমিসেবা সংক্রান্ত যেকোনো প্রশ্ন আমাদের কাছে করুন।", "Ask us any question about land services.")}</h2>
              <p>{number
                ? t("জমির প্রশ্নটি FERBEX কলিং এজেন্টকে বলুন। কী কাগজ লাগতে পারে আর কোথায় যোগাযোগ করবেন, সে বিষয়ে দিকনির্দেশনা পাবেন।", "Ask the FERBEX Calling Agent about your land. Get guidance on what papers you may need and where to go for help.")
                : t("ফোনসেবা চালুর অপেক্ষায় আছে। একটি নমুনা কলে দেখুন, জমির প্রশ্ন থেকে কীভাবে কাগজের তালিকা ও পরের করণীয় জানা যায়।", "The phone service is awaiting launch. Watch a sample call to see how a land question leads to a checklist and a next step.")}</p>
            </div>
            <div className="final-action">
              <CallingAction number={number} locale={locale} className="action-primary" />
              {number && (
                <div className="final-phone">
                  <a className="final-number" href={"tel:" + number}><bdi dir="ltr">{number}</bdi></a>
                  <CopyNumber number={number} locale={locale} />
                </div>
              )}
            </div>
          </RevealGroup>
        </section>
      </main>
      <footer className="site-footer">
        <div className="shell footer-inner">
          <div className="footer-brand">
            <Brand locale={locale} />
            <p>{t("FERBEX Limited-এর বেসরকারি ভূমিসেবা সহায়তা প্ল্যাটফর্ম", "A private land service guidance platform from FERBEX Limited")}</p>
          </div>
          <nav aria-label={t("ফুটার নেভিগেশন", "Footer navigation")}>
            <a href="#services">{t("সেবাসমূহ", "Services")}</a>
            <a href="#faq">{t("সাধারণ জিজ্ঞাসা", "Frequently asked questions")}</a>
            <a href="#support">{t("সহায়তার পথ", "Find help")}</a>
            <a href="https://land.gov.bd/"><span>{t("সরকারি ভূমি তথ্য বাতায়ন", "Government Land Information Portal")}</span><ExternalLink aria-hidden="true" /></a>
          </nav>
          {contactEmail && (
            <address className="footer-contact">
              <span>{t("FERBEX-এর সঙ্গে যোগাযোগ", "Contact FERBEX")}</span>
              <a href={"mailto:" + contactEmail}><Mail aria-hidden="true" /><bdi dir="ltr">{contactEmail}</bdi></a>
            </address>
          )}
        </div>
      </footer>
    </>
  );
}
