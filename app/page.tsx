import Link from "next/link";
import {
  ArrowDown, ArrowRight, AudioLines, Bookmark, Check, ClipboardList, ExternalLink, FileCheck2,
  FolderOpen, Headphones, Layers3, LockKeyhole, MessageCircle, Phone, Play, Route,
} from "lucide-react";
import { CallDemo } from "@/components/call-demo";
import { CopyNumber, MobileNavigation } from "@/components/landing-controls";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getCallingNumber, navigation, serviceGroups, taxPortal } from "./ferbex-content";

const steps = [
  { icon: MessageCircle, title: "কাজটি বলুন বা লিখুন", description: "জমির কাজটি নিজের ভাষায় বলুন। দরকার হলে জমির এলাকা ও কাজের ধরন জানতে চাওয়া হবে।" },
  { icon: ClipboardList, title: "কাগজের তালিকা দেখুন", description: "আপনার পরিস্থিতিতে কী লাগতে পারে আর কী নিশ্চিত করতে হবে, এক জায়গায় দেখুন।" },
  { icon: FolderOpen, title: "নথি গুছিয়ে রাখুন", description: "আমার কাজ চালু হলে নথি, নোট ও রিমাইন্ডার রেখে পরে প্রস্তুতি চালিয়ে যেতে পারবেন।" },
  { icon: Route, title: "সরকারি পথে এগিয়ে যান", description: "আবেদন, শুনানি, সিদ্ধান্ত, সার্টিফায়েড কপি ও সরকারি পরিশোধের জন্য প্রযোজ্য সরকারি চ্যানেল ব্যবহার করুন।" },
];

function Brand() {
  return (
    <a className="brand" href="#top" aria-label="FERBEX পেজের শুরুতে যান">
      <span className="brand-mark"><Layers3 aria-hidden="true" /></span>
      <span>FERBEX</span>
    </a>
  );
}

function CallingAction({ number, className }: { number?: string; className: string }) {
  return (
    <a className={buttonVariants({ size: "lg", className })} href={number ? "tel:" + number : "#demo"}>
      {number ? <Phone data-icon="inline-start" aria-hidden="true" /> : <Play data-icon="inline-start" aria-hidden="true" />}
      {number ? "ফোন করুন" : "কলের ডেমো দেখুন"}
    </a>
  );
}

function ServiceCatalogue() {
  return (
    <section className="shell section-block" id="services" aria-labelledby="services-title" tabIndex={-1}>
      <div className="section-intro">
        <p className="section-label">সেবাসমূহ</p>
        <h2 id="services-title">আপনি কী করতে চান?</h2>
        <p>আপনার কাজটি বেছে নিয়ে প্রস্তুতি ও প্রযোজ্য সরকারি সেবার পথ দেখুন।</p>
      </div>
      <div className="service-grid">
        {serviceGroups.map(({ title, description, icon: Icon, services }) => (
          <Card key={title} className={services.length === 1 ? "service-card service-general" : "service-card"}>
            <CardHeader>
              <span className="feature-icon"><Icon aria-hidden="true" /></span>
              <CardTitle><h3>{title}</h3></CardTitle>
              <CardDescription>{description}</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="service-links">
                {services.map((service) => (
                  <li key={service.id}>
                    <Link href={"/services/" + service.slug} prefetch={false} data-service-profile={service.id}>
                      {services.length === 1 ? "সাধারণ সহায়তা দেখুন" : service.name}<ArrowRight aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}

function ProductFeatures({ number }: { number?: string }) {
  return (
    <section className="shell section-block" aria-labelledby="features-title">
      <div className="section-intro">
        <p className="section-label">FERBEX প্ল্যাটফর্ম</p>
        <h2 id="features-title">প্রশ্ন থেকে প্রস্তুতি</h2>
        <p>সেবা খোঁজা, কাগজ গুছানো ও পরের কাজ বুঝতে FERBEX কীভাবে পাশে থাকবে, দেখুন।</p>
      </div>
      <div className="agent-feature" id="calling-agent">
        <div className="agent-feature-copy">
          <span className="feature-icon"><Headphones aria-hidden="true" /></span>
          <h3>FERBEX কলিং এজেন্ট</h3>
          <p>ফোনে সহজ বাংলায় জমির কথা বলুন। এজেন্ট জমির এলাকা ও কাজের ধরন জেনে প্রযোজ্য কাগজ, পরের কাজ ও সরকারি যোগাযোগের পথ বুঝিয়ে দেবে।</p>
          <CallingAction number={number} className="action-primary" />
          {!number && <small>ফোনসেবা চালুর অপেক্ষায় আছে।</small>}
        </div>
        <div className="agent-feature-list">
          <p><AudioLines aria-hidden="true" /> সাধারণ বাংলায় প্রশ্ন</p>
          <p><FileCheck2 aria-hidden="true" /> পরিস্থিতি অনুযায়ী কাগজের তালিকা</p>
          <p><Route aria-hidden="true" /> সংশ্লিষ্ট সরকারি সেবার ঠিকানা</p>
        </div>
      </div>
      <div className="feature-grid">
        <Card className="product-card">
          <CardHeader>
            <span className="feature-icon"><FileCheck2 aria-hidden="true" /></span>
            <CardTitle><h3>সেবার তথ্য ও পর্যালোচিত উৎস</h3></CardTitle>
            <CardDescription>কাজ ধরে সেবা খুঁজুন। নির্দেশনার পাশে উৎস, প্রযোজ্য এলাকা ও পর্যালোচনার তারিখ থাকলে বুঝতে পারবেন তথ্যটি আপনার জন্য খাটে কি না।</CardDescription>
          </CardHeader>
          <CardContent className="feature-sample">
            <Badge variant="outline">পর্যালোচিত উৎসের উদাহরণ</Badge>
            <dl className="sample-rows">
              <div><dt>উৎস</dt><dd><a href="https://mutation.land.gov.bd/nirdeshika">সরকারি ই-নামজারি নির্দেশিকা <ExternalLink aria-hidden="true" /></a></dd></div>
              <div><dt>প্রযোজ্য এলাকা</dt><dd>বাংলাদেশ</dd></div>
              <div><dt>লিংক পর্যালোচনা</dt><dd><time dateTime="2026-12-11">১১ ডিসেম্বর ২০২৬</time></dd></div>
            </dl>
          </CardContent>
        </Card>
        <Card className="product-card">
          <CardHeader>
            <span className="feature-icon"><Bookmark aria-hidden="true" /></span>
            <CardTitle><h3>আমার কাজ</h3></CardTitle>
            <CardDescription>আমার কাজ চালু হলে চেকলিস্ট ধরে নথি গুছিয়ে রাখুন। ছবি থেকে পাওয়া প্রস্তাবিত তথ্য দেখে নিশ্চিত করুন এবং নোট ও রিমাইন্ডার সংরক্ষণ করুন।</CardDescription>
          </CardHeader>
          <CardContent className="feature-sample">
            <Badge variant="outline">নমুনা</Badge>
            <dl className="sample-rows">
              <div><dt>নথিতে দাগ নম্বর</dt><dd>প্রস্তাবিত তথ্য <strong>· ১২৩</strong></dd></div>
              <div><dt>যোগ করা রেফারেন্স</dt><dd><Badge variant="secondary">যাচাই হয়নি</Badge></dd></div>
            </dl>
          </CardContent>
        </Card>
        <Card className="product-card">
          <CardHeader>
            <span className="feature-icon"><LockKeyhole aria-hidden="true" /></span>
            <CardTitle><h3>গোপনীয়তা ও সহায়তা</h3></CardTitle>
            <CardDescription>প্রশ্ন শুরু করতে পরিচয়পত্র বা নথি দেওয়ার দরকার নেই। ব্রাউজার ভয়েস চালু হলে মাইক্রোফোন আপনার অনুমতিতে চালু হবে এবং আপনি বন্ধ করতে পারবেন।</CardDescription>
          </CardHeader>
          <CardContent className="feature-sample" id="support" tabIndex={-1}>
            <p>FERBEX সহায়তা চালু হলে অস্পষ্ট তথ্য বা নথি প্রস্তুতিতে মানুষের সাহায্য চাইতে পারবেন। আপাতত <Link href="/services/general-guidance" prefetch={false}>সাধারণ ভূমি সহায়তার পথ</Link> দেখুন।</p>
          </CardContent>
        </Card>
      </div>
      <div className="tax-feature">
        <div>
          <h3>ভূমি উন্নয়ন কর ও দাখিলা</h3>
          <p>হোল্ডিং, করের দাবি ও দাখিলা বুঝে নিন। কোনো নমুনা হিসাব <strong>আনুমানিক</strong>। চূড়ান্ত দাবি যাচাই ও পরিশোধের জন্য সরকারি পোর্টাল ব্যবহার করুন।</p>
        </div>
        <a className={buttonVariants({ variant: "outline", size: "lg", className: "action-outline" })} href={taxPortal.href}>সরকারি কর পোর্টালে যান <ExternalLink data-icon="inline-end" aria-hidden="true" /></a>
      </div>
    </section>
  );
}

function FrequentlyAsked({ number }: { number?: string }) {
  const questions = [
    ["কলিং এজেন্টকে কীভাবে ফোন করব?", number
      ? "“ফোন করুন” চাপুন অথবা দেখানো নম্বর ডায়াল করুন। নিজের ভাষায় জমির কাজটি বলুন।"
      : "FERBEX-এর ফোনসেবা চালুর অপেক্ষায় আছে। আপাতত “কলের ডেমো দেখুন” থেকে একটি কাল্পনিক কথোপকথন দেখতে বা লিখে অনুশীলন করতে পারবেন।"],
    ["আবেদন কোথায় করব?", "প্রযোজ্য সরকারি ওয়েবসাইট বা অফিসে আবেদন করুন। শুনানি, সিদ্ধান্ত, সার্টিফায়েড কপি ও সরকারি পরিশোধ সংশ্লিষ্ট কর্তৃপক্ষের মাধ্যমে হয়।"],
    ["ভূমি কর বা দাখিলা সম্পর্কে কী জানতে পারব?", "হোল্ডিং, করের দাবি ও দাখিলার সরকারি পথ সেবাসমূহে দেওয়া আছে। নমুনা হিসাব আনুমানিক। সরকারি পোর্টালে চূড়ান্ত দাবি মিলিয়ে নিন।"],
    ["নিজের যোগ করা আবেদন নম্বর কীভাবে দেখব?", "আমার কাজ চালু হলে আপনার দেওয়া নম্বরের পাশে “যাচাই হয়নি” থাকবে। আবেদনের সরকারি অবস্থা সংশ্লিষ্ট চ্যানেলে দেখুন।"],
    ["ডেমোতে কি মাইক্রোফোন বা নথি লাগবে?", "নমুনা কল দেখতে মাইক্রোফোন, অ্যাকাউন্ট বা নথি লাগে না। লিখিত নমুনায় কাল্পনিক তথ্য ব্যবহার করুন। লেখা এই পেজেই থাকে।"],
  ];

  return (
    <section className="faq-band" id="faq" aria-labelledby="faq-title" tabIndex={-1}>
      <div className="shell section-block faq-grid">
        <div className="section-intro">
          <p className="section-label">প্রশ্নোত্তর</p>
          <h2 id="faq-title">সাধারণ জিজ্ঞাসা</h2>
        </div>
        <Accordion className="faq-list">
          {questions.map(([question, answer]) => (
            <AccordionItem key={question} value={question}>
              <AccordionTrigger>{question}</AccordionTrigger>
              <AccordionContent>{answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}

export default function Home() {
  const number = getCallingNumber();

  return (
    <>
      <a className="skip-link" href="#main-content">মূল অংশে যান</a>
      <header className="site-header" id="top">
        <div className="shell header-inner">
          <Brand />
          <nav className="header-nav" aria-label="প্রধান নেভিগেশন">
            {navigation.map(({ href, label }) => <a href={href} key={href}>{label}</a>)}
          </nav>
          <div className="header-actions">
            <CallingAction number={number} className="header-action" />
            <div className="mobile-menu"><MobileNavigation links={navigation} /></div>
          </div>
        </div>
      </header>
      <main id="main-content" tabIndex={-1}>
        <section className="hero" aria-labelledby="hero-title">
          <div className="shell hero-grid">
            <div className="hero-copy">
              <p className="identity"><span aria-hidden="true" />FERBEX Limited-এর বেসরকারি ভূমিসেবা সহায়তা প্ল্যাটফর্ম</p>
              <h1 id="hero-title">ভূমিসেবা নিয়ে প্রশ্ন? <span>ফোনে বাংলায় জেনে নিন</span></h1>
              <p className="hero-description">নামজারি, ওয়ারিশ সনদ, খতিয়ান, মৌজা ম্যাপ, ভূমি উন্নয়ন করসহ জমি-সংক্রান্ত বিষয়ে FERBEX কলিং এজেন্টকে ফোন করে প্রশ্ন করুন। আপনার পরিস্থিতি অনুযায়ী কী কাগজ লাগতে পারে, পরের কাজ কী এবং কোথায় যোগাযোগ করবেন, তা সহজ বাংলায় জানুন।</p>
              <div className="hero-actions">
                <CallingAction number={number} className="action-primary" />
                <a className="hero-secondary" href={number ? "#demo" : "#services"}>
                  {number ? "কলের ডেমো দেখুন" : "সেবাসমূহ দেখুন"} <ArrowDown aria-hidden="true" />
                </a>
              </div>
              {number ? (
                <div className="phone-line">
                  <a href={"tel:" + number}><bdi dir="ltr">{number}</bdi></a>
                  <CopyNumber number={number} />
                </div>
              ) : (
                <p className="hero-status"><Check aria-hidden="true" /> ফোনসেবা চালুর অপেক্ষায়। এখন নমুনা কল দেখতে পারবেন।</p>
              )}
            </div>
            <CallDemo />
          </div>
        </section>
        <ServiceCatalogue />
        <section className="steps-band" id="how-it-works" aria-labelledby="steps-title" tabIndex={-1}>
          <div className="shell section-block">
            <div className="section-intro">
              <p className="section-label">কীভাবে কাজ করে</p>
              <h2 id="steps-title">জমির কাজের চার ধাপ</h2>
            </div>
            <ol className="steps-grid">
              {steps.map(({ icon: Icon, title, description }) => (
                <li key={title}>
                  <span className="feature-icon"><Icon aria-hidden="true" /></span>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
        <ProductFeatures number={number} />
        <FrequentlyAsked number={number} />
        <section className="final-wrap shell" aria-labelledby="final-title">
          <div className="final-cta">
            <div>
              <h2 id="final-title">ভূমিসেবার প্রশ্নটি বাংলায় করুন</h2>
              <p>{number ? "ফোনে FERBEX কলিং এজেন্টের কাছে পরের কাজটি জেনে নিন।" : "ফোনসেবা চালুর আগে একটি নমুনা কলে দেখুন কীভাবে পরের কাজটি জানা যাবে।"}</p>
            </div>
            <div className="final-action">
              <CallingAction number={number} className="action-primary" />
              {number && <a className="final-number" href={"tel:" + number}><bdi dir="ltr">{number}</bdi></a>}
            </div>
          </div>
        </section>
      </main>
      <footer className="site-footer">
        <div className="shell footer-inner">
          <div><Brand /><p>FERBEX Limited-এর বেসরকারি ভূমিসেবা সহায়তা প্ল্যাটফর্ম</p></div>
          <nav aria-label="ফুটার নেভিগেশন">
            <a href="#services">সেবাসমূহ</a>
            <a href="#support">সহায়তার পথ</a>
            <a href="https://land.gov.bd/">সরকারি ভূমি তথ্য বাতায়ন <ExternalLink aria-hidden="true" /></a>
          </nav>
        </div>
      </footer>
    </>
  );
}
