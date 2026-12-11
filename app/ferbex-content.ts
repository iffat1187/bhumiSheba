import { CircleHelp, Files, Landmark, Map, ReceiptText, Scale, UsersRound } from "lucide-react";

const portal = { name: "ভূমি তথ্য বাতায়ন", href: "https://land.gov.bd/" };
const mutation = { name: "ই-নামজারি", href: "https://mutation.land.gov.bd/" };
const records = { name: "ভূমি রেকর্ড ও ম্যাপ", href: "https://dlrms.land.gov.bd/" };
export const taxPortal = { name: "ভূমি উন্নয়ন কর পোর্টাল", href: "https://portal.ldtax.gov.bd/" };

type Service = {
  id: string;
  slug: string;
  name: string;
  preparation: string;
  government: { name: string; href: string };
};

type ServiceGroup = {
  title: string;
  description: string;
  icon: typeof Files;
  services: Service[];
};

export const serviceGroups: ServiceGroup[] = [
  {
    title: "ওয়ারিশ সনদ ও উত্তরাধিকার",
    description: "ওয়ারিশ সনদের প্রস্তুতি এবং যৌথ বা পৃথক খতিয়ানের প্রযোজ্য ধাপ বুঝুন।",
    icon: UsersRound,
    services: [
      { id: "A01", slug: "warish-certificate", name: "ওয়ারিশ সনদ", preparation: "মৃত ব্যক্তির তথ্য ও ওয়ারিশদের তালিকা গুছিয়ে রাখুন। আপনার এলাকার সনদ প্রদানকারী কর্তৃপক্ষের কাছে প্রযোজ্য কাগজ ও আবেদনপদ্ধতি জেনে নিন।", government: { name: "ইউনিয়ন পরিষদ সেবা তথ্য", href: "https://unionservices.gov.bd/" } },
      { id: "A02", slug: "joint-inheritance", name: "যৌথ খতিয়ানে নামজারি", preparation: "ওয়ারিশ সনদ, বিদ্যমান খতিয়ান এবং জমির পরিচয় এক জায়গায় রাখুন। সবার নাম একই খতিয়ানে তোলার জন্য কোন কাগজ লাগবে, সরকারি নির্দেশনায় মিলিয়ে নিন।", government: mutation },
      { id: "A03", slug: "separate-inheritance", name: "পৃথক খতিয়ানে নামজারি", preparation: "বিদ্যমান রেকর্ড ও বণ্টনসংক্রান্ত কাগজ থাকলে গুছিয়ে রাখুন। পৃথক খতিয়ানের প্রযোজ্য শর্ত সংশ্লিষ্ট ভূমি অফিসে নিশ্চিত করুন।", government: mutation },
    ],
  },
  {
    title: "নামজারি ও রেকর্ড সংশোধন",
    description: "জমি হস্তান্তরের পর নামজারি, জমাভাগ, জমা একত্রীকরণ ও সংশোধনের করণীয় জানুন।",
    icon: Files,
    services: [
      { id: "A04", slug: "mutation", name: "হস্তান্তরের পর নামজারি", preparation: "হস্তান্তরের দলিল ও বিদ্যমান রেকর্ড থেকে মৌজা, দাগ ও খতিয়ান নম্বর মিলিয়ে নিন। প্রযোজ্য আবেদনধাপ ই-নামজারিতে দেখুন।", government: mutation },
      { id: "A05", slug: "split-or-merge", name: "জমাভাগ ও জমা একত্রীকরণ", preparation: "কোন দাগ বা খতিয়ান ভাগ বা একত্র করতে চান, তার তালিকা করুন। বিদ্যমান রেকর্ড ও সংশ্লিষ্ট কাগজ নিয়ে ভূমি অফিসে প্রযোজ্য পথ নিশ্চিত করুন।", government: mutation },
      { id: "A06", slug: "record-correction", name: "রেকর্ড সংশোধন", preparation: "কোন রেকর্ডের কোন তথ্য ভুল এবং সঠিক তথ্যের পক্ষে কী কাগজ আছে, তা লিখে রাখুন। রেকর্ডের ধরন অনুযায়ী উপযুক্ত দপ্তর জেনে নিন।", government: portal },
    ],
  },
  {
    title: "মৌজা, খতিয়ান ও ম্যাপ",
    description: "মৌজা, জরিপ, দাগ ও খতিয়ান নম্বর চিনুন। সার্টিফায়েড কপির সরকারি পথ দেখুন।",
    icon: Map,
    services: [
      { id: "A07", slug: "land-identifiers", name: "মৌজা, জরিপ ও দাগ শনাক্তকরণ", preparation: "জেলা, উপজেলা, মৌজা ও জরিপের ধরন খুঁজে রাখুন। জানা থাকলে দাগ বা খতিয়ান নম্বর দিয়ে রেকর্ড খোঁজা শুরু করুন।", government: records },
      { id: "A08", slug: "certified-khatian", name: "খতিয়ান ও সার্টিফায়েড কপি", preparation: "সঠিক মৌজা, জরিপ ও খতিয়ান নম্বর মিলিয়ে নিন। সার্টিফায়েড কপি চাইলে সরকারি রেকর্ড সেবার প্রযোজ্য পথ দেখুন।", government: records },
      { id: "A09", slug: "mouza-map", name: "মৌজা ম্যাপ", preparation: "মৌজা, জরিপ ও প্রযোজ্য ম্যাপ শিট শনাক্ত করুন। সরকারি ম্যাপ বা কপির জন্য রেকর্ড পোর্টালে নির্দেশনা দেখুন।", government: records },
    ],
  },
  {
    title: "ভূমি উন্নয়ন কর ও দাখিলা",
    description: "হোল্ডিং, করের দাবি ও দাখিলা বুঝুন। সরকারি কর পরিশোধ বা তথ্য সংশোধনের পথ দেখুন।",
    icon: ReceiptText,
    services: [
      { id: "A11", slug: "land-tax", name: "হোল্ডিং ও করের দাবি", preparation: "হোল্ডিং নম্বর ও জমির তথ্য দিয়ে সরকারি করের দাবি দেখুন। কোনো আনুমানিক হিসাবের সঙ্গে পোর্টালের চূড়ান্ত দাবি মিলিয়ে নিন।", government: taxPortal },
      { id: "A12", slug: "tax-receipt", name: "দাখিলা ও করের তথ্য সংশোধন", preparation: "দাখিলা, হোল্ডিং ও পরিশোধের রেফারেন্স থাকলে গুছিয়ে রাখুন। কর পরিশোধ, দাখিলা বা ভুল তথ্য সংশোধনের পথ সরকারি পোর্টালে দেখুন।", government: taxPortal },
    ],
  },
  {
    title: "দলিল, মামলা ও অভিযোগ",
    description: "দলিল, জরিপ আপত্তি, রাজস্ব মামলা ও অভিযোগের জন্য উপযুক্ত দপ্তর খুঁজুন।",
    icon: Scale,
    services: [
      { id: "A10", slug: "deed", name: "দলিল নিবন্ধন ও কপি", preparation: "দলিলের নম্বর, সাল ও নিবন্ধনের অফিস জানা থাকলে গুছিয়ে রাখুন। নিবন্ধন বা কপির বিষয়ে সংশ্লিষ্ট সাব-রেজিস্ট্রি অফিসে জেনে নিন।", government: { name: "নিবন্ধন অধিদপ্তর", href: "https://rd.gov.bd/" } },
      { id: "A13", slug: "survey-objection", name: "জরিপ আপত্তি", preparation: "কোন জরিপের কোন রেকর্ডে আপত্তি, তা চিহ্নিত করুন। আপত্তি গ্রহণের ধাপ ও সময়সীমা সংশ্লিষ্ট জরিপ বা সেটেলমেন্ট দপ্তরে নিশ্চিত করুন।", government: { name: "ভূমি রেকর্ড ও জরিপ অধিদপ্তর", href: "https://dlrs.gov.bd/" } },
      { id: "A14", slug: "revenue-case", name: "ভূমি রাজস্ব মামলা", preparation: "মামলা নম্বর, সংশ্লিষ্ট দপ্তর ও প্রাপ্ত নোটিশ গুছিয়ে রাখুন। শুনানি বা আদেশের তথ্য সরকারি চ্যানেলে নিশ্চিত করুন।", government: portal },
      { id: "A15", slug: "complaint", name: "ভূমিসেবা সংক্রান্ত অভিযোগ", preparation: "সেবার নাম, ঘটনার তারিখ ও প্রাপ্ত রেফারেন্স গুছিয়ে রাখুন। ভূমি তথ্য বাতায়নে অভিযোগ প্রতিকারের সরকারি চ্যানেল দেখুন।", government: portal },
    ],
  },
  {
    title: "ইজারা, বন্দোবস্ত ও অধিগ্রহণ",
    description: "ইজারা, খাস জমির বন্দোবস্ত, অধিগ্রহণ ও ক্ষতিপূরণের প্রকাশিত নির্দেশনা দেখুন।",
    icon: Landmark,
    services: [
      { id: "A16", slug: "lease-and-settlement", name: "ইজারা ও খাস জমি বন্দোবস্ত", preparation: "জমির এলাকা এবং যে ধরনের ইজারা বা বন্দোবস্ত খুঁজছেন তা লিখে রাখুন। ভূমি তথ্য বাতায়নের ইজারা ও বন্দোবস্ত বিভাগে প্রকাশিত বিজ্ঞপ্তি ও প্রযোজ্য শর্ত দেখুন।", government: portal },
      { id: "A17", slug: "acquisition", name: "অধিগ্রহণ ও ক্ষতিপূরণ", preparation: "প্রাপ্ত নোটিশ, মামলা নম্বর এবং জমির রেকর্ড গুছিয়ে রাখুন। সংশ্লিষ্ট জেলা প্রশাসনের অধিগ্রহণ শাখা বা সরকারি পোর্টালে প্রযোজ্য পথ দেখুন।", government: { name: "ভূমি অধিগ্রহণ ও হুকুমদখল", href: "https://larms.land.gov.bd/landing-page" } },
    ],
  },
  {
    title: "সাধারণ ভূমি তথ্য ও সহায়তা",
    description: "কোন সেবা লাগবে বুঝতে পারছেন না? জমির এলাকা ও কাজের ধরন দিয়ে শুরু করুন।",
    icon: CircleHelp,
    services: [
      { id: "A18", slug: "general-guidance", name: "সাধারণ ভূমি তথ্য ও সহায়তা", preparation: "কাজটি নিজের ভাষায় লিখুন এবং জমির জেলা বা উপজেলা জানা থাকলে উল্লেখ করুন। সেবার ধরন বুঝতে ক্যাটালগ বা সরকারি ভূমি তথ্য বাতায়ন দেখুন।", government: portal },
    ],
  },
];

export const navigation = [
  { href: "#services", label: "সেবাসমূহ" },
  { href: "#how-it-works", label: "কীভাবে কাজ করে" },
  { href: "#faq", label: "প্রশ্নোত্তর" },
];

export function getCallingNumber() {
  const number = process.env.FERBEX_CALLING_NUMBER?.trim();
  return process.env.FERBEX_CALLING_ENABLED === "true" && number && /^\+[1-9]\d{7,14}$/.test(number)
    ? number
    : undefined;
}
