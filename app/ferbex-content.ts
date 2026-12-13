import { CircleHelp, Files, Landmark, Map, ReceiptText, Scale, UsersRound } from "lucide-react";
import { copyFor, type Locale } from "@/lib/locale";

type GovernmentDestination = {
  name: string;
  englishName: string;
  href: string;
  action: "apply" | "guidance" | "office" | "records" | "tax";
};

const portal = { name: "ভূমি তথ্য বাতায়ন", englishName: "Land Information Portal", href: "https://land.gov.bd/", action: "guidance" } satisfies GovernmentDestination;
const mutation = { name: "ই-নামজারি", englishName: "E-Mutation Portal", href: "https://mutation.land.gov.bd/", action: "apply" } satisfies GovernmentDestination;
const records = { name: "ভূমি রেকর্ড ও ম্যাপ", englishName: "Land Records and Maps", href: "https://dlrms.land.gov.bd/", action: "records" } satisfies GovernmentDestination;
export const taxPortal = { name: "ভূমি উন্নয়ন কর পোর্টাল", englishName: "Land Development Tax Portal", href: "https://portal.ldtax.gov.bd/", action: "tax" } satisfies GovernmentDestination;

type Service = {
  id: keyof typeof englishServices;
  slug: string;
  name: string;
  searchTerms: string;
  preparation: string;
  government: GovernmentDestination;
};

type ServiceGroup = {
  key: keyof typeof englishGroups;
  title: string;
  description: string;
  icon: typeof Files;
  services: Service[];
};

export const serviceGroups: ServiceGroup[] = [
  {
    key: "inheritance",
    title: "ওয়ারিশ সনদ ও উত্তরাধিকার",
    description: "ওয়ারিশ সনদের প্রস্তুতি এবং যৌথ বা পৃথক খতিয়ানের প্রযোজ্য ধাপ বুঝুন।",
    icon: UsersRound,
    services: [
      { id: "A01", slug: "warish-certificate", name: "ওয়ারিশ সনদ", searchTerms: "ওয়ারিশান উত্তরাধিকার সনদপত্র সার্টিফিকেট", preparation: "মৃত ব্যক্তির তথ্য ও ওয়ারিশদের তালিকা গুছিয়ে রাখুন। আপনার এলাকার সনদ প্রদানকারী কর্তৃপক্ষের কাছে প্রযোজ্য কাগজ ও আবেদনপদ্ধতি জেনে নিন।", government: { name: "ইউনিয়ন পরিষদ সেবা তথ্য", englishName: "Union Parishad Service Information", href: "https://unionservices.gov.bd/", action: "guidance" } },
      { id: "A02", slug: "joint-inheritance", name: "যৌথ খতিয়ানে নামজারি", searchTerms: "ই-নামজারী মিউটেশন উত্তরাধিকার ওয়ারিশ সবার নাম একসঙ্গে", preparation: "ওয়ারিশ সনদ, বিদ্যমান খতিয়ান এবং জমির পরিচয় এক জায়গায় রাখুন। সবার নাম একই খতিয়ানে তোলার জন্য কোন কাগজ লাগবে, সরকারি নির্দেশনায় মিলিয়ে নিন।", government: mutation },
      { id: "A03", slug: "separate-inheritance", name: "পৃথক খতিয়ানে নামজারি", searchTerms: "ই-নামজারী মিউটেশন উত্তরাধিকার ওয়ারিশ আলাদা বণ্টন বাটোয়ারা", preparation: "বিদ্যমান রেকর্ড ও বণ্টনসংক্রান্ত কাগজ থাকলে গুছিয়ে রাখুন। পৃথক খতিয়ানের প্রযোজ্য শর্ত সংশ্লিষ্ট ভূমি অফিসে নিশ্চিত করুন।", government: mutation },
    ],
  },
  {
    key: "mutation",
    title: "নামজারি ও রেকর্ড সংশোধন",
    description: "জমি হস্তান্তরের পর নামজারি, জমাভাগ, জমা একত্রীকরণ ও সংশোধনের করণীয় জানুন।",
    icon: Files,
    services: [
      { id: "A04", slug: "mutation", name: "হস্তান্তরের পর নামজারি", searchTerms: "ই-নামজারী মিউটেশন খারিজ জমি কেনা ক্রয় বিক্রয়", preparation: "হস্তান্তরের দলিল ও বিদ্যমান রেকর্ড থেকে মৌজা, দাগ ও খতিয়ান নম্বর মিলিয়ে নিন। প্রযোজ্য আবেদনধাপ ই-নামজারিতে দেখুন।", government: mutation },
      { id: "A05", slug: "split-or-merge", name: "জমাভাগ ও জমা একত্রীকরণ", searchTerms: "জমি ভাগ একত্র খতিয়ান জমাখারিজ একত্রিকরণ", preparation: "কোন দাগ বা খতিয়ান ভাগ বা একত্র করতে চান, তার তালিকা করুন। বিদ্যমান রেকর্ড ও সংশ্লিষ্ট কাগজ নিয়ে ভূমি অফিসে প্রযোজ্য পথ নিশ্চিত করুন।", government: mutation },
      { id: "A06", slug: "record-correction", name: "রেকর্ড সংশোধন", searchTerms: "ভুল খতিয়ান নামজারি ই-নামজারী মিউটেশন পর্চা", preparation: "কোন রেকর্ডের কোন তথ্য ভুল এবং সঠিক তথ্যের পক্ষে কী কাগজ আছে, তা লিখে রাখুন। রেকর্ডের ধরন অনুযায়ী উপযুক্ত দপ্তর জেনে নিন।", government: portal },
    ],
  },
  {
    key: "records",
    title: "মৌজা, খতিয়ান ও ম্যাপ",
    description: "মৌজা, জরিপ, দাগ ও খতিয়ান নম্বর চিনুন। সার্টিফায়েড কপির সরকারি পথ দেখুন।",
    icon: Map,
    services: [
      { id: "A07", slug: "land-identifiers", name: "মৌজা, জরিপ ও দাগ শনাক্তকরণ", searchTerms: "খতিয়ান নম্বর সিএস এসএ আরএস বিএস জেএল", preparation: "জেলা, উপজেলা, মৌজা ও জরিপের ধরন খুঁজে রাখুন। জানা থাকলে দাগ বা খতিয়ান নম্বর দিয়ে রেকর্ড খোঁজা শুরু করুন।", government: records },
      { id: "A08", slug: "certified-khatian", name: "খতিয়ান ও সার্টিফায়েড কপি", searchTerms: "খতিয়ানের পর্চা পরচা ইপর্চা নকল প্রত্যয়িত", preparation: "সঠিক মৌজা, জরিপ ও খতিয়ান নম্বর মিলিয়ে নিন। সার্টিফায়েড কপি চাইলে সরকারি রেকর্ড সেবার প্রযোজ্য পথ দেখুন।", government: { ...records, action: "apply" } },
      { id: "A09", slug: "mouza-map", name: "মৌজা ম্যাপ", searchTerms: "মানচিত্র নকশা ম্যাপের কপি শিট", preparation: "মৌজা, জরিপ ও প্রযোজ্য ম্যাপ শিট শনাক্ত করুন। সরকারি ম্যাপ বা কপির জন্য রেকর্ড পোর্টালে নির্দেশনা দেখুন।", government: records },
    ],
  },
  {
    key: "tax",
    title: "ভূমি উন্নয়ন কর ও দাখিলা",
    description: "হোল্ডিং, করের দাবি ও দাখিলা বুঝুন। সরকারি কর পরিশোধ বা তথ্য সংশোধনের পথ দেখুন।",
    icon: ReceiptText,
    services: [
      { id: "A11", slug: "land-tax", name: "হোল্ডিং বা করের দাবি সংশোধন", searchTerms: "ভূমি উন্নয়ন কর খাজনা ট্যাক্স ভুল বকেয়া", preparation: "হোল্ডিং নম্বর, অর্থবছর ও কোন তথ্য ভুল দেখাচ্ছে তা গুছিয়ে রাখুন। সরকারি কর পোর্টাল বা সংশ্লিষ্ট অফিসে সংশোধনের পথ দেখুন।", government: taxPortal },
      { id: "A12", slug: "tax-receipt", name: "ভূমি উন্নয়ন কর ও দাখিলা", searchTerms: "খাজনা ট্যাক্স রসিদ পরিশোধ পেমেন্ট হোল্ডিং", preparation: "হোল্ডিং নম্বর, অর্থবছর ও পরিশোধের তথ্য হাতের কাছে রাখুন। চূড়ান্ত দাবি দেখা, কর পরিশোধ ও দাখিলার জন্য সরকারি পোর্টাল ব্যবহার করুন।", government: taxPortal },
    ],
  },
  {
    key: "deeds",
    title: "দলিল, মামলা ও অভিযোগ",
    description: "দলিল, জরিপ আপত্তি, রাজস্ব মামলা ও অভিযোগের জন্য উপযুক্ত দপ্তর খুঁজুন।",
    icon: Scale,
    services: [
      { id: "A13", slug: "deed", name: "দলিল নিবন্ধন ও কপি", searchTerms: "দলিলের রেজিস্ট্রি রেজিস্ট্রেশন নকল সাবরেজিস্ট্রার", preparation: "দলিলের নম্বর, সাল ও নিবন্ধনের অফিস জানা থাকলে গুছিয়ে রাখুন। নিবন্ধন বা কপির বিষয়ে সংশ্লিষ্ট সাব-রেজিস্ট্রি অফিসে জেনে নিন।", government: { name: "নিবন্ধন অধিদপ্তর", englishName: "Department of Registration", href: "https://rd.gov.bd/", action: "office" } },
      { id: "A10", slug: "survey-objection", name: "জরিপ আপত্তি ও রেকর্ড বিরোধ", searchTerms: "সেটেলমেন্ট খতিয়ান জরিপের ভুল", preparation: "কোন জরিপের কোন রেকর্ডে আপত্তি, তা চিহ্নিত করুন। আপত্তি গ্রহণের ধাপ ও সময়সীমা সংশ্লিষ্ট জরিপ বা সেটেলমেন্ট দপ্তরে নিশ্চিত করুন।", government: { name: "ভূমি রেকর্ড ও জরিপ অধিদপ্তর", englishName: "Department of Land Records and Surveys", href: "https://dlrs.gov.bd/", action: "office" } },
      { id: "A14", slug: "revenue-case", name: "ভূমি রাজস্ব মামলা", searchTerms: "মামলার আপিল শুনানি আদেশ", preparation: "মামলা নম্বর, সংশ্লিষ্ট দপ্তর ও প্রাপ্ত নোটিশ গুছিয়ে রাখুন। শুনানি বা আদেশের তথ্য সরকারি চ্যানেলে নিশ্চিত করুন।", government: portal },
      { id: "A15", slug: "complaint", name: "ভূমিসেবা সংক্রান্ত অভিযোগ", searchTerms: "অভিযোগের প্রতিকার জিআরএস", preparation: "সেবার নাম, ঘটনার তারিখ ও প্রাপ্ত রেফারেন্স গুছিয়ে রাখুন। ভূমি তথ্য বাতায়নে অভিযোগ প্রতিকারের সরকারি চ্যানেল দেখুন।", government: portal },
    ],
  },
  {
    key: "acquisition",
    title: "ইজারা, বন্দোবস্ত ও অধিগ্রহণ",
    description: "ইজারা, খাস জমির বন্দোবস্ত, অধিগ্রহণ ও ক্ষতিপূরণের প্রকাশিত নির্দেশনা দেখুন।",
    icon: Landmark,
    services: [
      { id: "A16", slug: "lease-and-settlement", name: "ইজারা ও খাস জমি বন্দোবস্ত", searchTerms: "লিজ বরাদ্দ খাসজমি", preparation: "জমির এলাকা এবং যে ধরনের ইজারা বা বন্দোবস্ত খুঁজছেন তা লিখে রাখুন। ভূমি তথ্য বাতায়নের ইজারা ও বন্দোবস্ত বিভাগে প্রকাশিত বিজ্ঞপ্তি ও প্রযোজ্য শর্ত দেখুন।", government: portal },
      { id: "A17", slug: "acquisition", name: "অধিগ্রহণ ও ক্ষতিপূরণ", searchTerms: "হুকুমদখল অধিগ্রহণের এলএ ক্ষতিপূরণের নোটিশ", preparation: "প্রাপ্ত নোটিশ, মামলা নম্বর এবং জমির রেকর্ড গুছিয়ে রাখুন। সংশ্লিষ্ট জেলা প্রশাসনের অধিগ্রহণ শাখা বা সরকারি পোর্টালে প্রযোজ্য পথ দেখুন।", government: { name: "ভূমি অধিগ্রহণ ও হুকুমদখল", englishName: "Land Acquisition and Requisition", href: "https://larms.land.gov.bd/landing-page", action: "guidance" } },
    ],
  },
  {
    key: "guidance",
    title: "সাধারণ ভূমি তথ্য ও সহায়তা",
    description: "কোন সেবা লাগবে বুঝতে পারছেন না? জমির এলাকা ও কাজের ধরন দিয়ে শুরু করুন।",
    icon: CircleHelp,
    services: [
      { id: "A18", slug: "general-guidance", name: "সাধারণ ভূমি তথ্য ও সহায়তা", searchTerms: "সাহায্য নির্দেশনা সাধারণ প্রশ্ন", preparation: "কাজটি নিজের ভাষায় লিখুন এবং জমির জেলা বা উপজেলা জানা থাকলে উল্লেখ করুন। সেবার ধরন বুঝতে ক্যাটালগ বা সরকারি ভূমি তথ্য বাতায়ন দেখুন।", government: portal },
    ],
  },
];

const englishGroups = {
  inheritance: { title: "Heir certificates and inheritance", description: "Prepare for an heir certificate and find the steps for a joint or separate khatian." },
  mutation: { title: "Mutation and record corrections", description: "Find out what to do after a land transfer, or how to split, merge, or correct a record." },
  records: { title: "Mouzas, khatians, and maps", description: "Identify the mouza, survey, plot, and khatian numbers, and find the official certified copy service." },
  tax: { title: "Land development tax and receipts", description: "Understand holdings, tax assessments, and dakhila receipts. Find the official routes for payment and corrections." },
  deeds: { title: "Deeds, cases, and complaints", description: "Find the relevant office for deeds, survey objections, revenue cases, and complaints." },
  acquisition: { title: "Leases, settlement, and acquisition", description: "Find published guidance on leases, khas land settlement, acquisition, and compensation." },
  guidance: { title: "General land information and guidance", description: "Unsure which service you need? Start with the land location and what you want to do." },
};

const englishServices = {
  A01: { name: "Heir certificate", searchTerms: "warish inheritance succession certificate heirs", preparation: "Gather the deceased person's details and a list of heirs. Check with the local issuing authority for the applicable documents and application process." },
  A02: { name: "Mutation into a joint khatian", searchTerms: "namjari inheritance heirs joint land record", preparation: "Collect the heir certificate, current khatian, and land identifiers. Check the official guidance for the documents needed to put all heirs on the same khatian." },
  A03: { name: "Mutation into separate khatians", searchTerms: "namjari inheritance heirs partition land record", preparation: "Gather the existing records and any partition documents. Confirm the requirements for separate khatians with the relevant land office." },
  A04: { name: "Mutation after a transfer", searchTerms: "namjari sale purchase transfer ownership deed", preparation: "Check the mouza, plot, and khatian numbers against the transfer deed and existing records. Find the applicable application steps on the E-Mutation Portal." },
  A05: { name: "Split or merge land holdings", searchTerms: "divide division combine khatian land record", preparation: "List the plots or khatians you want to split or merge. Take the existing records and related papers to the land office to confirm the applicable process." },
  A06: { name: "Correct a land record", searchTerms: "mutation namjari incorrect spelling khatian porcha record correction", preparation: "Write down which record is incorrect, what is wrong, and what documents support the correction. Identify the relevant office for that type of record." },
  A07: { name: "Identify a mouza, survey, or plot", searchTerms: "khatian number dag plot CS SA RS BS JL", preparation: "Find the district, upazila, mouza, and survey type. If you know the plot or khatian number, start your record search with it." },
  A08: { name: "Khatian and certified copies", searchTerms: "porcha parcha record copy certified extract", preparation: "Check the mouza, survey, and khatian number. If you need a certified copy, find the applicable process through the government records service." },
  A09: { name: "Mouza map", searchTerms: "survey map sheet copy plan", preparation: "Identify the mouza, survey, and applicable map sheet. Check the government records portal for guidance on maps or copies." },
  A10: { name: "Survey objections and record disputes", searchTerms: "settlement survey error khatian dispute objection", preparation: "Identify the survey and record you are disputing. Confirm the objection process and deadlines with the relevant survey or settlement office." },
  A11: { name: "Correct a holding or tax assessment", searchTerms: "land development tax khajna arrears holding error", preparation: "Gather the holding number, financial year, and details of the error. Check the government tax portal or relevant office for the correction process." },
  A12: { name: "Land development tax and receipts", searchTerms: "land tax khajna dakhila receipt payment holding", preparation: "Keep the holding number, financial year, and payment information to hand. Use the government portal to check the final assessment, pay tax, or find a dakhila receipt." },
  A13: { name: "Deed registration and copies", searchTerms: "registry deed copy registration sub registrar", preparation: "Gather the deed number, year, and registration office if you know them. Ask the relevant sub-registrar's office about registration or obtaining a copy." },
  A14: { name: "Land revenue cases", searchTerms: "appeal hearing order case notice", preparation: "Gather the case number, relevant office, and any notices you received. Confirm hearing or order details through the government channel." },
  A15: { name: "Land service complaints", searchTerms: "grievance redress complaint GRS", preparation: "Gather the service name, date of the incident, and any reference you received. Find the official grievance channel through the Land Information Portal." },
  A16: { name: "Leases and khas land settlement", searchTerms: "lease allotment government land allocation khas", preparation: "Note the land location and type of lease or settlement you want. Check the published notices and conditions in the lease and settlement section of the Land Information Portal." },
  A17: { name: "Acquisition and compensation", searchTerms: "LA requisition acquisition notice compensation", preparation: "Gather the notice, case number, and land records. Find the relevant procedure through the district administration's acquisition branch or the government portal." },
  A18: { name: "General land information and guidance", searchTerms: "help guidance general questions services", preparation: "Describe what you want to do in your own words. Add the district or upazila if known, then use the catalogue or Land Information Portal to identify the service." },
};

export function getServiceGroups(locale: Locale): ServiceGroup[] {
  if (locale === "bn") return serviceGroups;

  return serviceGroups.map((group) => ({
    ...group,
    ...englishGroups[group.key],
    services: group.services.map((service) => {
      const english = englishServices[service.id];
      return {
        ...service,
        ...english,
        searchTerms: [english.searchTerms, service.name, service.searchTerms].join(" "),
        government: { ...service.government, name: service.government.englishName },
      };
    }),
  }));
}

export function getNavigation(locale: Locale) {
  const t = copyFor(locale);
  return [
    { href: "#services", label: t("সেবাসমূহ", "Services") },
    { href: "#examples", label: t("নমুনা ভিডিও", "Sample videos") },
    { href: "#how-it-works", label: t("আবেদনের ধাপ", "How to apply") },
    { href: "#faq", label: t("প্রশ্নোত্তর", "FAQ") },
  ];
}

export function getCallingNumber() {
  const number = process.env.FERBEX_CALLING_NUMBER?.trim();
  return process.env.FERBEX_CALLING_ENABLED === "true" && number && /^\+[1-9]\d{7,14}$/.test(number)
    ? number
    : undefined;
}

export function getContactEmail() {
  const email = process.env.FERBEX_CONTACT_EMAIL?.trim();
  return email && /^[a-z0-9._+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}$/i.test(email) ? email : undefined;
}
